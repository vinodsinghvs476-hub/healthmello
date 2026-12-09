'use client';
import {useState} from 'react';

export default function HealthMelloChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{role: 'model', text: 'Hi! I’m the HealthMello assistant. Ask me a general question about food, fitness, sleep or everyday wellbeing.'}]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function send(event) {
    event.preventDefault();
    const question = input.trim();
    if (!question || busy) return;
    const next = [...messages, {role: 'user', text: question}];
    setMessages(next);
    setInput('');
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/health-chat', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({messages: next.slice(-10)}),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Please try again.');
      setMessages(current => [...current, {role: 'model', text: data.answer}]);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return <div className="hm-chat-root">
    {open && <section className="hm-chat-panel" aria-label="HealthMello AI assistant">
      <header className="hm-chat-head">
        <div><strong>HealthMello Assistant</strong><small>Everyday wellness guidance</small></div>
        <button type="button" onClick={() => setOpen(false)} aria-label="Close chat">×</button>
      </header>
      <div className="hm-chat-messages" aria-live="polite">
        {messages.map((message, index) => <div className={'hm-chat-message ' + (message.role === 'user' ? 'is-user' : 'is-assistant')} key={index}>{message.text}</div>)}
        {busy && <div className="hm-chat-message is-assistant">Thinking…</div>}
        {error && <p className="hm-chat-error" role="alert">{error}</p>}
      </div>
      <form className="hm-chat-form" onSubmit={send}>
        <input value={input} onChange={event => setInput(event.target.value)} placeholder="Ask a wellness question…" aria-label="Your question" maxLength={1500} />
        <button type="submit" disabled={busy || !input.trim()} aria-label="Send question">↑</button>
      </form>
      <p className="hm-chat-disclaimer">General information only — not a diagnosis or medical advice. Please don’t share private medical details.</p>
    </section>}
    <button className="hm-chat-launcher" type="button" onClick={() => setOpen(value => !value)} aria-expanded={open}>
      <span aria-hidden="true">{open ? '×' : '✦'}</span>{open ? 'Close' : 'Ask HealthMello'}
    </button>
    <style jsx>{`
      .hm-chat-root{position:fixed;right:20px;bottom:20px;z-index:80;font-family:Arial,sans-serif}
      .hm-chat-launcher{display:flex;align-items:center;gap:9px;margin-left:auto;border:0;border-radius:999px;background:#173f35;color:white;padding:14px 19px;font-weight:700;box-shadow:0 10px 30px #102e2740;cursor:pointer}
      .hm-chat-launcher span{font-size:18px}
      .hm-chat-panel{width:min(370px,calc(100vw - 28px));height:min(520px,calc(100dvh - 110px));margin-bottom:12px;background:#fffefa;border:1px solid #e2e8df;border-radius:18px;box-shadow:0 18px 55px #102e2730;display:flex;flex-direction:column;overflow:hidden}
      .hm-chat-head{background:#173f35;color:white;padding:16px 18px;display:flex;justify-content:space-between;align-items:center}
      .hm-chat-head strong,.hm-chat-head small{display:block}.hm-chat-head small{font-size:11px;color:#d3e2d8;margin-top:3px}
      .hm-chat-head button{border:0;background:transparent;color:white;font-size:25px;cursor:pointer}
      .hm-chat-messages{flex:1;overflow:auto;padding:15px;display:flex;flex-direction:column;gap:10px}
      .hm-chat-message{max-width:88%;white-space:pre-wrap;overflow-wrap:anywhere;padding:11px 13px;border-radius:14px;font-size:13px;line-height:1.55}
      .is-assistant{align-self:flex-start;background:#edf3eb;color:#20342e;border-bottom-left-radius:4px}
      .is-user{align-self:flex-end;background:#173f35;color:white;border-bottom-right-radius:4px}
      .hm-chat-form{display:flex;gap:8px;padding:12px;border-top:1px solid #e6e9df}
      .hm-chat-form input{flex:1;min-width:0;border:1px solid #dce4da;border-radius:999px;padding:11px 14px;font-size:13px;outline:none}
      .hm-chat-form button{width:40px;height:40px;border:0;border-radius:50%;background:#173f35;color:white;font-size:20px;cursor:pointer}
      .hm-chat-form button:disabled{opacity:.45;cursor:not-allowed}
      .hm-chat-disclaimer{margin:0;padding:0 14px 12px;color:#77847b;font-size:10px;line-height:1.4}
      .hm-chat-error{margin:0;color:#a13f32;font-size:12px}
      @media(max-width:480px){.hm-chat-root{right:12px;bottom:12px}.hm-chat-panel{height:min(500px,calc(100dvh - 88px))}}
    `}</style>
  </div>;
}
