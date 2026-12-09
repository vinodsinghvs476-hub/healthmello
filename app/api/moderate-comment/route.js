import {NextResponse} from 'next/server';
import {get, put, del} from '@vercel/blob';
import {verifyModerationToken} from '../../../lib/comment-moderation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const escapeHtml = value => String(value || '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

function page(title, message, form = '') {
  return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)} · HealthMello</title><body style="margin:0;background:#f6f5ef;color:#183d32;font:16px/1.6 Arial,sans-serif"><main style="max-width:560px;margin:8vh auto;padding:32px;background:#fff;border:1px solid #e5e5dc;border-radius:18px"><p style="letter-spacing:.12em;font-size:12px;font-weight:bold;color:#64806f">HEALTHMELLO · COMMENT REVIEW</p><h1 style="font-size:26px">${escapeHtml(title)}</h1><p>${escapeHtml(message)}</p>${form}</main></body></html>`, {
    headers: {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store'},
  });
}

async function pendingComment(id) {
  const pathname = 'comments/pending/' + id + '.json';
  const result = await get(pathname, {access: 'private'});
  if (!result || result.statusCode !== 200) return null;
  return {pathname, record: JSON.parse(await new Response(result.stream).text())};
}

export async function GET(request) {
  try {
    const token = request.nextUrl.searchParams.get('token') || '';
    const data = verifyModerationToken(token);
    const pending = await pendingComment(data.id);
    if (!pending || pending.record.status !== 'pending') {
      return page('Already reviewed', 'This comment has already been reviewed or is no longer available.');
    }
    const actionLabel = data.action === 'approve' ? 'Approve and publish this comment' : 'Reject this comment';
    const buttonColor = data.action === 'approve' ? '#1e6b50' : '#9b3d35';
    const form = `<form method="post" action="/api/moderate-comment"><input type="hidden" name="token" value="${escapeHtml(token)}"><button type="submit" style="border:0;border-radius:999px;background:${buttonColor};color:white;padding:14px 22px;font-size:15px;font-weight:bold;cursor:pointer">${actionLabel}</button></form>`;
    return page('Confirm comment review', 'Article: ' + pending.record.article + '. Please confirm your choice below. Opening this email link alone does not change the comment.', form);
  } catch (error) {
    return page('Review link unavailable', error.message || 'This link is invalid or expired.');
  }
}

export async function POST(request) {
  try {
    const form = await request.formData();
    const token = String(form.get('token') || '');
    const data = verifyModerationToken(token);
    const pending = await pendingComment(data.id);
    if (!pending || pending.record.status !== 'pending') {
      return page('Already reviewed', 'This comment has already been reviewed or is no longer available.');
    }

    if (data.action === 'approve') {
      const slug = String(pending.record.slug || '');
      if (!/^[a-z0-9-]{1,100}$/.test(slug)) throw new Error('The article reference is invalid.');
      const approved = {...pending.record, status: 'approved', approvedAt: new Date().toISOString()};
      await put('comments/approved/' + slug + '/' + data.id + '.json', JSON.stringify(approved), {
        access: 'private',
        addRandomSuffix: false,
      });
      await del(pending.pathname, {access: 'private'});
      return page('Comment approved', 'The comment is now published on its article page.');
    }

    await del(pending.pathname, {access: 'private'});
    return page('Comment rejected', 'The comment was rejected and will not appear on the website.');
  } catch (error) {
    console.error('Comment moderation error', error);
    return page('Could not update comment', error.message || 'Please try again or contact the site administrator.');
  }
}
