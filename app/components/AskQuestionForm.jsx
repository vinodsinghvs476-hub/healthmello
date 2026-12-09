'use client';
import {useState} from 'react';

export default function AskQuestionForm() {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  async function submit(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    form.set('kind', 'contact');
    form.set('topic', 'Reader question');
    form.set('subject', 'New reader question for HealthMello');
    setBusy(true);
    setStatus('');
    try {
      const response = await fetch('/api/inbox', {method: 'POST', body: form});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Your question could not be sent.');
      formElement.reset();
      setStatus('Thank you! Your question has been sent to the HealthMello team for review.');
    } catch (error) {
      setStatus(error.message || 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }
  return <form className="hm-form" onSubmit={submit}>
    <div className="form-grid">
      <div className="field"><label htmlFor="ask-name">Your name</label><input id="ask-name" name="name" required maxLength={90} placeholder="Your name"/></div>
      <div className="field"><label htmlFor="ask-email">Email address</label><input id="ask-email" name="email" type="email" required maxLength={180} placeholder="you@example.com"/></div>
      <div className="field full"><label htmlFor="ask-message">Your question</label><textarea id="ask-message" name="message" required minLength={10} maxLength={3000} placeholder="What would you like to know?"/></div>
      <div className="field full"><button className="btn" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send my question ↗'}</button><small className="muted">We’ll use your email only to respond. Please don’t include private medical details.</small></div>
    </div>
    {status && <p className="form-status" role="status">{status}</p>}
  </form>;
}
