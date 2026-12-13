import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { PROMO_CODES, SHIPPING_OPTIONS } from '../data/products';
import useLockBody from '../hooks/useLockBody';
import { money } from '../utils/format';
import QtyStepper from './QtyStepper';

export default function CartDrawer({ open, onClose, onCheckout }) {
  const { state, dispatch, totals, notify } = useStore();
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState('');
  useLockBody(open, onClose);

  const freeFrom = 100;
  const toFree = Math.max(0, freeFrom - totals.subtotal);
  const progress = Math.min(100, (totals.subtotal / freeFrom) * 100);

  const applyCode = (e) => {
    e.preventDefault();
    const normalized = code.trim().toUpperCase();
    if (!PROMO_CODES[normalized]) {
      setCodeError('That code is not valid');
      return;
    }
    dispatch({ type: 'promo/set', code: normalized });
    setCode('');
    setCodeError('');
    notify(`${PROMO_CODES[normalized].label} applied`);
  };

  return (
    <>
      <div className={`scrim ${open ? 'is-open' : ''}`} onClick={onClose} aria-hidden="true" />
      <aside className={`drawer ${open ? 'is-open' : ''}`} aria-label="Shopping bag" aria-hidden={!open}>
        <div className="drawer-head">
          <h2>Your bag <span>{totals.itemCount}</span></h2>
          <button type="button" className="close-btn close-btn-light" onClick={onClose} aria-label="Close bag">×</button>
        </div>

        {totals.lines.length === 0 ? (
          <div className="drawer-empty">
            <div className="empty-icon">⌀</div>
            <h3>Your bag is empty</h3>
            <p>Add some gear and it will show up here.</p>
            <button type="button" className="btn btn-primary" onClick={onClose}>Keep shopping</button>
          </div>
        ) : (
          <>
            <div className="ship-meter">
              <p>
                {state.shipping !== 'standard'
                  ? `${totals.option.label} shipping selected`
                  : toFree > 0
                    ? <>You are <strong>{money(toFree)}</strong> away from free shipping</>
                    : <>✓ You unlocked <strong>free shipping</strong></>}
              </p>
              <div className="meter"><span style={{ width: `${progress}%` }} /></div>
            </div>

            <ul className="lines">
              {totals.lines.map((l) => {
                const others = totals.lines
                  .filter((x) => x.productId === l.productId && x.key !== l.key)
                  .reduce((n, x) => n + x.qty, 0);
                return (
                  <li key={l.key} className="line">
                    <img src={l.product.image} alt="" />
                    <div className="line-info">
                      <strong>{l.product.name}</strong>
                      <small>{l.size ? `Size ${l.size} · ` : ''}{money(l.product.price)} each</small>
                      <div className="line-controls">
                        <QtyStepper
                          small
                          value={l.qty}
                          max={l.product.stock - others}
                          onChange={(qty) => dispatch({ type: 'cart/setQty', key: l.key, qty })}
                        />
                        <button type="button" className="link-btn muted" onClick={() => dispatch({ type: 'cart/remove', key: l.key })}>
                          Remove
                        </button>
                      </div>
                    </div>
                    <span className="line-total">{money(l.lineTotal)}</span>
                  </li>
                );
              })}
            </ul>

            <div className="drawer-foot">
              <fieldset className="ship-options">
                <legend>Delivery</legend>
                {SHIPPING_OPTIONS.map((s) => (
                  <label key={s.id} className={`ship-opt ${state.shipping === s.id ? 'is-active' : ''}`}>
                    <input
                      type="radio"
                      name="shipping"
                      checked={state.shipping === s.id}
                      onChange={() => dispatch({ type: 'shipping/set', id: s.id })}
                    />
                    <span>{s.label}<small>{s.eta}</small></span>
                    <em>{s.price === 0 ? 'Free' : s.freeFrom && totals.subtotal >= s.freeFrom ? 'Free' : money(s.price)}</em>
                  </label>
                ))}
              </fieldset>

              {totals.promo ? (
                <div className="promo-applied">
                  <span>🏷 {state.promo} · {totals.promo.label}</span>
                  <button type="button" className="link-btn muted" onClick={() => dispatch({ type: 'promo/set', code: null })}>Remove</button>
                </div>
              ) : (
                <form className="promo" onSubmit={applyCode}>
                  <input
                    value={code}
                    onChange={(e) => { setCode(e.target.value); setCodeError(''); }}
                    placeholder="Promo code (try STUDENT15)"
                    aria-label="Promo code"
                  />
                  <button type="submit" className="btn btn-sm" disabled={!code.trim()}>Apply</button>
                </form>
              )}
              {codeError && <p className="field-error">{codeError}</p>}

              <dl className="summary">
                <div><dt>Subtotal</dt><dd>{money(totals.subtotal)}</dd></div>
                {totals.savings > 0 && <div className="save"><dt>Sale savings</dt><dd>−{money(totals.savings)}</dd></div>}
                {totals.discount > 0 && <div className="save"><dt>Promo</dt><dd>−{money(totals.discount)}</dd></div>}
                <div><dt>Shipping</dt><dd>{totals.shipping === 0 ? 'Free' : money(totals.shipping)}</dd></div>
                <div className="grand"><dt>Total</dt><dd>{money(totals.total)}</dd></div>
              </dl>

              <button type="button" className="btn btn-primary block" onClick={onCheckout}>
                Checkout · {money(totals.total)}
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
