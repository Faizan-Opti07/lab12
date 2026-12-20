import { useState } from 'react';
import { subscribeToNewsletter } from '../api/client';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | sending | error | done

  const [message, setMessage] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setMessage('Enter a valid email address.');
      setStatus('error');
      return;
    }
    setStatus('sending');
    try {
      await subscribeToNewsletter(email.trim());
      setStatus('done');
    } catch (err) {
      setMessage(err.message);
      setStatus('error');
    }
  };

  return (
    <section className="signal" id="signal">
      <div className="container signal-inner">
        <div>
          <span className="eyebrow">Newsletter</span>
          <h2>No spam.<br /><span className="accent">Just signal.</span></h2>
          <p>New drops, restocks and one practical home-lab tip every other Friday.</p>
        </div>
        {status === 'done' ? (
          <div className="signal-done">
            <span className="success-ring sm"><span>✓</span></span>
            <p>You're on the list. Check your inbox to confirm.</p>
          </div>
        ) : (
          <form className="signal-form" onSubmit={submit} noValidate>
            <input
              type="email"
              placeholder="you@university.edu"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setStatus('idle'); }}
              aria-label="Email address"
            />
            <button type="submit" className="btn btn-primary" disabled={status === 'sending'}>
              {status === 'sending' ? 'Subscribing…' : 'Subscribe'}
            </button>
            {status === 'error' && <p className="field-error light">{message}</p>}
          </form>
        )}
      </div>
    </section>
  );
}
