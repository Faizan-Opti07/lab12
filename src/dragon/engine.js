import { hexToRgb } from './themes';

// ---- Tuning ---------------------------------------------------------------------------------
const POINTS = 44; // body points, head first
const GAP = 4.4; // px between body points (body length is about POINTS * GAP)
const HOVER_R = 78; // the head circles the cursor at about this distance and never lands on it
const ORBIT_SPEED = 1.6; // rad/s around the cursor
const MAX_SPEED = 900; // px/s while travelling to a far-away cursor
const STEER = 5.5; // how quickly velocity follows the desired velocity (higher = snappier)
const HEAD_SCALE = 1.15;
const MAX_SPARKS = 60;

const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

function buildPalette(stops) {
  const rgb = stops.map(hexToRgb);
  return Array.from({ length: POINTS }, (_, i) => {
    const pos = (i / (POINTS - 1)) * (rgb.length - 1);
    const k = Math.min(rgb.length - 2, Math.floor(pos));
    const f = pos - k;
    const c = rgb[k].map((v, j) => Math.round(v + (rgb[k + 1][j] - v) * f));
    return `rgb(${c[0]},${c[1]},${c[2]})`;
  });
}

/**
 * A small canvas dragon that flies after the pointer. It circles the cursor at HOVER_R instead of
 * reaching it, so it hovers around the pointer like it is flying on its own axis.
 */
