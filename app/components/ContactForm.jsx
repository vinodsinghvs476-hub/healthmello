'use client';
import {useState} from 'react';

export default function ContactForm() {
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setStatus('');
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    form.set('kind', 'contact');
    try {
      const response = await fetch('/api/inbox', {method: 'POST', body: form});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Your message could not be sent.');
      formElement.reset();
      setStatus('Thanks for reaching out! Your message has been sent to the HealthMello team.');
    } catch (error) {
      setStatus(error.message || 'Something went wrong. Please try again later.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="hm-form" onSubmit={submit}>
      <div className="form-grid">
        <div aria-hidden="true" style={{position:"absolute",left:"-10000px",width:1,height:1,overflow:"hidden"}}>
          <label htmlFor="contact-website">Leave this field empty</label>
          <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
        </div>
        <div className="field">
          <label htmlFor="contact-name">Your name</label>
          <input id="contact-name" name="name" required maxLength={90} autoComplete="name" placeholder="Your name" />
        </div>
        <div className="field">
          <label htmlFor="contact-email">Email address</label>
          <input id="contact-email" name="email" type="email" required maxLength={180} autoComplete="email" placeholder="you@example.com" />
        </div>
        <div className="field">
          <label htmlFor="contact-topic">What is this about?</label>
          <select id="contact-topic" name="topic" required defaultValue="">
            <option value="" disabled>Select an enquiry type</option>
            <option value="General question">General question</option>
            <option value="Content correction">Content correction</option>
            <option value="Feedback or suggestion">Feedback or suggestion</option>
            <option value="Partnership or business">Partnership or business</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="contact-subject">Subject</label>
          <input id="contact-subject" name="subject" required maxLength={140} placeholder="A short subject" />
        </div>
        <div className="field full">
          <label htmlFor="contact-message">Your message</label>
          <textarea id="contact-message" name="message" required minLength={10} maxLength={5000} placeholder="Tell us a little more..." />
        </div>
        <div className="field full">
          <button className="btn" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send message ↗'}</button>
          <small className="muted">Your email is used only to respond to your enquiry.</small>
        </div>
      </div>
      {status && <p className="form-status" role="status">{status}</p>}
    </form>
  );
}
