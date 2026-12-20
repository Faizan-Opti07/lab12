import { useCatalog } from '../context/CatalogContext';
import { money } from '../utils/format';

export default function Featured({ onQuickView }) {
  const { products } = useCatalog();
  const picks = products.filter((p) => p.featured);
  if (picks.length === 0) return null;
  return (
    <section className="featured" id="featured">
      <div className="container">
        <div className="section-head light">
          <div>
            <span className="eyebrow">Editor's picks</span>
            <h2>Built for the blue team<span className="accent">.</span></h2>
          </div>
          <p>Three pieces our analysts reach for first. Tap any card to see the full spec.</p>
        </div>
        <div className="featured-grid">
          {picks.map((p, i) => (
            <button type="button" key={p.id} className={`feat-card feat-${i}`} onClick={() => onQuickView(p)}>
              <img src={p.image} alt={p.name} loading="lazy" />
              <div className="feat-overlay">
                <span className="card-tag">{p.tag}</span>
                <h3>{p.name}</h3>
                <div className="feat-row">
                  <strong>{money(p.price)}</strong>
                  <span className="feat-go">View →</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