export function createDragon(canvas) {
  const ctx = canvas.getContext('2d');
  const pts = Array.from({ length: POINTS }, () => ({ x: 0, y: 0 })); // follow-the-leader chain
  const body = Array.from({ length: POINTS }, () => ({ x: 0, y: 0, tx: 1, ty: 0, nx: 0, ny: 1 })); // drawn points
  const sparks = [];
  const head = pts[0];
  const vel = { x: 0, y: 0 };
  const cursor = { x: 0, y: 0 };

  let w = 0;
  let h = 0;
  let dpr = 1;
  let heading = 0;
  let wavePhase = 0;
  let orbit = 0;
  let theme = null;
  let palette = [];
  let raf = 0;
  let last = 0;
  let running = false;

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
  };

  // Enter from the left edge and head for the middle of the screen until the pointer shows up.
  const reset = () => {
    head.x = -40;
    head.y = h * 0.4;
    vel.x = 220;
    vel.y = 0;
    heading = 0;
    cursor.x = w / 2;
    cursor.y = h / 2;
    pts.forEach((p, i) => {
      p.x = head.x - i * GAP;
      p.y = head.y;
    });
    sparks.length = 0;
  };

  const onPointer = (e) => {
    cursor.x = e.clientX;
    cursor.y = e.clientY;
  };

  // ---- Simulation ---------------------------------------------------------------------------
  function update(dt, now) {
    const sec = now / 1000;

    // Target: a point on a slowly turning ellipse around the cursor.
    orbit += dt * ORBIT_SPEED;
    const r = HOVER_R * (1 + 0.18 * Math.sin(sec * 0.9));
    const tilt = sec * 0.3;
    const ox = Math.cos(orbit) * r;
    const oy = Math.sin(orbit) * r * 0.72;
    const tx = cursor.x + ox * Math.cos(tilt) - oy * Math.sin(tilt);
    const ty = cursor.y + ox * Math.sin(tilt) + oy * Math.cos(tilt);

    // Steer: fly straight at the target when far, ease off as it gets close.
    const dx = tx - head.x;
    const dy = ty - head.y;
    const dist = Math.hypot(dx, dy) || 1;
    const want = Math.min(MAX_SPEED, dist * 5);
    const k = 1 - Math.exp(-STEER * dt);
    vel.x += ((dx / dist) * want - vel.x) * k;
    vel.y += ((dy / dist) * want - vel.y) * k;
    head.x += vel.x * dt;
    head.y += vel.y * dt;

    const speed = Math.hypot(vel.x, vel.y);
    if (speed > 15) heading += wrapAngle(Math.atan2(vel.y, vel.x) - heading) * (1 - Math.exp(-9 * dt));

    // Each point keeps a fixed distance from the one in front of it.
    for (let i = 1; i < POINTS; i++) {
      const a = pts[i - 1];
      const b = pts[i];
      const bx = b.x - a.x;
      const by = b.y - a.y;
      const d = Math.hypot(bx, by) || 1;
      b.x = a.x + (bx / d) * GAP;
      b.y = a.y + (by / d) * GAP;
    }

    // Swimming wave along the body, bigger when it flies faster and toward the tail.
    const speedNorm = Math.min(1, speed / 500);
    wavePhase += dt * (4 + speedNorm * 6);
    const amp = 1.4 + speedNorm * 4.6;
    for (let i = 0; i < POINTS; i++) {
      const prev = pts[Math.max(0, i - 1)];
      const next = pts[Math.min(POINTS - 1, i + 1)];
      let tx2 = prev.x - next.x; // points from the tail toward the head
      let ty2 = prev.y - next.y;
      const len = Math.hypot(tx2, ty2) || 1;
      tx2 /= len;
      ty2 /= len;
      const u = i / (POINTS - 1);
      const off = Math.sin(wavePhase - i * 0.42) * amp * (0.2 + 0.8 * u);
      const q = body[i];
      q.tx = tx2;
      q.ty = ty2;
      q.nx = -ty2;
      q.ny = tx2;
      q.x = pts[i].x + q.nx * off;
      q.y = pts[i].y + q.ny * off;
    }

    // Sparks shed from the body.
    if (sparks.length < MAX_SPARKS && Math.random() < 0.3 + speedNorm * 0.5) {
      const p = body[2 + Math.floor(Math.random() * (POINTS - 2))];
      sparks.push({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 24, vy: (Math.random() - 0.5) * 24, life: 1, size: 1 + Math.random() * 1.6 });
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life -= dt * 1.3;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.life <= 0) sparks.splice(i, 1);
    }
  }

  // ---- Drawing ------------------------------------------------------------------------------
  const radius = (u) => 1 + 4.1 * Math.pow(1 - u, 0.9);

  function colorsFor(now) {
    if (!theme.rainbow) return { palette, accent: theme.accent, eye: theme.eye, glow: theme.glow };
    const hue = (now * 0.06) % 360;
    return {
      palette: Array.from({ length: POINTS }, (_, i) => `hsl(${(hue + i * 4) % 360} 100% 60%)`),
      accent: `hsl(${(hue + 190) % 360} 100% 72%)`,
      eye: '#ffffff',
      glow: `hsl(${hue} 100% 60%)`,
    };
  }

  function drawLegs(c, idx) {
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const p = body[idx];
    const r = radius(idx / (POINTS - 1));
    for (const side of [-1, 1]) {
      const swing = Math.sin(wavePhase * 1.3 + idx * 0.7 + (side > 0 ? 0 : 1.6)) * 2.6;
      const sx = p.x + p.nx * side * r * 0.7;
      const sy = p.y + p.ny * side * r * 0.7;
      const kx = sx + p.nx * side * (r + 3) - p.tx * (2 - swing);
      const ky = sy + p.ny * side * (r + 3) - p.ty * (2 - swing);
      const fx = kx + p.nx * side * 3.2 - p.tx * (4 - swing * 1.4);
      const fy = ky + p.ny * side * 3.2 - p.ty * (4 - swing * 1.4);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(kx, ky);
      ctx.lineTo(fx, fy);
      ctx.stroke();
      // three little claws
      for (const spread of [-0.7, 0, 0.7]) {
        const a = Math.atan2(fy - ky, fx - kx) + spread;
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.lineTo(fx + Math.cos(a) * 2.6, fy + Math.sin(a) * 2.6);
        ctx.stroke();
      }
    }
  }

  function drawTail(c) {
    const t = body[POINTS - 1];
    const dir = Math.atan2(-t.ty, -t.tx); // pointing away from the body
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    for (const spread of [-0.55, 0, 0.55]) {
      const flutter = Math.sin(wavePhase * 1.4 + spread * 3) * 0.35;
      const a = dir + spread + flutter;
      const len = spread === 0 ? 14 : 10;
      ctx.beginPath();
      ctx.moveTo(t.x, t.y);
      ctx.quadraticCurveTo(
        t.x + Math.cos(a + 0.4) * len * 0.6,
        t.y + Math.sin(a + 0.4) * len * 0.6,
        t.x + Math.cos(a) * len,
        t.y + Math.sin(a) * len,
      );
      ctx.stroke();
    }
  }

  function drawHead(c) {
    const p = body[0];
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(heading);
    ctx.scale(HEAD_SCALE, HEAD_SCALE);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowBlur = 0;

    for (const s of [-1, 1]) {
      const f = Math.sin(wavePhase * 0.9 + (s > 0 ? 0 : 1.5)) * 3;
      // whiskers: forward, then curling back and outward
      ctx.strokeStyle = c.accent;
      ctx.globalAlpha = 0.9;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(10, s * 1.6);
      ctx.bezierCurveTo(19, s * (4 + f * 0.3), 22, s * (11 + f), 12, s * (19 + f * 1.4));
      ctx.stroke();
      // mane strands trailing behind the horns
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.moveTo(-3, s * 3);
      ctx.quadraticCurveTo(-11, s * (5 + f * 0.4), -19, s * (4 + f));
      ctx.stroke();
      ctx.globalAlpha = 1;
      // horn with one branch
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-2, s * 3.4);
      ctx.quadraticCurveTo(-7, s * 8, -14, s * 8.5);
      ctx.stroke();
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-8, s * 6.6);
      ctx.quadraticCurveTo(-9, s * 10, -12.5, s * 12);
      ctx.stroke();
    }

    // skull
    ctx.shadowColor = c.glow;
    ctx.shadowBlur = 10 * dpr;
    ctx.fillStyle = c.palette[0];
    ctx.strokeStyle = 'rgba(8,10,6,0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(13, 0);
    ctx.bezierCurveTo(12, -3, 8, -3.2, 5, -5);
    ctx.bezierCurveTo(2, -6, -3, -5.5, -5, -3.5);
    ctx.lineTo(-5, 3.5);
    ctx.bezierCurveTo(-3, 5.5, 2, 6, 5, 5);
    ctx.bezierCurveTo(8, 3.2, 12, 3, 13, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // mouth line, nostrils
    ctx.strokeStyle = 'rgba(8,10,6,0.45)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(12.5, 0);
    ctx.lineTo(5, 0);
    ctx.stroke();
    ctx.fillStyle = 'rgba(8,10,6,0.7)';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(10.6, s * 1.3, 0.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // brows and glowing eyes
    for (const s of [-1, 1]) {
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(1.5, s * 4.7);
      ctx.lineTo(5.6, s * 2.8);
      ctx.stroke();
      ctx.shadowColor = c.eye;
      ctx.shadowBlur = 8 * dpr;
      ctx.fillStyle = c.eye;
      ctx.beginPath();
      ctx.arc(3.2, s * 3.3, 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(8,10,6,0.85)';
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(3.2, s * 3.3 - 1.1);
      ctx.lineTo(3.2, s * 3.3 + 1.1);
      ctx.stroke();
    }
    ctx.restore();
  }

  function draw(now) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const c = colorsFor(now);

    // sparks
    ctx.fillStyle = c.accent;
    for (const s of sparks) {
      ctx.globalAlpha = Math.max(0, s.life) * 0.8;
      ctx.fillRect(s.x - s.size / 2, s.y - s.size / 2, s.size, s.size);
    }
    ctx.globalAlpha = 1;

    drawTail(c);
    drawLegs(c, 9);
    drawLegs(c, 23);

    // body beads, tail first so the head end overlaps
    ctx.shadowColor = c.glow;
    ctx.shadowBlur = 9 * dpr;
    ctx.lineWidth = 0.9;
    ctx.strokeStyle = 'rgba(8,10,6,0.45)';
    for (let i = POINTS - 1; i >= 1; i--) {
      const q = body[i];
      ctx.fillStyle = c.palette[i];
      ctx.beginPath();
      ctx.arc(q.x, q.y, radius(i / (POINTS - 1)), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.shadowBlur = 0;

    // spine ridge and dorsal spikes
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    for (let i = 1; i < POINTS; i++) {
      const q = body[i];
      ctx.beginPath();
      ctx.arc(q.x, q.y, radius(i / (POINTS - 1)) * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = c.accent;
    for (let i = 3; i < POINTS - 2; i += 3) {
      const q = body[i];
      const r = radius(i / (POINTS - 1));
      ctx.beginPath();
      ctx.moveTo(q.x - q.tx * r * 1.7, q.y - q.ty * r * 1.7);
      ctx.lineTo(q.x + q.tx * r * 0.2 + q.nx * r * 0.55, q.y + q.ty * r * 0.2 + q.ny * r * 0.55);
      ctx.lineTo(q.x + q.tx * r * 0.2 - q.nx * r * 0.55, q.y + q.ty * r * 0.2 - q.ny * r * 0.55);
      ctx.closePath();
      ctx.fill();
    }

    drawHead(c);
  }

  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    update(dt, now);
    draw(now);
    raf = requestAnimationFrame(frame);
  }

  // ---- Public API ---------------------------------------------------------------------------
  return {
    setTheme(next) {
      theme = next;
      palette = next.rainbow ? [] : buildPalette(next.stops);
    },
    start() {
      if (running) return;
      running = true;
      resize();
      reset();
      window.addEventListener('resize', resize);
      window.addEventListener('pointermove', onPointer, { passive: true });
      window.addEventListener('pointerdown', onPointer, { passive: true });
      last = performance.now();
      raf = requestAnimationFrame(frame);
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('pointerdown', onPointer);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    },
  };
}
