import { useEffect } from 'react';

// Stops the page behind a modal or drawer from scrolling, and closes it on Escape.
export default function useLockBody(active, onEscape) {
  useEffect(() => {
    if (!active) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && onEscape?.();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [active, onEscape]);
}
