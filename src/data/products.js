// Products, prices, stock and reviews now come from the backend API (see src/api/client.js).
// This file only keeps the front-end extras the API does not provide.

export const CATEGORIES = [
  { id: 'all', label: 'Everything', icon: '◎' },
  { id: 'network-tools', label: 'Network', icon: '⌁' },
  { id: 'security-hardware', label: 'Hardware Keys', icon: '⛨' },
  { id: 'hardware-tools', label: 'Hardware Hacking', icon: '⚙' },
  { id: 'malware-analysis', label: 'Malware Lab', icon: '☣' },
  { id: 'books', label: 'Books', icon: '▤' },
  { id: 'apparel', label: 'Apparel', icon: '◭' },
];

const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

// Keyed by backend product id: local photo in /public/products, size options, editor's pick flag.
export const PRODUCT_META = {
  1: { image: 'triage-usb.jpg' },
  2: { image: 'rf-sdr.jpg' },
  3: { image: 'packet-tap.jpg' },
  4: { image: 'blue-tee.jpg', sizes: SIZES },
  5: { image: 'analyst-cap.jpg' },
  6: { image: 'security-key.jpg' },
  7: { image: 'soc-sensor-kit.jpg', featured: true },
  8: { image: 'wifi-audit-adapter.jpg' },
  9: { image: 'lab-switch.jpg' },
  10: { image: 'usb-data-blocker.jpg' },
  11: { image: 'encrypted-keypad-drive.jpg', featured: true },
  12: { image: 'faraday-pouch.jpg' },
  13: { image: 'webcam-covers.jpg' },
  14: { image: 'debug-adapter.jpg' },
  15: { image: 'field-manual.jpg' },
  16: { image: 'malware-lab-guide.jpg' },
  17: { image: 'blue-team-hoodie.jpg', sizes: SIZES, featured: true },
};

// Same codes and rates as the backend, used only for the live bag preview. The server re-checks them.
export const PROMO_CODES = {
  BLUETEAM10: { percent: 10, label: 'Blue Team 10% off' },
  STUDENT15: { percent: 15, label: 'Student 15% off' },
};

export const SHIPPING_OPTIONS = [
  { id: 'standard', label: 'Standard', eta: '3–5 days', price: 5, freeFrom: 100 },
  { id: 'express', label: 'Express', eta: '1–2 days', price: 12 },
  { id: 'pickup', label: 'Campus pickup', eta: 'Ready tomorrow', price: 0 },
];
