import { useCatalog } from '../context/CatalogContext';

export default function Hero({ onQuickView }) {
  const { byId } = useCatalog();
  const spotlight = byId.get(7); // empty until the catalogue has loaded
  return (
    <section className="hero" id="top">
      <div className="hero-grid-bg" aria-hidden="true" />
      <div className="hero-glow" aria-hidden="true" />
      <div className="container hero-inner">
        <div className="hero-copy">
          <span className="eyebrow"><span className="pulse" /> Winter Drop · 2026</span>
          <h1>
            Secure the
            <br />
            <span className="accent">unknown.</span>
          </h1>
          <p className="lead">
            Defensive cyber gear for students, home-labbers and blue teams. Hand-picked hardware, books and apparel
            for learning security on systems you own.
          </p>
          <div className="hero-cta">
            <a href="#shop" className="btn btn-primary">Shop the drop <span aria-hidden="true">→</span></a>
            {spotlight && (
              <button type="button" className="btn btn-ghost" onClick={() => onQuickView(spotlight)}>View SOC Kit</button>
            )}
          </div>
          <dl className="hero-stats">
            <div><dt>17</dt><dd>curated products</dd></div>
            <div><dt>4.8★</dt><dd>average rating</dd></div>
            <div><dt>$100+</dt><dd>free shipping</dd></div>
          </dl>
        </div>

        {spotlight && (
          <button type="button" className="hero-card" onClick={() => onQuickView(spotlight)}>
            <div className="hero-card-img">
              <img src={spotlight.image} alt={spotlight.name} />
            </div>
            <div className="hero-card-body">
              <span className="chip chip-acid">Bestseller</span>
              <h3>{spotlight.name}</h3>
              <p>{spotlight.useCase}</p>
              <div className="hero-card-price">
                <strong>${spotlight.price}</strong>
                {spotlight.compareAtPrice && <s>${spotlight.compareAtPrice}</s>}
              </div>
            </div>
            <div className="terminal" aria-hidden="true">
              <span>$ suricata --status</span>
              <span className="ok">● IDS online · 0 alerts</span>
            </div>
          </button>
        )}
      </div>
    </section>
  );
}
