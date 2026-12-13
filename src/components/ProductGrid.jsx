import ProductCard from './ProductCard';

export default function ProductGrid({ products, onQuickView, emptyAction }) {
  if (products.length === 0) {
    return (
      <div className="empty">
        <div className="empty-icon">⌀</div>
        <h3>Nothing in the void</h3>
        <p>No gear matches those filters. Try widening the price range or clearing the search.</p>
        <button type="button" className="btn btn-ghost-dark" onClick={emptyAction}>Clear filters</button>
      </div>
    );
  }
  return (
    <div className="grid">
      {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} onQuickView={onQuickView} />)}
    </div>
  );
}
