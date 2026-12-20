// Thin client for the NestJS backend (lab_10/backend).
// Every success comes back as { success: true, data }, every failure as { success: false, error }.
const BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
const OFFLINE = 'Cannot reach the store server. Make sure the backend is running.';

// The backend rejects quantities above 10 on a single order line, so bigger lines are split.
const MAX_LINE_QTY = 10;

export class ApiError extends Error {
  constructor(message, { status = 0, details } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = Array.isArray(details) ? details : [];
  }
}

async function request(path, { method = 'GET', body, signal } = {}) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError(OFFLINE);
  }

  let payload = null;
  try {
    payload = await res.json();
  } catch {
    // Not JSON, e.g. the dev proxy returning an empty 5xx because the backend is down.
  }

  if (!res.ok || !payload?.success) {
    if (!payload && res.status >= 500) throw new ApiError(OFFLINE, { status: res.status });
    throw new ApiError(payload?.error?.message || `Request failed (${res.status})`, {
      status: res.status,
      details: payload?.error?.details,
    });
  }
  return payload.data;
}

export async function getProducts(signal) {
  const data = await request('/products', { signal });
  return data.data;
}

export async function getReviews(signal) {
  const data = await request('/reviews', { signal });
  return data.data;
}

export async function createReview(review) {
  const data = await request('/reviews', { method: 'POST', body: review });
  return data.review;
}

export async function subscribeToNewsletter(email) {
  const data = await request('/newsletter/subscribe', { method: 'POST', body: { email } });
  return data.message;
}

/** lines: [{ productId, qty }]. Prices and totals are always recalculated by the server. */
export async function createOrder({ customer, shipping, promoCode, lines }) {
  const items = lines.flatMap(({ productId, qty }) => {
    const chunks = [];
    for (let left = qty; left > 0; left -= MAX_LINE_QTY) {
      chunks.push({ productId, quantity: Math.min(left, MAX_LINE_QTY) });
    }
    return chunks;
  });
  const data = await request('/orders', {
    method: 'POST',
    body: { ...customer, shipping, promoCode: promoCode || undefined, items, ethicsAccepted: true },
  });
  return data.order;
}
