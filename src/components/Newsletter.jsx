import { useState } from 'react';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | error | done

  const submit = (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus('error');
      return;
    }
    setStatus('done');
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
            <button type="submit" className="btn btn-primary">Subscribe</button>
            {status === 'error' && <p className="field-error light">Enter a valid email address.</p>}
          </form>
        )}
      </div>
    </section>
  );
}
