import {NextResponse} from 'next/server';
import {randomUUID} from 'node:crypto';
import {put, del} from '@vercel/blob';
import {createModerationToken} from '../../../lib/comment-moderation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const clean = (value, max) => String(value || '').trim().slice(0, max);
const escapeHtml = value => String(value || '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

export async function POST(request) {
  let pendingPath = null;
  try {
    const form = await request.formData();
    if (clean(form.get('website'), 200)) return NextResponse.json({ok: true}, {status: 200});

    const kind = clean(form.get('kind'), 20);
    const name = clean(form.get('name'), 90);
    const email = clean(form.get('email'), 180);
    const message = clean(form.get('message'), 3000);
    const topic = clean(form.get('topic'), 100);
    const subject = clean(form.get('subject'), 140);
    const article = clean(form.get('article'), 180);
    const articleUrl = clean(form.get('articleUrl'), 500);
    const articleSlug = clean(form.get('articleSlug'), 100);

    if (!['contact', 'comment'].includes(kind)) {
      return NextResponse.json({error: 'Invalid request.'}, {status: 400});
    }
    if (!name || !email || !message || !/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json({error: 'Please complete all required fields with a valid email.'}, {status: 400});
    }
    if (kind === 'contact' && (!topic || !subject || message.length < 10)) {
      return NextResponse.json({error: 'Please add an enquiry type, subject and a little more detail.'}, {status: 400});
    }
    if (kind === 'comment' && (!article || !/^[a-z0-9-]{1,100}$/.test(articleSlug) || message.length < 3)) {
      return NextResponse.json({error: 'Please add your comment.'}, {status: 400});
    }

    const apiKey = process.env.RESEND_API_KEY;
    const inbox = process.env.CONTACT_EMAIL;
    const from = process.env.RESEND_FROM_EMAIL;
    if (!apiKey || !inbox || !from) {
      return NextResponse.json({error: 'The inbox is not configured yet. Please try again later.'}, {status: 503});
    }

    const isComment = kind === 'comment';
    let mailSubject;
    let textBody;
    let htmlBody;

    if (isComment) {
      if (!process.env.BLOB_READ_WRITE_TOKEN || !process.env.COMMENT_MODERATION_SECRET) {
        return NextResponse.json({error: 'Comment review is temporarily unavailable. Please try again later.'}, {status: 503});
      }

      const id = randomUUID();
      pendingPath = 'comments/pending/' + id + '.json';
      const record = {
        id,
        status: 'pending',
        name,
        email,
        message,
        article,
        slug: articleSlug,
        articleUrl,
        createdAt: new Date().toISOString(),
      };
      await put(pendingPath, JSON.stringify(record), {
        access: 'private',
        addRandomSuffix: false,
      });

      const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://healthmello.vercel.app').replace(/\/$/, '');
      const approveToken = createModerationToken(id, 'approve');
      const rejectToken = createModerationToken(id, 'reject');
      const approveUrl = baseUrl + '/api/moderate-comment?token=' + encodeURIComponent(approveToken);
      const rejectUrl = baseUrl + '/api/moderate-comment?token=' + encodeURIComponent(rejectToken);
      mailSubject = '[Needs approval] New HealthMello article comment';
      textBody = [
        'A new article comment is waiting for your review.',
        'It has NOT been published.',
        '',
        'Name: ' + name,
        'Email: ' + email,
        'Article: ' + article,
        'Article URL: ' + articleUrl,
        '',
        'COMMENT:',
        message,
        '',
        'Approve and publish: ' + approveUrl,
        'Reject: ' + rejectUrl,
        '',
        'These review links expire in 7 days. Opening a link does not take action; you must confirm on the page.',
      ].join('\n');
      htmlBody = `<div style="font-family:Arial,sans-serif;line-height:1.6;color:#183d32"><h2>New comment waiting for approval</h2><p><strong>This comment has NOT been published.</strong></p><p><strong>Name:</strong> ${escapeHtml(name)}<br><strong>Email:</strong> ${escapeHtml(email)}<br><strong>Article:</strong> ${escapeHtml(article)}</p><blockquote style="border-left:3px solid #d7e2d8;padding:12px 16px;background:#f7f8f4">${escapeHtml(message).replace(/\n/g, '<br>')}</blockquote><p><a href="${escapeHtml(approveUrl)}" style="display:inline-block;padding:12px 18px;background:#1e6b50;color:white;text-decoration:none;border-radius:24px">Review approval</a></p><p><a href="${escapeHtml(rejectUrl)}">Reject this comment</a></p><p style="font-size:12px;color:#667">Links expire in 7 days. Opening a link does not take action; you must confirm on the page.</p></div>`;
    } else {
      mailSubject = '[HealthMello contact] ' + subject;
      textBody = [
        'A new contact enquiry has arrived.',
        '',
        'Name: ' + name,
        'Email: ' + email,
        'Enquiry type: ' + topic,
        'Subject: ' + subject,
        '',
        'MESSAGE:',
        message,
        '',
        'Reply directly to this email to contact the sender.',
      ].join('\n');
      htmlBody = `<div style="font-family:Arial,sans-serif;line-height:1.6;color:#183d32"><h2>New HealthMello contact enquiry</h2><p><strong>Name:</strong> ${escapeHtml(name)}<br><strong>Email:</strong> ${escapeHtml(email)}<br><strong>Type:</strong> ${escapeHtml(topic)}<br><strong>Subject:</strong> ${escapeHtml(subject)}</p><p>${escapeHtml(message).replace(/\n/g, '<br>')}</p></div>`;
    }

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json'},
      body: JSON.stringify({
        from,
        to: [inbox],
        reply_to: email,
        subject: mailSubject,
        text: textBody,
        html: htmlBody,
      }),
    });

    if (!response.ok) {
      const detail = await response.text();
      console.error('Resend error', detail);
      if (pendingPath) {
        try { await del(pendingPath, {access: 'private'}); } catch (cleanupError) { console.error('Pending comment cleanup error', cleanupError); }
      }
      return NextResponse.json({error: 'We could not send your message right now. Please try again later.'}, {status: 502});
    }

    return NextResponse.json({ok: true, moderated: isComment}, {status: 200});
  } catch (error) {
    console.error('Inbox route error', error);
    if (pendingPath) {
      try { await del(pendingPath, {access: 'private'}); } catch (cleanupError) { console.error('Pending comment cleanup error', cleanupError); }
    }
    return NextResponse.json({error: 'Something went wrong. Please try again.'}, {status: 500});
  }
}
