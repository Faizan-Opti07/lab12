import BlackHoleLogo from './BlackHoleLogo';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <a href="#top" className="brand">
            <BlackHoleLogo size={40} />
            <span className="brand-text">VOID<em>iz</em>VACCUM</span>
          </a>
          <p>Defensive gear for people who learn security the right way.</p>
        </div>
        <div className="footer-cols">
          <div><h4>Shop</h4><a href="#shop">All gear</a><a href="#featured">Featured</a><a href="#reviews">Reviews</a></div>
          <div><h4>Help</h4><span>Shipping</span><span>Returns</span><span>Contact</span></div>
          <div><h4>Codes</h4><span className="mono">BLUETEAM10</span><span className="mono">STUDENT15</span></div>
        </div>
      </div>
      <div className="container footer-base">
        <span>© 2026 Void Iz Vaccum · FSWD Lab 11 by Faizan</span>
        <span>Built with React</span>
      </div>
    </footer>
  );
}
