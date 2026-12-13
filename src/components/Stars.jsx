export default function Stars({ value, size = 'sm' }) {
  return (
    <span className={`stars stars-${size}`} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= Math.round(value) ? 'on' : ''}>★</span>
      ))}
    </span>
  );
}
