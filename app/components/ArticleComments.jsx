'use client';
import {useEffect, useState} from 'react';

export default function ArticleComments({title, slug}) {
  const [state, setState] = useState('');
  const [busy, setBusy] = useState(false);
  const [comments, setComments] = useState([]);

  useEffect(() => {
    let active = true;
    fetch('/api/comments/' + encodeURIComponent(slug), {cache: 'no-store'})
      .then(response => response.ok ? response.json() : {comments: []})
      .then(data => { if (active) setComments(Array.isArray(data.comments) ? data.comments : []); })
      .catch(() => { if (active) setComments([]); });
    return () => { active = false; };
  }, [slug]);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setState('');
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    form.set('kind', 'comment');
    form.set('article', title);
    form.set('articleSlug', slug);
    form.set('articleUrl', typeof window !== 'undefined' ? window.location.href : '/articles/' + slug);
    try {
      const response = await fetch('/api/inbox', {method: 'POST', body: form});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not send your comment.');
      setState('Thanks! Your comment has been sent for review. It will appear only if the HealthMello team approves it.');
      formElement.reset();
    } catch (error) {
      setState(error.message || 'Something went wrong. Please try again later.');
    } finally {
      setBusy(false);
    }
  }

  return <section className="comment-panel" id="comments">
    <div className="eyebrow">Join the conversation</div>
    <h2>Reader comments {comments.length > 0 ? '(' + comments.length + ')' : ''}</h2>
    {comments.length > 0 ? <div className="approved-comments" style={{display: 'grid', gap: 14, margin: '18px 0 28px'}}>
      {comments.map((comment, index) => <article key={comment.createdAt || index} style={{padding: 16, border: '1px solid var(--line, #e5e7df)', borderRadius: 14, background: 'var(--surface-soft, #fafbf8)'}}>
        <p style={{margin: '0 0 8px', whiteSpace: 'pre-wrap'}}>{comment.message}</p>
        <small className="muted">{comment.name}{comment.createdAt ? ' · ' + new Date(comment.createdAt).toLocaleDateString() : ''}</small>
      </article>)}
    </div> : <p className="muted">No approved comments yet. Be the first to share a thoughtful response.</p>}
    <h3>Leave a thoughtful comment</h3>
    <p>Your email address will not be displayed publicly. Every comment is reviewed by our team before it can appear on the article.</p>
    <form className="hm-form" onSubmit={submit}>
      <div className="form-grid">
        <div aria-hidden="true" style={{position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden'}}>
          <label htmlFor="comment-website">Leave this field empty</label>
          <input id="comment-website" name="website" tabIndex={-1} autoComplete="off"/>
        </div>
        <div className="field">
          <label htmlFor="comment-name">Name</label>
          <input id="comment-name" name="name" required maxLength={90} autoComplete="name" placeholder="Your name"/>
        </div>
        <div className="field">
          <label htmlFor="comment-email">Email address</label>
          <input id="comment-email" name="email" type="email" required maxLength={180} autoComplete="email" placeholder="you@example.com"/>
        </div>
        <div className="field full">
          <label htmlFor="comment-message">Your comment</label>
          <textarea id="comment-message" name="message" required minLength={3} maxLength={3000} placeholder="Share your thoughts or ask a question..."/>
        </div>
        <div className="field full">
          <button className="btn" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Submit for approval ↗'}</button>
          <small className="muted">Comments are not published automatically. Please be respectful and do not post personal medical information.</small>
        </div>
      </div>
    </form>
    {state && <p className="form-status" role="status">{state}</p>}
  </section>;
}
