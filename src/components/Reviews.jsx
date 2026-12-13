import { useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { PRODUCTS, SEED_REVIEWS } from '../data/products';
import Stars from './Stars';

const EMPTY = { author: '', role: '', productId: '', rating: 0, comment: '' };

export default function Reviews() {
  const { notify } = useStore();
  const [reviews, setReviews] = useState(SEED_REVIEWS);
  const [form, setForm] = useState(EMPTY);
  const [hover, setHover] = useState(0);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);

  const average = useMemo(
    () => (reviews.reduce((n, r) => n + r.rating, 0) / reviews.length).toFixed(1),
    [reviews],
  );

  const submit = (e) => {
    e.preventDefault();
    if (!form.author.trim() || !form.rating || form.comment.trim().length < 10) {
      setError('Add your name, a star rating and at least 10 characters.');
      return;
    }
    const review = {
      ...form,
      id: crypto.randomUUID(),
      productId: form.productId ? Number(form.productId) : null,
      role: form.role.trim() || 'Verified buyer',
      date: new Date().toISOString().slice(0, 10),
    };
    setReviews((r) => [review, ...r]);
    setForm(EMPTY);
    setError('');
    setShowForm(false);
    notify('Thanks! Your review is live');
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
            <input placeholder="Your name" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
            <input placeholder="Role (optional)" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
            <select value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })}>
              <option value="">Which product? (optional)</option>
              {PRODUCTS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <textarea
              rows="3"
              placeholder="What did you think?"
              value={form.comment}
              onChange={(e) => setForm({ ...form, comment: e.target.value })}
            />
            {error && <p className="field-error">{error}</p>}
            <button type="submit" className="btn btn-dark">Post review</button>
          </form>
        )}

        <div className="review-grid">
          {reviews.map((r) => {
            const product = PRODUCTS.find((p) => p.id === r.productId);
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
