import { useCallback, useEffect, useMemo, useState } from 'react';
import { createReview, getReviews } from '../api/client';
import { useCatalog } from '../context/CatalogContext';
import { useStore } from '../context/StoreContext';
import Stars from './Stars';

const EMPTY = { author: '', role: '', productId: '', rating: 0, comment: '' };

// Map an API review onto the shape the cards render.
const toCard = (r) => ({
  id: r.id,
  rating: r.rating,
  comment: r.comment,
  author: r.author,
  role: r.tag,
  productId: r.productId ?? null,
  date: r.createdAt,
});

export default function Reviews() {
  const { notify } = useStore();
  const { products, byId } = useCatalog();
  const [reviews, setReviews] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [form, setForm] = useState(EMPTY);
  const [hover, setHover] = useState(0);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(async (signal) => {
    setStatus('loading');
    try {
      const list = await getReviews(signal);
      setReviews(list.map(toCard));
      setStatus('ready');
    } catch (err) {
      if (err.name !== 'AbortError') setStatus('error');
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const average = useMemo(
    () => (reviews.length ? (reviews.reduce((n, r) => n + r.rating, 0) / reviews.length).toFixed(1) : '0.0'),
    [reviews],
  );

  const submit = async (e) => {
    e.preventDefault();
    if (form.author.trim().length < 2 || !form.rating || form.comment.trim().length < 10) {
      setError('Add your name, a star rating and at least 10 characters.');
      return;
    }
    setSending(true);
    setError('');
    try {
      const saved = await createReview({
        rating: form.rating,
        comment: form.comment.trim(),
        author: form.author.trim(),
        tag: form.role.trim() || undefined,
        productId: form.productId ? Number(form.productId) : undefined,
      });
      setReviews((r) => [toCard(saved), ...r]);
      setForm(EMPTY);
      setShowForm(false);
      notify('Thanks! Your review is live');
    } catch (err) {
      const detail = err.details.map((d) => `${d.field} ${d.message}`).join('; ');
      setError(detail ? `${err.message}: ${detail}` : err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="reviews" id="reviews">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow eyebrow-dark">Field reports</span>
            <h2>Real ones only<span className="accent-dark">.</span></h2>
          </div>
          <div className="review-score">
            <strong>{average}</strong>
            <div><Stars value={Number(average)} size="md" /><small>{reviews.length} reviews</small></div>
            <button type="button" className="btn btn-dark" onClick={() => setShowForm((s) => !s)}>
              {showForm ? 'Cancel' : 'Write a review'}
            </button>
          </div>
        </div>

        {showForm && (
          <form className="review-form" onSubmit={submit}>
            <div className="star-pick" onMouseLeave={() => setHover(0)}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  type="button"
                  key={n}
                  className={(hover || form.rating) >= n ? 'on' : ''}
                  onMouseEnter={() => setHover(n)}
                  onClick={() => setForm({ ...form, rating: n })}
                  aria-label={`${n} stars`}
                >
                  ★
                </button>
              ))}
            </div>
            <input placeholder="Your name" maxLength={40} value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
            <input placeholder="Role (optional)" maxLength={40} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
            <select value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })}>
              <option value="">Which product? (optional)</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <textarea
              rows="3"
              maxLength={500}
              placeholder="What did you think?"
              value={form.comment}
              onChange={(e) => setForm({ ...form, comment: e.target.value })}
            />
            {error && <p className="field-error">{error}</p>}
            <button type="submit" className="btn btn-dark" disabled={sending}>
              {sending ? 'Posting…' : 'Post review'}
            </button>
          </form>
        )}

        {status === 'loading' && <p className="hint" role="status">Loading reviews…</p>}
        {status === 'error' && (
          <p className="field-error" role="alert">
            Couldn't load reviews. <button type="button" className="link-btn" onClick={() => load()}>Try again</button>
          </p>
        )}
        {status === 'ready' && reviews.length === 0 && <p className="hint">No reviews yet. Be the first to write one.</p>}

        <div className="review-grid">
          {reviews.map((r) => {
            const product = byId.get(r.productId);
            return (
              <figure className="review-card" key={r.id}>
                <Stars value={r.rating} />
                <blockquote>“{r.comment}”</blockquote>
                <figcaption>
                  <span className="avatar">{r.author.charAt(0).toUpperCase()}</span>
                  <span>
                    <strong>{r.author}</strong>
                    <small>{r.role}{product ? ` · ${product.name}` : ''}</small>
                  </span>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}
