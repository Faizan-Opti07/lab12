import { useState } from 'react';
import { createOrder } from '../api/client';
import { useCatalog } from '../context/CatalogContext';
import { useStore } from '../context/StoreContext';
import useLockBody from '../hooks/useLockBody';
import { money } from '../utils/format';

const STEPS = ['Details', 'Payment', 'Review'];
const EMPTY = { firstName: '', lastName: '', email: '', address: '', city: '', card: '', expiry: '', cvc: '', ethics: false };
const DETAIL_FIELDS = ['firstName', 'lastName', 'email', 'address', 'city'];

// Same rules the backend applies, so most mistakes are caught before the request is sent.
const NAME = /^[\p{L}][\p{L} .'-]*$/u;

function validate(step, f) {
  const e = {};
  if (step === 0) {
    const first = f.firstName.trim();
    const last = f.lastName.trim();
    if (!first) e.firstName = 'Required';
    else if (first.length < 2 || !NAME.test(first)) e.firstName = 'Use at least 2 letters';
    if (!last) e.lastName = 'Required';
    else if (last.length < 2 || !NAME.test(last)) e.lastName = 'Use at least 2 letters';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email)) e.email = 'Enter a valid email';
    if (f.address.trim().length < 5) e.address = 'Enter your full address';
    if (f.city.trim().length < 2) e.city = 'Required';
  }
  if (step === 1) {
    if (f.card.replace(/\s/g, '').length !== 16) e.card = 'Card number must be 16 digits';
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(f.expiry)) e.expiry = 'Use MM/YY';
    if (!/^\d{3,4}$/.test(f.cvc)) e.cvc = '3–4 digits';
  }
  if (step === 2 && !f.ethics) e.ethics = 'Please confirm to continue';
  return e;
}

