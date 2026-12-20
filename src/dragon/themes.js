// Dragon colour themes. Each theme has three body colours (head to tail), an accent used for horns,
// whiskers and fins, an eye colour and a glow colour. "plasma" cycles through every hue over time.

export const THEMES = [
  { id: 'acid', label: 'Acid Volt', stops: ['#d7ff3f', '#8dff5a', '#26e7ff'], accent: '#d7ff3f', eye: '#ff3df2', glow: '#d7ff3f' },
  { id: 'cyan', label: 'Neon Cyan', stops: ['#26e7ff', '#4f8bff', '#9a5bff'], accent: '#8ff3ff', eye: '#d7ff3f', glow: '#26e7ff' },
  { id: 'magenta', label: 'Magenta Pulse', stops: ['#ff3df2', '#ff5f9e', '#ffb03d'], accent: '#ffa6f8', eye: '#26e7ff', glow: '#ff3df2' },
  { id: 'ember', label: 'Imperial Ember', stops: ['#ff3b30', '#ff7a1f', '#ffd23f'], accent: '#ffd23f', eye: '#fff3b0', glow: '#ff5a1f' },
  { id: 'ghost', label: 'Ghost Wire', stops: ['#ffffff', '#b8c4ff', '#6f7cff'], accent: '#ffffff', eye: '#26e7ff', glow: '#9aa8ff' },
  { id: 'plasma', label: 'Plasma', rainbow: true, stops: ['#ff3df2', '#d7ff3f', '#26e7ff'], accent: '#ffffff', eye: '#ffffff', glow: '#ffffff' },
];

export const DEFAULT_THEME = 'acid';
export const DEFAULT_CUSTOM = '#ff7a1f';

export const hexToRgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

export function rgbToHsl([r, g, b]) {
  const [rn, gn, bn] = [r / 255, g / 255, b / 255];
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l * 100];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return [h * 60, s * 100, l * 100];
}

export function hslToHex(h, s, l) {
  const sn = s / 100;
  const ln = l / 100;
  const a = sn * Math.min(ln, 1 - ln);
  const f = (n) => {
    const k = (n + h / 30) % 12;
    const c = ln - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(255 * c).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

/** A theme built from one picked colour: the colour itself, then two hue-shifted neighbours. */
export function customTheme(hex) {
  const [h, s, l] = rgbToHsl(hexToRgb(hex));
  const sat = Math.max(s, 70); // keep it vivid even if a dull colour is picked
  const lit = Math.min(Math.max(l, 45), 65);
  const at = (shift, dl = 0) => hslToHex((h + shift + 360) % 360, sat, lit + dl);
  return {
    id: 'custom',
    label: 'Custom',
    stops: [hex, at(35), at(75)],
    accent: at(0, 18),
    eye: at(180, 10),
    glow: hex,
  };
}

export function resolveTheme(id, customHex) {
  if (id === 'custom') return customTheme(customHex || DEFAULT_CUSTOM);
  return THEMES.find((t) => t.id === id) || THEMES[0];
}
