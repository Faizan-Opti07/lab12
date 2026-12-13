# Lab 11 · Void Iz Vaccum Store (React)

FSWD Lab 11 by **Faizan**. The Void Iz Vaccum cyber-gear storefront from Lab 10, rebuilt in React with reusable components and state.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Components

| Component | What it does |
|---|---|
| `App` | Holds page state: search, filters, selected product, open drawer/checkout |
| `Header` | Logo, nav, live search, wishlist toggle, bag button with item badge |
| `Hero`, `Perks` | Landing banner with spotlight product and the perks strip |
| `Filters` | Category chips with live counts, price slider, toggles, sort menu |
| `ProductGrid` / `ProductCard` | Catalogue grid; add to bag, wishlist, quick view, stock badges |
| `ProductModal` | Product details, size picker, quantity stepper, related items |
| `CartDrawer` | Bag lines, quantity edits, shipping choice, promo codes, totals |
| `Checkout` | 3-step form (details → payment → review) with validation and confirmation |
| `Featured`, `Reviews`, `Newsletter`, `Footer` | Editor's picks, review form with star rating, sign-up form |
| `Stars`, `QtyStepper`, `Toasts` | Small shared UI pieces |

## State

- **`useState`**: search text, filters, modal/drawer/checkout visibility, form fields, errors, hover state.
- **`useReducer` + Context** (`src/context/StoreContext.jsx`): cart, wishlist, promo code, shipping method and orders, shared by every component through `useStore()`.
- **`useMemo`**: filtered and sorted product list, category counts, cart totals.
- **`useEffect`**: saves the store to `localStorage`, scroll-aware header, body scroll lock and Escape-to-close (`useLockBody` hook).

## Store rules

- Quantities can never exceed stock (checked across all sizes of the same product).
- Shipping: Standard $5 (free from $100), Express $12, Campus pickup free.
- Promo codes: `BLUETEAM10` (10% off), `STUDENT15` (15% off).
- Checkout requires confirming the gear is used only on systems you own or are authorised to test.
- Checkout is a demo: no payment is taken and nothing leaves the browser.
