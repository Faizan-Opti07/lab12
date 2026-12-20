import { useEffect, useRef, useState } from 'react';
import { useStore } from '../context/StoreContext';
import BlackHoleLogo from './BlackHoleLogo';

export default function Header({ search, onSearch, onOpenCart, showWishlist, onToggleWishlist }) {
  const { totals, state } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [bump, setBump] = useState(false);
  const prevCount = useRef(totals.itemCount);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Small bounce on the bag icon whenever the item count goes up.
  useEffect(() => {
    if (totals.itemCount > prevCount.current) {
      setBump(true);
      const t = setTimeout(() => setBump(false), 450);
      prevCount.current = totals.itemCount;
      return () => clearTimeout(t);
    }
    prevCount.current = totals.itemCount;
    return undefined;
  }, [totals.itemCount]);

  return (
    <header className={`header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="container header-inner">
        <a href="#top" className="brand" aria-label="Void Iz Vaccum home">
          <BlackHoleLogo />
          <span className="brand-text">VOID<em>iz</em>VACCUM</span>
        </a>

        <nav className="nav">
          <a href="#shop">Shop</a>
          <a href="#featured">Featured</a>
          <a href="#reviews">Reviews</a>
          <a href="#signal">Newsletter</a>
        </nav>

        <div className="header-actions">
          <label className="search">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <input
              type="search"
              placeholder="Search gear…"
              value={search}
              onChange={(e) => onSearch(e.target.value)}
              onFocus={() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })}
            />
          </label>

          <button
            type="button"
            className={`icon-btn ${showWishlist ? 'is-active' : ''}`}
            onClick={onToggleWishlist}
            aria-label="Show wishlist"
            title="Wishlist"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></svg>
            {state.wishlist.length > 0 && <span className="badge badge-soft">{state.wishlist.length}</span>}
          </button>

          <button type="button" className={`icon-btn bag-btn ${bump ? 'bump' : ''}`} onClick={onOpenCart} aria-label="Open bag">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
            {totals.itemCount > 0 && <span className="badge">{totals.itemCount}</span>}
          </button>
        </div>
      </div>
    </header>
  );
}