const formatCard = (v) => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
const formatExpiry = (v) => {
  const d = v.replace(/\D/g, '').slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

export default function Checkout({ open, onClose }) {
  const { state, dispatch, totals } = useStore();
  const { refresh } = useCatalog();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [placing, setPlacing] = useState(false);
  const [order, setOrder] = useState(null);
  useLockBody(open, onClose);

  if (!open) return null;

  const update = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const next = () => {
    const e = validate(step, form);
    setErrors(e);
    setSubmitError('');
    if (Object.keys(e).length) return;
    if (step < 2) setStep(step + 1);
    else placeOrder();
  };

  // Sends the order to the backend. It re-prices the cart, checks stock and saves everything in PostgreSQL.
  // No payment is taken: card details stay in this form and are never sent.
  const placeOrder = async () => {
    setPlacing(true);
    setSubmitError('');
    try {
      const saved = await createOrder({
        customer: {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: form.email.trim(),
          address: form.address.trim(),
          city: form.city.trim(),
        },
        shipping: state.shipping,
        promoCode: state.promo,
        lines: totals.lines.map((l) => ({ productId: l.productId, qty: l.qty })),
      });
      const placed = {
        number: saved.orderNumber,
        date: saved.createdAt,
        name: `${saved.firstName} ${saved.lastName}`,
        email: saved.email,
        items: totals.lines.map((l) => ({ name: l.product.name, size: l.size, qty: l.qty, total: l.lineTotal })),
        total: saved.total,
        shipping: saved.shipping.label,
      };
      dispatch({ type: 'order/place', order: placed });
      setOrder(placed);
    } catch (err) {
      // Field-level problems go back to the form, anything else is shown above the buttons.
      const fieldErrors = {};
      const other = [];
      err.details?.forEach((d) => {
        if (DETAIL_FIELDS.includes(d.field)) fieldErrors[d.field] = d.message;
        else other.push(`${d.field} ${d.message}`);
      });
      if (Object.keys(fieldErrors).length) {
        setErrors(fieldErrors);
        setStep(0);
      }
      setSubmitError(
        other.length
          ? `${err.message}: ${other.join('; ')}`
          : Object.keys(fieldErrors).length
            ? 'Please fix the highlighted details.'
            : err.message,
      );
    } finally {
      setPlacing(false);
      refresh(); // stock changed on a success, and may have changed on a "not enough stock" error
    }
  };

  const close = () => {
    onClose();
    setSubmitError('');
    if (order) {
      setOrder(null);
      setStep(0);
      setForm(EMPTY);
    }
  };

  const field = (name, label, props = {}) => (
    <label className={`field ${errors[name] ? 'has-error' : ''} ${props.wide ? 'wide' : ''}`}>
      <span>{label}</span>
      <input
        value={form[name]}
        onChange={(e) => update(name, props.format ? props.format(e.target.value) : e.target.value)}
        placeholder={props.placeholder}
        inputMode={props.inputMode}
        autoComplete={props.autoComplete}
        type={props.type || 'text'}
      />
      {errors[name] && <small>{errors[name]}</small>}
    </label>
  );

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="modal checkout" role="dialog" aria-modal="true" aria-label="Checkout">
        <button type="button" className="close-btn" onClick={close} aria-label="Close">×</button>

        {order ? (
          <div className="success">
            <div className="success-ring"><span>✓</span></div>
            <h2>Order confirmed</h2>
            <p>Thanks, {form.firstName}. A receipt is on its way to <strong>{order.email}</strong>.</p>
            <div className="order-card">
              <div><span>Order</span><strong>{order.number}</strong></div>
              <div><span>Delivery</span><strong>{order.shipping}</strong></div>
              <div><span>Total</span><strong>{money(order.total)}</strong></div>
            </div>
            <button type="button" className="btn btn-primary" onClick={close}>Continue shopping</button>
          </div>
        ) : (
          <div className="checkout-grid">
            <div className="checkout-main">
              <h2>Checkout</h2>
              <ol className="steps">
                {STEPS.map((s, i) => (
                  <li key={s} className={i === step ? 'is-current' : i < step ? 'is-done' : ''}>
                    <span>{i < step ? '✓' : i + 1}</span>{s}
                  </li>
                ))}
              </ol>

              {step === 0 && (
                <div className="form-grid">
                  {field('firstName', 'First name', { autoComplete: 'given-name' })}
                  {field('lastName', 'Last name', { autoComplete: 'family-name' })}
                  {field('email', 'Email', { wide: true, type: 'email', autoComplete: 'email', placeholder: 'you@university.edu' })}
                  {field('address', 'Address', { wide: true, autoComplete: 'street-address' })}
                  {field('city', 'City', { wide: true, autoComplete: 'address-level2' })}
                </div>
              )}

              {step === 1 && (
                <div className="form-grid">
                  <div className="card-preview wide">
                    <span className="chip-mark" />
                    <span className="card-num">{form.card || '•••• •••• •••• ••••'}</span>
                    <div><small>{`${form.firstName} ${form.lastName}`.trim() || 'CARD HOLDER'}</small><small>{form.expiry || 'MM/YY'}</small></div>
                  </div>
                  {field('card', 'Card number', { wide: true, inputMode: 'numeric', format: formatCard, placeholder: '4242 4242 4242 4242', autoComplete: 'cc-number' })}
                  {field('expiry', 'Expiry', { inputMode: 'numeric', format: formatExpiry, placeholder: 'MM/YY', autoComplete: 'cc-exp' })}
                  {field('cvc', 'CVC', { inputMode: 'numeric', format: (v) => v.replace(/\D/g, '').slice(0, 4), placeholder: '123', autoComplete: 'cc-csc' })}
                  <p className="hint wide">🔒 Demo checkout. Card details stay in your browser and are never sent anywhere.</p>
                </div>
              )}

              {step === 2 && (
                <div className="review">
                  <div className="review-block">
                    <span>Ship to</span>
                    <p>{form.firstName} {form.lastName}<br />{form.address}, {form.city}<br />{form.email}</p>
                    <button type="button" className="link-btn" onClick={() => setStep(0)}>Edit</button>
                  </div>
                  <div className="review-block">
                    <span>Pay with</span>
                    <p>Card ending {form.card.slice(-4)}</p>
                    <button type="button" className="link-btn" onClick={() => setStep(1)}>Edit</button>
                  </div>
                  <label className={`ethics ${errors.ethics ? 'has-error' : ''}`}>
                    <input type="checkbox" checked={form.ethics} onChange={(e) => update('ethics', e.target.checked)} />
                    <span>I will only use this gear on systems I own or have written permission to test.</span>
                  </label>
                  {errors.ethics && <p className="field-error">{errors.ethics}</p>}
                </div>
              )}

              {submitError && <p className="field-error submit-error" role="alert">{submitError}</p>}

              <div className="checkout-actions">
                {step > 0 && <button type="button" className="btn btn-ghost-dark" onClick={() => setStep(step - 1)}>← Back</button>}
                <button type="button" className="btn btn-primary grow" onClick={next} disabled={placing}>
                  {placing ? <span className="spinner" /> : step < 2 ? 'Continue' : `Place order · ${money(totals.total)}`}
                </button>
              </div>
            </div>

            <aside className="checkout-side">
              <h3>Summary</h3>
              <ul>
                {totals.lines.map((l) => (
                  <li key={l.key}>
                    <span className="thumb"><img src={l.product.image} alt="" /><em>{l.qty}</em></span>
                    <span className="grow">{l.product.name}{l.size && <small> · {l.size}</small>}</span>
                    <span>{money(l.lineTotal)}</span>
                  </li>
                ))}
              </ul>
              <dl className="summary">
                <div><dt>Subtotal</dt><dd>{money(totals.subtotal)}</dd></div>
                {totals.discount > 0 && <div className="save"><dt>Promo ({state.promo})</dt><dd>−{money(totals.discount)}</dd></div>}
                <div><dt>{totals.option.label}</dt><dd>{totals.shipping === 0 ? 'Free' : money(totals.shipping)}</dd></div>
                <div className="grand"><dt>Total</dt><dd>{money(totals.total)}</dd></div>
              </dl>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
