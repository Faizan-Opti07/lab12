import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getProducts } from '../api/client';
import { PRODUCT_META } from '../data/products';

const CatalogContext = createContext(null);

const photo = (file) => `${import.meta.env.BASE_URL}products/${file}`;

// Merge an API product with the front-end extras (local photo, sizes, featured flag).
function enrich(product) {
  const meta = PRODUCT_META[product.id] || {};
  return {
    ...product,
    image: meta.image ? photo(meta.image) : product.imageUrl,
    ...(meta.sizes ? { sizes: meta.sizes } : {}),
    ...(meta.featured ? { featured: true } : {}),
  };
}

export function CatalogProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [error, setError] = useState('');

  // silent = refresh in the background (e.g. stock after an order) without flashing the loading state.
  const load = useCallback(async ({ signal, silent = false } = {}) => {
    if (!silent) setStatus('loading');
    try {
      const list = await getProducts(signal);
      setProducts(list.map(enrich));
      setStatus('ready');
      setError('');
    } catch (err) {
      if (err.name === 'AbortError') return;
      if (silent) return;
      setError(err.message);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load({ signal: controller.signal });
    return () => controller.abort();
  }, [load]);

  const value = useMemo(() => {
    const byId = new Map(products.map((p) => [p.id, p]));
    return { products, byId, status, error, reload: () => load(), refresh: () => load({ silent: true }) };
  }, [products, status, error, load]);

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog must be used inside <CatalogProvider>');
  return ctx;
}
