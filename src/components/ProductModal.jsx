import { useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { useCatalog } from '../context/CatalogContext';
import { CATEGORIES } from '../data/products';
import useLockBody from '../hooks/useLockBody';
import { money, percentOff } from '../utils/format';
import QtyStepper from './QtyStepper';
import Stars from './Stars';

export default function ProductModal({ product, onClose, onSelect, onOpenCart }) {
  const { state, dispatch, notify } = useStore();
  const { products } = useCatalog();
  const [qty, setQty] = useState(1);
  const [size, setSize] = useState(null);
  const [sizeError, setSizeError] = useState(false);
  useLockBody(Boolean(product), onClose);

  // Reset the local form whenever a different product is opened.
  useEffect(() => {
    setQty(1);
    setSize(null);
    setSizeError(false);
  }, [product?.id]);

  if (!product) return null;

  const inCart = state.cart.filter((l) => l.productId === product.id).reduce((n, l) => n + l.qty, 0);
  const left = product.stock - inCart;
  const wished = state.wishlist.includes(product.id);
  const category = CATEGORIES.find((c) => c.id === product.category);
  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 3);

  const add = (andOpen) => {
    if (product.sizes && !size) {
      setSizeError(true);
      return;
    }
    dispatch({ type: 'cart/add', productId: product.id, size, qty });
    notify(`${qty} × ${product.name}${size ? ` (${size})` : ''} added`);
    onClose();
    if (andOpen) onOpenCart();
  };

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={product.name}>
        <button type="button" className="close-btn" onClick={onClose} aria-label="Close">×</button>
        <div className="modal-media">
          <img src={product.image} alt={product.name} />
          {product.compareAtPrice && (
            <span className="chip chip-acid modal-sale">Save {percentOff(product.price, product.compareAtPrice)}%</span>
          )}
        </div>

        <div className="modal-body">
          <span className="card-tag">{category?.icon} {category?.label} · {product.tag}</span>
          <h2>{product.name}</h2>
          <div className="card-rating">
            <Stars value={product.rating} size="md" />
            <span>{product.rating} ({product.reviewCount} reviews)</span>
          </div>

          <div className="price price-lg">
            <strong>{money(product.price)}</strong>
            {product.compareAtPrice && <s>{money(product.compareAtPrice)}</s>}
          </div>

          <p className="modal-desc">{product.description}</p>

          <ul className="highlights">
            {product.highlights.map((h) => <li key={h}>{h}</li>)}
          </ul>

          <div className="use-case"><span>Best for</span>{product.useCase}</div>

          {product.sizes && (
            <div className="sizes">
              <span className={`sizes-label ${sizeError ? 'has-error' : ''}`}>
                {sizeError ? 'Please pick a size' : 'Size'}
              </span>
              <div className="size-row">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`size-btn ${size === s ? 'is-active' : ''}`}
                    onClick={() => { setSize(s); setSizeError(false); }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="stock-line">
            <span className={`dot ${left <= 5 ? 'dot-warn' : ''}`} />
            {left <= 0 ? 'You have all remaining stock in your bag' : `${left} available${inCart ? ` · ${inCart} in your bag` : ''}`}
          </div>

          <div className="modal-actions">
            <QtyStepper value={Math.min(qty, Math.max(left, 1))} max={Math.max(left, 1)} onChange={setQty} />
            <button type="button" className="btn btn-primary grow" disabled={left <= 0} onClick={() => add(false)}>
              Add to bag · {money(product.price * qty)}
            </button>
            <button
              type="button"
              className={`icon-btn icon-btn-dark ${wished ? 'is-wished' : ''}`}
              onClick={() => dispatch({ type: 'wishlist/toggle', productId: product.id })}
              aria-label="Toggle wishlist"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></svg>
            </button>
          </div>
          <button type="button" className="link-btn buy-now" disabled={left <= 0} onClick={() => add(true)}>
            Add and go to bag →
          </button>

          {related.length > 0 && (
            <div className="related">
              <span className="related-title">Pairs well with</span>
              <div className="related-row">
                {related.map((r) => (
                  <button type="button" key={r.id} className="related-item" onClick={() => onSelect(r)}>
                    <img src={r.image} alt="" />
                    <span>{r.name}</span>
                    <strong>{money(r.price)}</strong>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
