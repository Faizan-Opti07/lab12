import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react';
import { PROMO_CODES, SHIPPING_OPTIONS } from '../data/products';
import { useCatalog } from './CatalogContext';

const StoreContext = createContext(null);
const STORAGE_KEY = 'void-store-v1';

// A cart line is identified by product id + size (apparel can be bought in several sizes).
export const lineKey = (productId, size) => `${productId}:${size || '-'}`;

const initialState = {
  cart: [], // { key, productId, size, qty }
  wishlist: [], // product ids
  promo: null, // promo code string
  shipping: 'standard',
  orders: [],
};

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved ? { ...initialState, ...saved } : initialState;
  } catch {
    return initialState;
  }
}

// The reducer needs live stock levels, so it is built around the current catalogue (id -> product).
const makeReducer = (byId) => function storeReducer(state, action) {
  switch (action.type) {
    case 'cart/add': {
      const { productId, size, qty } = action;
      const product = byId.get(productId);
      if (!product) return state;
      const stock = product.stock;
      const key = lineKey(productId, size);
      const inCart = state.cart.filter((l) => l.productId === productId).reduce((n, l) => n + l.qty, 0);
      const addable = Math.min(qty, stock - inCart);
      if (addable <= 0) return state;
      const existing = state.cart.find((l) => l.key === key);
      const cart = existing
        ? state.cart.map((l) => (l.key === key ? { ...l, qty: l.qty + addable } : l))
        : [...state.cart, { key, productId, size, qty: addable }];
      return { ...state, cart };
    }
    case 'cart/setQty': {
      const line = state.cart.find((l) => l.key === action.key);
      const product = line && byId.get(line.productId);
      if (!product) return state;
      const stock = product.stock;
      const others = state.cart
        .filter((l) => l.productId === line.productId && l.key !== line.key)
        .reduce((n, l) => n + l.qty, 0);
      const qty = Math.max(0, Math.min(action.qty, stock - others));
      const cart = qty === 0
        ? state.cart.filter((l) => l.key !== action.key)
        : state.cart.map((l) => (l.key === action.key ? { ...l, qty } : l));
      return { ...state, cart };
    }
    case 'cart/remove':
      return { ...state, cart: state.cart.filter((l) => l.key !== action.key) };
    case 'cart/clear':
      return { ...state, cart: [], promo: null };
    case 'wishlist/toggle': {
      const has = state.wishlist.includes(action.productId);
      return {
        ...state,
        wishlist: has ? state.wishlist.filter((id) => id !== action.productId) : [...state.wishlist, action.productId],
      };
    }
    case 'promo/set':
      return { ...state, promo: action.code };
    case 'shipping/set':
      return { ...state, shipping: action.id };
    case 'order/place':
      return { ...state, orders: [action.order, ...state.orders], cart: [], promo: null };
    default:
      return state;
  }
};

export function StoreProvider({ children }) {
  const { byId } = useCatalog();
  const reducer = useMemo(() => makeReducer(byId), [byId]);
  const [state, dispatch] = useReducer(reducer, undefined, loadState);
  const [toasts, setToasts] = useState([]);

  // Keep the cart, wishlist and orders across page reloads.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const notify = useCallback((message, tone = 'ok') => {
    const id = crypto.randomUUID();
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800);
  }, []);

  // Derived totals, recalculated only when the cart, promo or shipping changes.
  const totals = useMemo(() => {
    // Lines whose product is not in the catalogue (still loading, or removed) are skipped.
    const lines = state.cart
      .filter((l) => byId.has(l.productId))
      .map((l) => {
        const product = byId.get(l.productId);
        return { ...l, product, lineTotal: product.price * l.qty };
      });
    const itemCount = lines.reduce((n, l) => n + l.qty, 0);
    const subtotal = lines.reduce((n, l) => n + l.lineTotal, 0);
    const savings = lines.reduce(
      (n, l) => n + (l.product.compareAtPrice ? (l.product.compareAtPrice - l.product.price) * l.qty : 0),
      0,
    );
    const promo = state.promo ? PROMO_CODES[state.promo] : null;
    const discount = promo ? Math.round(subtotal * promo.percent) / 100 : 0;
    const option = SHIPPING_OPTIONS.find((s) => s.id === state.shipping);
    const shipping = itemCount === 0 || (option.freeFrom && subtotal >= option.freeFrom) ? 0 : option.price;
    const total = Math.max(0, subtotal - discount + shipping);
    return { lines, itemCount, subtotal, savings, discount, shipping, total, promo, option };
  }, [state.cart, state.promo, state.shipping, byId]);

  const value = { state, dispatch, totals, toasts, notify };
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}
