import { useEffect, useMemo, useRef, useState } from 'react';
import { createDragon } from '../dragon/engine';
import { DEFAULT_CUSTOM, DEFAULT_THEME, THEMES, resolveTheme } from '../dragon/themes';

const STORAGE_KEY = 'void-dragon-v1';

function loadPrefs() {
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    // ignore corrupt storage
  }
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return {
    // People who ask their system for less motion get the dragon off until they switch it on.
    enabled: saved?.enabled ?? !reduced,
    theme: saved?.theme || DEFAULT_THEME,
    custom: saved?.custom || DEFAULT_CUSTOM,
  };
}

const swatch = (theme) =>
  theme.rainbow
    ? 'conic-gradient(#ff3df2, #d7ff3f, #26e7ff, #9a5bff, #ff3df2)'
    : `linear-gradient(90deg, ${theme.stops.join(', ')})`;

export default function Dragon() {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const uiRef = useRef(null);
  const [prefs, setPrefs] = useState(loadPrefs);
  const [open, setOpen] = useState(false);
  const theme = useMemo(() => resolveTheme(prefs.theme, prefs.custom), [prefs.theme, prefs.custom]);

  useEffect(() => {
    engineRef.current = createDragon(canvasRef.current);
    return () => engineRef.current.stop();
  }, []);

  useEffect(() => {
    engineRef.current.setTheme(theme);
  }, [theme]);

  useEffect(() => {
    if (prefs.enabled) engineRef.current.start();
    else engineRef.current.stop();
  }, [prefs.enabled]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  }, [prefs]);

  // Close the panel with Escape or a click outside it.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const onDown = (e) => !uiRef.current?.contains(e.target) && setOpen(false);
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [open]);

  const set = (patch) => setPrefs((p) => ({ ...p, ...patch }));
  const custom = resolveTheme('custom', prefs.custom);

  return (
    <>
      <canvas ref={canvasRef} className="dragon-canvas" aria-hidden="true" />

      <div className="dragon-ui" ref={uiRef} style={{ '--dragon-a': theme.stops[0], '--dragon-b': theme.stops[2] }}>
        {open && (
          <div className="dragon-panel" role="dialog" aria-label="Dragon settings">
            <div className="dragon-panel-head">
              <strong>Cursor dragon</strong>
              <label className="dragon-switch">
                <input
                  type="checkbox"
                  role="switch"
                  checked={prefs.enabled}
                  onChange={(e) => set({ enabled: e.target.checked })}
                  aria-label="Show the dragon"
                />
                <span />
              </label>
            </div>

            <span className="dragon-label">Theme</span>
            <div className="dragon-themes">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`dragon-theme ${prefs.theme === t.id ? 'is-active' : ''}`}
                  onClick={() => set({ theme: t.id, enabled: true })}
                  aria-pressed={prefs.theme === t.id}
                >
                  <i style={{ background: swatch(t) }} />
                  {t.label}
                </button>
              ))}
              <label className={`dragon-theme ${prefs.theme === 'custom' ? 'is-active' : ''}`}>
                <i style={{ background: swatch(custom) }} />
                Custom
                <input
                  type="color"
                  value={prefs.custom}
                  onChange={(e) => set({ custom: e.target.value, theme: 'custom', enabled: true })}
                  aria-label="Pick a custom dragon colour"
                />
              </label>
            </div>
            <p className="dragon-hint">It circles your cursor and follows wherever you go.</p>
          </div>
        )}

        <button
          type="button"
          className={`dragon-fab ${prefs.enabled ? 'is-on' : ''}`}
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-label="Dragon settings"
          title="Dragon settings"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 18c3-9 6 5 9-3s5-6 8-9" />
            <circle cx="20.5" cy="5.5" r="1.6" />
          </svg>
        </button>
      </div>
    </>
  );
}
