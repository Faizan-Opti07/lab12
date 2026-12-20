import { useEffect, useId, useRef } from 'react';

const PULL_RANGE = 380; // cursor distance (px) beyond which the black hole ignores the pointer
const PULL_MAX = 6; // largest shift toward the cursor, in SVG units (100 units = the logo's full size)

// Accretion rings: the ratio ry/rx = 0.3 matches the squash used for the orbiting particles below.
const RINGS = [
  { cls: 'bh-ring-a', rx: 46, ry: 13.8, stroke: 'disk', width: 1.7, dash: '18 6 3 6' },
  { cls: 'bh-ring-b', rx: 38, ry: 11.4, stroke: '#26e7ff', width: 1.2, dash: '10 5' },
  { cls: 'bh-ring-c', rx: 30, ry: 9, stroke: '#ff3df2', width: 1, dash: '4 4' },
];

const PARTICLES = [
  { cls: 'bh-orbit-a', r: 46, size: 2.3, fill: '#d7ff3f' },
  { cls: 'bh-orbit-b', r: 38, size: 1.9, fill: '#26e7ff' },
  { cls: 'bh-orbit-c', r: 30, size: 1.6, fill: '#ff3df2' },
];

/**
 * Animated cyber black hole used as the store logo.
 * Everything that moves is CSS (see "Black hole logo" in styles.css). React only adds the cursor pull:
 * the hole leans toward the pointer through the --px / --py custom properties.
 */
export default function BlackHoleLogo({ size = 44 }) {
  const uid = useId().replace(/:/g, ''); // gradient ids must be unique, the logo appears in the header and the footer
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    let frame = 0;
    const setPull = (x, y) => {
      el.style.setProperty('--px', x.toFixed(2));
      el.style.setProperty('--py', y.toFixed(2));
    };
    const onMove = (e) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = el.getBoundingClientRect();
        const dx = e.clientX - (box.left + box.width / 2);
        const dy = e.clientY - (box.top + box.height / 2);
        const dist = Math.hypot(dx, dy) || 1;
        // Ramps up over the first 60px, then fades out with distance.
        const pull = PULL_MAX * Math.min(1, dist / 60) * Math.max(0, 1 - dist / PULL_RANGE);
        setPull((dx / dist) * pull, (dy / dist) * pull);
      });
    };
    const reset = () => setPull(0, 0);

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', reset);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('mouseleave', reset);
    };
  }, []);

  const id = (name) => `${uid}-${name}`;

  return (
    <svg
      ref={ref}
      className="bh"
      viewBox="0 0 100 100"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={id('halo')}>
          <stop offset="0.3" stopColor="#d7ff3f" stopOpacity="0" />
          <stop offset="0.4" stopColor="#d7ff3f" stopOpacity="0.5" />
          <stop offset="0.62" stopColor="#26e7ff" stopOpacity="0.16" />
          <stop offset="1" stopColor="#26e7ff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id('disk')} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#ff3df2" />
          <stop offset="0.5" stopColor="#d7ff3f" />
          <stop offset="1" stopColor="#26e7ff" />
        </linearGradient>
        <radialGradient id={id('core')}>
          <stop offset="0.7" stopColor="#000" />
          <stop offset="1" stopColor="#07080d" />
        </radialGradient>
      </defs>

      <circle className="bh-halo" cx="50" cy="50" r="49" fill={`url(#${id('halo')})`} />

      <g className="bh-pull">
        {/* Back of the disk and the particles, hidden by the hole where they pass behind it. */}
        <g className="bh-wobble">
          <g transform="rotate(-20 50 50)">
            <ellipse cx="50" cy="50" rx="42" ry="12.6" fill="none" stroke="#d7ff3f" strokeOpacity="0.14" strokeWidth="7" />
            {RINGS.map((r) => (
              <ellipse
                key={r.cls}
                className={`bh-ring ${r.cls}`}
                cx="50"
                cy="50"
                rx={r.rx}
                ry={r.ry}
                fill="none"
                stroke={r.stroke === 'disk' ? `url(#${id('disk')})` : r.stroke}
                strokeWidth={r.width}
                strokeDasharray={r.dash}
                strokeLinecap="round"
              />
            ))}
            <g className="bh-squash">
              {PARTICLES.map((p) => (
                <g key={p.cls} className={`bh-orbit ${p.cls}`}>
                  <circle cx={50 + p.r} cy="50" r={p.size} fill={p.fill} />
                </g>
              ))}
            </g>
          </g>
        </g>

        {/* Light bent over the top and bottom of the hole. */}
        <path d="M24 50 A26 26 0 0 1 76 50" fill="none" stroke={`url(#${id('disk')})`} strokeWidth="1.3" strokeOpacity="0.85" className="bh-lens" />
        <path d="M30 56 A21 21 0 0 0 70 56" fill="none" stroke="#26e7ff" strokeWidth="0.8" strokeOpacity="0.35" />

        <g className="bh-vibe">
          <circle cx="50" cy="50" r="17.2" fill={`url(#${id('core')})`} />
          <circle className="bh-glitch bh-glitch-c" cx="50" cy="50" r="18.6" fill="none" stroke="#26e7ff" strokeWidth="1.6" />
          <circle className="bh-glitch bh-glitch-m" cx="50" cy="50" r="18.6" fill="none" stroke="#ff3df2" strokeWidth="1.6" />
          <circle className="bh-photon" cx="50" cy="50" r="18.6" fill="none" stroke="#d7ff3f" strokeWidth="1.9" />
          {/* Front of the disk passes over the hole. */}
          <g transform="rotate(-20 50 50)">
            <path
              className="bh-front"
              d="M4 50 A46 13.8 0 0 0 96 50"
              fill="none"
              stroke={`url(#${id('disk')})`}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </g>
        </g>
      </g>
    </svg>
  );
}
