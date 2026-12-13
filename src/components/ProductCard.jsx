import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { money, percentOff } from '../utils/format';
import Stars from './Stars';

export default function ProductCard({ product, onQuickView, index }) {
  const { state, dispatch, notify } = useStore();
  const [added, setAdded] = useState(false);
  const wished = state.wishlist.includes(product.id);
  const inCart = state.cart.filter((l) => l.productId === product.id).reduce((n, l) => n + l.qty, 0);
  const left = product.stock - inCart;
  const lowStock = product.stock <= 10;

  const addToBag = () => {
    // Apparel needs a size, so send the shopper to the detail view to pick one.
    if (product.sizes) return onQuickView(product);
    if (left <= 0) return notify('No more stock for this item', 'warn');
    dispatch({ type: 'cart/add', productId: product.id, qty: 1 });
    notify(`${product.name} added to your bag`);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
    return undefined;
  };

  const toggleWish = () => {
    dispatch({ type: 'wishlist/toggle', productId: product.id });
    notify(wished ? 'Removed from wishlist' : 'Saved to wishlist', wished ? 'muted' : 'ok');
  };

  return (
    <article className="card" style={{ '--i': index }}>
      <div className="card-media">
        <button type="button" className="card-img-btn" onClick={() => onQuickView(product)} aria-label={`View ${product.name}`}>
          <img src={product.image} alt={product.name} loading="lazy" />
        </button>
        <div className="card-badges">
          {product.compareAtPrice && <span className="chip chip-acid">−{percentOff(product.price, product.compareAtPrice)}%</span>}
          {lowStock && <span className="chip chip-danger">Only {product.stock} left</span>}
        </div>
        <button
          type="button"
          className={`wish-btn ${wished ? 'is-on' : ''}`}
          onClick={toggleWish}
          aria-pressed={wished}
          aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></svg>
        </button>
        <button type="button" className="quick-btn" onClick={() => onQuickView(product)}>Quick view</button>
      </div>

      <div className="card-body">
        <span className="card-tag">{product.tag}</span>
        <h3 className="card-title" onClick={() => onQuickView(product)}>{product.name}</h3>
        <div className="card-rating">
          <Stars value={product.rating} />
          <span>{product.rating} · {product.reviewCount}</span>
        </div>
        <div className="card-foot">
          <div className="price">
            <strong>{money(product.price)}</strong>
            {product.compareAtPrice && <s>{money(product.compareAtPrice)}</s>}
          </div>
          <button
            type="button"
            className={`add-btn ${added ? 'is-added' : ''}`}
            onClick={addToBag}
            disabled={left <= 0}
          >
            {left <= 0 ? 'Maxed' : added ? '✓ Added' : product.sizes ? 'Pick size' : '+ Add'}
          </button>
        </div>
      </div>
    </article>
  );
}
