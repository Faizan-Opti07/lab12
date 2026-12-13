import { CATEGORIES } from '../data/products';

export const SORTS = [
  { id: 'featured', label: 'Featured' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
  { id: 'rating', label: 'Top rated' },
  { id: 'popular', label: 'Most reviewed' },
];

export default function Filters({ filters, onChange, counts, resultCount, onReset }) {
  const set = (patch) => onChange({ ...filters, ...patch });
  const isDirty =
    filters.category !== 'all' || filters.maxPrice < 100 || filters.hideLowStock || filters.onSale || filters.wishlistOnly;

  return (
    <div className="filters">
      <div className="chips" role="tablist" aria-label="Categories">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={filters.category === c.id}
            className={`cat-chip ${filters.category === c.id ? 'is-active' : ''}`}
            onClick={() => set({ category: c.id })}
          >
            <span className="cat-icon">{c.icon}</span>
            {c.label}
            <span className="cat-count">{counts[c.id] ?? 0}</span>
          </button>
        ))}
      </div>

      <div className="toolbar">
        <div className="toolbar-left">
          <label className="range">
            <span>Up to <strong>${filters.maxPrice}</strong></span>
            <input
              type="range"
              min="10"
              max="100"
              step="5"
              value={filters.maxPrice}
              onChange={(e) => set({ maxPrice: Number(e.target.value) })}
              style={{ '--fill': `${((filters.maxPrice - 10) / 90) * 100}%` }}
            />
          </label>
          <label className="toggle">
            <input type="checkbox" checked={filters.hideLowStock} onChange={(e) => set({ hideLowStock: e.target.checked })} />
            <span className="toggle-track" />
            Low stock hidden
          </label>
          <label className="toggle">
            <input type="checkbox" checked={filters.onSale} onChange={(e) => set({ onSale: e.target.checked })} />
            <span className="toggle-track" />
            On sale
          </label>
        </div>
        <div className="toolbar-right">
          <span className="result-count">{resultCount} item{resultCount === 1 ? '' : 's'}</span>
          {isDirty && <button type="button" className="link-btn" onClick={onReset}>Reset</button>}
          <select className="select" value={filters.sort} onChange={(e) => set({ sort: e.target.value })} aria-label="Sort products">
            {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </div>
      </div>
    </div>
  );
}
