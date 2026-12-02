// art.js — every print of "E se a Terra mudasse de Sol?" (PERA, OI?).
// Cards are layered paper collages (P.layer: lip + short warm shadow) with an antique astronomical-engraving finish
// (fine ink hatching, stipple, concentric rings) printed over them. Shape units are Y-up, the card's fold at y = 0.
import * as P2 from 'papercraft/lib/paperkit-2d.js';

export const INK = '#2b1d16';          // dark ink, never black
export const CREAM = '#f3e7cc';        // cream, never white

// ------------------------------------------------------------------------------------------------ outlines
export function circle(r, { cx = 0, cy = 0, n = 96, wob = 0, rnd = null } = {}) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, k = 1 + (rnd ? (rnd() - 0.5) * wob : 0);
    pts.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k]);
  }
  return pts;
}
/** A disc standing on a paper stalk (fold at y = 0). */
export function discOnStalk(r, h, { w = 0.5, n = 96 } = {}) {
  const cy = h + r, half = w / 2, dt = Math.asin(Math.min(0.95, half / r));
  const pts = [];
  const t0 = -Math.PI / 2 + dt, t1 = Math.PI * 1.5 - dt;
  for (let i = 0; i <= n; i++) { const t = t0 + ((t1 - t0) * i) / n; pts.push([Math.cos(t) * r, cy + Math.sin(t) * r]); }
  pts.push([-half, cy - r * 0.9], [-half * 1.5, 0], [half * 1.5, 0], [half, cy - r * 0.9]);
  return pts;
}
/** Sun outline: chunky rounded rays round a disc, on a stalk (rays = count). */
export function sunOnStalk(r, h, { rays = 14, depth = 0.22, w = 0.6, n = 220, phase = 0 } = {}) {
  const cy = h + r;
  const R = (t) => r * (1 - depth + depth * Math.pow(Math.abs(Math.cos((rays * t + phase) / 2)), 3));
  const half = w / 2, pts = [];
  const t0 = -Math.PI / 2 + 0.06, t1 = Math.PI * 1.5 - 0.06;
  for (let i = 0; i <= n; i++) { const t = t0 + ((t1 - t0) * i) / n; pts.push([Math.cos(t) * R(t), cy + Math.sin(t) * R(t)]); }
  pts.push([-half, cy - r * 0.7], [-half * 1.6, 0], [half * 1.6, 0], [half, cy - r * 0.7]);
  return pts;
}
export function sunDisc(r, { rays = 14, depth = 0.2, n = 240, phase = 0 } = {}) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, k = 1 - depth + depth * Math.pow(Math.abs(Math.cos((rays * t + phase) / 2)), 3);
    pts.push([Math.cos(t) * r * k, Math.sin(t) * r * k]);
  }
  return pts;
}
export function star5(r, { inner = 0.5, cx = 0, cy = 0, rot = Math.PI / 2, round = 0.0 } = {}) {
  const pts = [];
  for (let i = 0; i < 10; i++) { const a = rot + (i * Math.PI) / 5, rr = i % 2 ? r * inner : r; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
  return pts;
}
/** Chunky crystal shard standing on its base. */
export function shard(r, { w = 1.4, h = 3, lean = 0 } = {}) {
  const tip = [lean + (r() - 0.5) * w * 0.3, h];
  return [[-w / 2, 0], [w / 2, 0], [w * (0.42 + r() * 0.1), h * (0.55 + r() * 0.1)], tip, [-w * (0.45 + r() * 0.1), h * (0.6 + r() * 0.12)]];
}
/** Lava / ember flame tongue, chunky. */
export function flame(r, { w = 1.6, h = 2.6, n = 70 } = {}) {
  const pts = [], lobes = 2 + Math.floor(r() * 2), ph = r() * 6;
  for (let i = 0; i <= n; i++) {
    const u = i / n, a = Math.PI * u;
    const x = Math.cos(a) * w / 2;
    let y = Math.sin(a) * h * 0.45 + Math.max(0, Math.sin(a)) * h * 0.55 * Math.pow(Math.sin(a), 6);
    y *= 1 + 0.12 * Math.sin(u * Math.PI * lobes * 2 + ph);
    pts.push([x, Math.max(0, y)]);
  }
  pts[0][1] = 0; pts[n][1] = 0;
  return pts.reverse();
}
export function rectPts(w, h) { return [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]]; }
/** Torn-top rectangle (a backdrop page). */
export function tornRect(r, w, h, { amp = 0.35, n = 140 } = {}) {
  const pts = [[-w / 2, 0], [w / 2, 0]];
  for (let i = 0; i <= n; i++) { const u = 1 - i / n; pts.push([-w / 2 + w * u, h + (r() - 0.5) * amp + Math.sin(u * 23) * amp * 0.4]); }
  return pts;
}
/** Torn sheet lying flat (a floor sheet): outline in its own XY, centred. */
export function tornSheet(r, w, h, { amp = 0.4, n = 60 } = {}) {
  const pts = [];
  const edge = (x0, y0, x1, y1) => { for (let i = 0; i < n; i++) { const u = i / n; const nx = -(y1 - y0), ny = x1 - x0, L = Math.hypot(nx, ny); const k = (r() - 0.5) * amp + Math.sin(u * 17 + x0) * amp * 0.3; pts.push([x0 + (x1 - x0) * u + nx / L * k, y0 + (y1 - y0) * u + ny / L * k]); } };
  edge(-w / 2, -h / 2, w / 2, -h / 2); edge(w / 2, -h / 2, w / 2, h / 2); edge(w / 2, h / 2, -w / 2, h / 2); edge(-w / 2, h / 2, -w / 2, -h / 2);
  return pts;
}

// ------------------------------------------------------------------------------------------------ engraving
const pathOf = (pts) => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); return p; };
export const circlePath = (cx, cy, r) => { const p = new Path2D(); p.arc(cx, cy, r, 0, Math.PI * 2); return p; };

/** Parallel ink lines clipped to `clip` (a Path2D), angle in radians, gap / width in print px. */
export function hatch(P, clip, { angle = 0.6, gap = 4.5, width = 1.2, color = INK, alpha = 0.55, region = P.box, wobble = 0.25 } = {}) {
  P.draw((g) => {
    g.clip(clip);
    g.strokeStyle = color; g.globalAlpha = alpha; g.lineWidth = width * P.px; g.lineCap = 'round';
    const { x0, y0, x1, y1 } = region, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, L = Math.hypot(x1 - x0, y1 - y0) / 2 + 1;
    const c = Math.cos(angle), s = Math.sin(angle), step = gap * P.px;
    g.beginPath();
    for (let d = -L; d <= L; d += step) {
      const ox = cx - s * d, oy = cy + c * d, j = (P.r() - 0.5) * step * wobble;
      g.moveTo(ox - c * L, oy - s * L + j); g.lineTo(ox + c * L, oy + s * L + j);
    }
    g.stroke();
  });
}
/** Concentric engraved rings (sun granulation, crater walls). */
export function rings(P, cx, cy, r0, r1, { n = 8, width = 1.1, color = INK, alpha = 0.4 } = {}) {
  P.draw((g) => {
    g.strokeStyle = color; g.globalAlpha = alpha; g.lineWidth = width * P.px;
    for (let i = 0; i < n; i++) { const rr = r0 + (r1 - r0) * (i / Math.max(1, n - 1)); g.beginPath(); g.arc(cx, cy, rr, 0, Math.PI * 2); g.stroke(); }
  });
}
export function stipple(P, clip, { count = 300, size = 1.4, color = INK, alpha = 0.5 } = {}) {
  P.draw((g) => {
    g.clip(clip); g.fillStyle = color; g.globalAlpha = alpha;
    const { x0, y0, w, h } = P.box;
    for (let i = 0; i < count; i++) { const x = x0 + P.r() * w, y = y0 + P.r() * h; g.beginPath(); g.arc(x, y, size * P.px * (0.6 + P.r() * 0.8), 0, Math.PI * 2); g.fill(); }
  });
}
/** Four-point engraved star (the plates' stars). */
export function sparkle(g, x, y, s) {
  g.beginPath();
  g.moveTo(x, y + s); g.quadraticCurveTo(x + s * 0.12, y + s * 0.12, x + s, y); g.quadraticCurveTo(x + s * 0.12, y - s * 0.12, x, y - s);
  g.quadraticCurveTo(x - s * 0.12, y - s * 0.12, x - s, y); g.quadraticCurveTo(x - s * 0.12, y + s * 0.12, x, y + s); g.fill();
}

// ------------------------------------------------------------------------------------------------ prints
/** An engraved planet: base disc, bands, a hatched terminator crescent, a pale cap, craters. */
export function paintPlanet(R, { base, dark, light, bands = [], craters = 0, cy = 0, hatchAngle = 0.75, spots = [], ink = INK, felt = 0.7 } = {}) {
  return (P) => {
    const disc = circlePath(0, cy, R);
    P.fill(base);
    P.layer(disc, base, { shadow: 0, lip: 0.6 });
    // bands: torn strips of paper laid across the disc
    for (const b of bands) {
      P.layer((g) => { g.save(); g.clip(disc); g.beginPath(); const y = cy + b.y * R, hh = b.h * R; g.moveTo(-R - 1, y - hh); for (let i = 0; i <= 24; i++) { const x = -R + (2 * R * i) / 24; g.lineTo(x, y - hh + Math.sin(i * 1.3 + b.y * 9) * hh * 0.25); } for (let i = 24; i >= 0; i--) { const x = -R + (2 * R * i) / 24; g.lineTo(x, y + hh + Math.sin(i * 1.7 + b.y * 5) * hh * 0.25); } g.closePath(); g.fill(); g.restore(); }, b.c, { depth: 0.8 });
    }
    for (const s of spots) P.layer(circlePath(s.x * R, cy + s.y * R, s.r * R), s.c, { depth: 0.8 });
    for (let i = 0; i < craters; i++) {
      const a = P.r() * 6.28, d = Math.sqrt(P.r()) * R * 0.7, rr = R * (0.08 + P.r() * 0.12);
      const x = Math.cos(a) * d, y = cy + Math.sin(a) * d;
      P.layer(circlePath(x, y, rr), dark, { depth: 0.6 });
      P.layer(circlePath(x + rr * 0.15, y - rr * 0.15, rr * 0.7), light, { depth: 0.5, shadow: 0.5 });
    }
    // terminator: a darker crescent on the lower right, engraved with hatching
    const cres = new Path2D(); cres.arc(0, cy, R, 0, Math.PI * 2); cres.arc(-R * 0.32, cy + R * 0.28, R * 1.02, 0, Math.PI * 2, true);
    P.layer((g) => { g.save(); g.clip(disc); g.fill(cres, 'evenodd'); g.restore(); }, dark, { depth: 0.6, shadow: 0.3, alpha: 0.75 });
    const cl = new Path2D(); cl.addPath(cres);
    P.draw((g) => { g.clip(disc); });
    hatch(P, cres, { angle: hatchAngle, gap: 4, width: 1.25, color: ink, alpha: 0.5 });
    hatch(P, cres, { angle: hatchAngle + 1.2, gap: 6, width: 1.0, color: ink, alpha: 0.28 });
    // pale cap upper left
    P.layer(circlePath(-R * 0.38, cy + R * 0.4, R * 0.22), light, { shadow: 0.4, depth: 0.5, alpha: 0.85 });
    rings(P, 0, cy, R * 0.985, R * 0.985, { n: 1, width: 1.6, alpha: 0.55, color: ink });
    P.felt(felt);
  };
}

/** An engraved sun: rays (the card's outline), a ring band, the disc, granulation rings and radial strokes. */
export function paintSun(r, cy, { rays, disc, core, ring, ink = INK, hot = null, felt = 0.6 } = {}) {
  return (P) => {
    P.fill(rays);
    // ray tips a step lighter (laid strips)
    P.layer(circlePath(0, cy, r * 0.84), ring, { depth: 1.2 });
    P.layer(circlePath(0, cy, r * 0.7), disc, { depth: 1.2 });
    P.layer(circlePath(-r * 0.08, cy + r * 0.08, r * 0.48), core, { depth: 1, shadow: 0.6 });
    if (hot) P.layer(circlePath(-r * 0.16, cy + r * 0.18, r * 0.22), hot, { depth: 0.8, shadow: 0.4 });
    rings(P, 0, cy, r * 0.74, r * 0.82, { n: 3, width: 1.2, alpha: 0.35, color: ink });
    // radial engraving strokes over the rays
    P.draw((g) => {
      g.strokeStyle = ink; g.globalAlpha = 0.35; g.lineWidth = 1.2 * P.px;
      for (let i = 0; i < 64; i++) { const a = (i / 64) * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.86, cy + Math.sin(a) * r * 0.86); g.lineTo(Math.cos(a) * r * 1.05, cy + Math.sin(a) * r * 1.05); g.stroke(); }
    });
    const lower = new Path2D(); lower.arc(0, cy, r * 0.7, 0, Math.PI * 2); lower.arc(-r * 0.22, cy + r * 0.2, r * 0.7, 0, Math.PI * 2, true);
    hatch(P, lower, { angle: 0.7, gap: 4.2, width: 1.2, color: ink, alpha: 0.38 });
    stipple(P, circlePath(0, cy, r * 0.68), { count: 260, size: 1.3, color: ink, alpha: 0.28 });
    P.felt(felt);
  };
}

/** The Earth: ocean, layered continents, cloud strips, engraved terminator; mode 'locked' = ember day / ice night. */
export function paintEarth(R, mode = 'home') {
  return (P) => {
    const disc = circlePath(0, 0, R);
    const conts = [
      [[-0.55, 0.45], [-0.2, 0.62], [-0.05, 0.38], [-0.28, 0.1], [-0.18, -0.15], [-0.42, -0.35], [-0.62, 0.0]],
      [[0.12, 0.55], [0.5, 0.6], [0.66, 0.3], [0.45, 0.05], [0.55, -0.25], [0.3, -0.55], [0.12, -0.2], [0.2, 0.2]],
      [[-0.1, -0.62], [0.18, -0.72], [0.1, -0.86], [-0.2, -0.8]],
    ].map((c) => c.map(([x, y]) => [x * R, y * R]));
    const smooth = (pts) => { const p = new Path2D(); const n = pts.length; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (!i) p.moveTo(m[0], m[1]); else p.quadraticCurveTo(a[0], a[1], m[0], m[1]); } const a = pts[0], b = pts[1]; p.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); p.closePath(); return p; };
    if (mode === 'locked') {
      P.fill('#7c2a18');
      // day side (left, facing the red dwarf): scorched ember; night side: ice
      P.layer((g) => { g.beginPath(); g.rect(-R - 1, -R - 1, R + 1 - R * 0.05, 2 * R + 2); g.fill(); }, '#b8431f', { depth: 1 });
      P.layer((g) => { g.beginPath(); g.rect(R * 0.1, -R - 1, R + 1, 2 * R + 2); g.fill(); }, '#cfe0ea', { depth: 1 });
      P.layer((g) => { g.beginPath(); g.rect(-R * 0.14, -R - 1, R * 0.3, 2 * R + 2); g.fill(); }, '#6f8a4a', { depth: 0.8 });   // the thin twilight ring
      P.layer((g) => { for (const c of conts) { g.save(); g.beginPath(); g.rect(-R - 1, -R - 1, R, 2 * R + 2); g.clip(); g.fill(smooth(c)); g.restore(); } }, '#e07a2c', { depth: 0.9 });
      P.layer((g) => { for (const c of conts) { g.save(); g.beginPath(); g.rect(R * 0.15, -R - 1, R, 2 * R + 2); g.clip(); g.fill(smooth(c)); g.restore(); } }, '#f4f1e6', { depth: 0.9 });
      P.layer((g) => { for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(-R * (0.25 + P.r() * 0.6), (P.r() - 0.5) * R * 1.4, R * (0.04 + P.r() * 0.05), 0, 7); g.fill(); } }, '#ffc04a', { depth: 0.5 });
      const night = new Path2D(); night.rect(R * 0.05, -R, R, 2 * R);
      hatch(P, night, { angle: 1.1, gap: 4, width: 1.2, color: '#26384f', alpha: 0.45 });
      const day = new Path2D(); day.rect(-R, -R, R * 0.9, 2 * R);
      stipple(P, day, { count: 200, size: 1.5, color: '#3a1208', alpha: 0.35 });
    } else {
      P.fill('#2f6f8f');
      P.layer(disc, '#3f86a6', { shadow: 0, lip: 0.5 });
      P.layer((g) => { g.beginPath(); g.arc(R * 0.1, -R * 0.1, R * 0.8, 0, 7); g.fill(); }, '#2e7090', { depth: 0.6, alpha: 0.6 });
      P.layer((g) => { for (const c of conts) g.fill(smooth(c)); }, '#6f9a52', { depth: 1.1 });
      P.layer((g) => { g.beginPath(); g.arc(-R * 0.35, R * 0.38, R * 0.13, 0, 7); g.arc(R * 0.42, R * 0.38, R * 0.12, 0, 7); g.fill(); g.beginPath(); g.arc(R * 0.38, -R * 0.15, R * 0.12, 0, 7); g.fill(); }, '#c9a25a', { depth: 0.7 });
      P.layer((g) => { g.beginPath(); g.ellipse(0, R * 0.9, R * 0.5, R * 0.16, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(0, -R * 0.93, R * 0.45, R * 0.12, 0, 0, 7); g.fill(); }, '#f1ead8', { depth: 0.8 });
      // cloud strips
      P.layer((g) => { const strips = [[-0.7, 0.18, 0.9], [-0.2, -0.38, 0.8], [0.0, 0.72, 0.5], [-0.45, -0.62, 0.55]]; for (const [x, y, w] of strips) { g.beginPath(); g.ellipse(x * R + w * R / 2, y * R, w * R / 2, R * 0.06, 0.12, 0, 7); g.fill(); } }, '#f6efe0', { depth: 0.7, alpha: 0.95 });
    }
    const cres = new Path2D(); cres.arc(0, 0, R, 0, Math.PI * 2); cres.arc(-R * 0.3, R * 0.26, R * 1.04, 0, Math.PI * 2, true);
    P.layer((g) => { g.save(); g.clip(disc); g.fill(cres, 'evenodd'); g.restore(); }, mode === 'locked' ? '#3a1a22' : '#1f3b52', { depth: 0.6, shadow: 0.2, alpha: 0.45 });
    hatch(P, cres, { angle: 0.8, gap: 4, width: 1.2, alpha: 0.42 });
    rings(P, 0, 0, R * 0.99, R * 0.99, { n: 1, width: 1.6, alpha: 0.5 });
    P.felt(0.7);
  };
}

/** Rock / mound: mottled layers, engraved hatch on the shadow side, a few specks. */
export function paintRock({ base, dark, light, accent }) {
  return (P) => {
    const { box } = P; P.fill(base);
    P.layer((g) => { g.beginPath(); g.ellipse(box.x0 + box.w * 0.65, box.y0 + box.h * 0.35, box.w * 0.45, box.h * 0.5, 0, 0, 7); g.fill(); }, dark, { depth: 0.8, alpha: 0.85 });
    P.layer((g) => { g.beginPath(); g.ellipse(box.x0 + box.w * 0.33, box.y0 + box.h * 0.62, box.w * 0.22, box.h * 0.22, 0, 0, 7); g.fill(); }, light, { depth: 0.7 });
    if (accent) P.layer((g) => { for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(box.x0 + box.w * (0.15 + P.r() * 0.7), box.y0 + box.h * (0.12 + P.r() * 0.5), box.w * (0.03 + P.r() * 0.03), 0, 7); g.fill(); } }, accent, { depth: 0.5 });
    const sh = new Path2D(); sh.rect(box.x0 + box.w * 0.5, box.y0, box.w * 0.5, box.h);
    hatch(P, sh, { angle: 0.9, gap: 4.5, width: 1.1, alpha: 0.4 });
    P.felt(0.8);
  };
}
/** Crystal shard: two facets, an edge highlight strip, engraved lines along the facet. */
export function paintShard({ a, b, edge, ink = INK, glow = false }) {
  return (P) => {
    const { box, pts } = P; P.fill(a);
    const tip = pts[3];
    P.layer((g) => { g.beginPath(); g.moveTo(box.x0 + box.w * 0.5, 0); g.lineTo(box.x1 + 1, 0); g.lineTo(box.x1 + 1, box.y1 + 1); g.lineTo(tip[0], tip[1]); g.closePath(); g.fill(); }, b, { depth: 0.8 });
    P.layer((g) => { g.beginPath(); g.moveTo(box.x0 + box.w * 0.45, 0); g.lineTo(box.x0 + box.w * 0.55, 0); g.lineTo(tip[0] + 0.05, tip[1]); g.lineTo(tip[0] - 0.05, tip[1]); g.closePath(); g.fill(); }, edge, { depth: 0.5, shadow: 0.3 });
    const right = new Path2D(); right.moveTo(box.x0 + box.w * 0.5, 0); right.lineTo(box.x1 + 1, 0); right.lineTo(box.x1 + 1, box.y1 + 1); right.lineTo(tip[0], tip[1]); right.closePath();
    hatch(P, right, { angle: 1.25, gap: 4.2, width: 1.1, color: ink, alpha: 0.42 });
    if (glow) P.glow((g) => { g.globalAlpha = 0.5; g.beginPath(); g.moveTo(box.x0 + box.w * 0.45, 0); g.lineTo(box.x0 + box.w * 0.55, 0); g.lineTo(tip[0], tip[1]); g.closePath(); g.fill(); });
    P.felt(0.6);
  };
}
export function paintFlame({ outer, mid, inner, ink = INK }) {
  return (P) => {
    const { box } = P; P.fill(outer);
    const lobe = (k) => (g) => { g.beginPath(); g.ellipse((box.x0 + box.x1) / 2, box.y0 + box.h * 0.3 * k, box.w * 0.36 * k, box.h * 0.55 * k, 0, 0, 7); g.fill(); };
    P.layer(lobe(0.85), mid, { depth: 0.9 });
    P.layer(lobe(0.5), inner, { depth: 0.8 });
    P.glow((g) => { g.globalAlpha = 0.55; lobe(0.6)(g); });
    stipple(P, circlePath((box.x0 + box.x1) / 2, box.y1 * 0.6, box.w), { count: 70, size: 1.2, color: ink, alpha: 0.3 });
    P.felt(0.6);
  };
}
/** Dune / hill: stacked bands with ripple marks and an engraved shadow flank. */
export function paintHill({ c0, c1, c2, mark, ink = INK, grass = false }) {
  return (P) => {
    const { box } = P; P.fill(c0);
    P.layer((g) => { g.beginPath(); g.moveTo(box.x0 - 1, box.y0 - 1); for (let i = 0; i <= 30; i++) { const x = box.x0 + box.w * i / 30; g.lineTo(x, box.y0 + box.h * (0.55 + 0.12 * Math.sin(i * 0.6 + box.w))); } g.lineTo(box.x1 + 1, box.y0 - 1); g.closePath(); g.fill(); }, c1, { depth: 1 });
    P.layer((g) => { g.beginPath(); g.moveTo(box.x0 - 1, box.y0 - 1); for (let i = 0; i <= 30; i++) { const x = box.x0 + box.w * i / 30; g.lineTo(x, box.y0 + box.h * (0.25 + 0.08 * Math.sin(i * 0.9 + 2))); } g.lineTo(box.x1 + 1, box.y0 - 1); g.closePath(); g.fill(); }, c2, { depth: 1 });
    if (grass) P.layer((g) => { for (let i = 0; i < 26; i++) P2.fillLeaf(g, box.x0 + box.w * P.r(), box.y0 + box.h * (0.1 + P.r() * 0.5), box.h * 0.16, Math.PI / 2 + (P.r() - 0.5) * 0.6, 0.25); }, mark, { depth: 0.6 });
    else P.marks('wave', { color: mark, alpha: 0.6, size: 0.1, width: 1.6 });
    const sh = new Path2D(); sh.rect(box.x0 + box.w * 0.55, box.y0, box.w * 0.45, box.h);
    hatch(P, sh, { angle: 1.0, gap: 5, width: 1.1, color: ink, alpha: 0.3 });
    P.felt(0.8);
  };
}
/** A fan of fat leaves (alien fern, shrub); colours swap for the black-leaf variant. */
export function paintPlant({ leaf, leaf2, vein, stem, ink = INK, n = 9 }) {
  return (P) => {
    const { box } = P; P.fill(leaf);
    const cx = (box.x0 + box.x1) / 2;
    P.layer((g) => { for (let i = 0; i < n; i++) { const a = Math.PI * (0.12 + 0.76 * i / (n - 1)); P2.fillLeaf(g, cx, 0.1, box.h * (0.7 + P.r() * 0.25), a, 0.3); } }, leaf2, { depth: 1 });
    P.layer((g) => { for (let i = 0; i < n - 2; i++) { const a = Math.PI * (0.18 + 0.64 * i / (n - 3)); P2.fillLeaf(g, cx, 0.1, box.h * (0.5 + P.r() * 0.2), a, 0.26); } }, leaf, { depth: 0.9 });
    P.draw((g) => { g.strokeStyle = vein; g.globalAlpha = 0.7; g.lineWidth = 1.5 * P.px; for (let i = 0; i < n; i++) { const a = Math.PI * (0.12 + 0.76 * i / (n - 1)), L = box.h * 0.75; g.beginPath(); g.moveTo(cx, 0.1); g.lineTo(cx + Math.cos(a) * L, 0.1 + Math.sin(a) * L); g.stroke(); } });
    P.layer((g) => { g.beginPath(); g.ellipse(cx, 0.15, box.w * 0.12, box.h * 0.1, 0, 0, 7); g.fill(); }, stem, { depth: 0.7 });
    hatch(P, circlePath(cx + box.w * 0.2, box.h * 0.3, box.w * 0.35), { angle: 0.9, gap: 5, width: 1.1, color: ink, alpha: 0.3 });
    P.felt(0.7);
  };
}
/** Tree crown on a trunk (a slotted cross). */
export function paintTree({ crown, crown2, leaf, trunk, fruit }) {
  return (P) => {
    const { box } = P; P.fill(crown);
    const cx = (box.x0 + box.x1) / 2, top = box.y1;
    P.layer((g) => { P2.fillLimb(g, cx, 0, cx + 0.05, top * 0.3, cx, top * 0.5, box.w * 0.14, box.w * 0.07); }, trunk, { depth: 1 });
    P.layer((g) => { g.beginPath(); g.ellipse(cx, top * 0.66, box.w * 0.42, top * 0.3, 0, 0, 7); g.fill(); }, crown2, { depth: 1.1 });
    P.layer((g) => { for (let i = 0; i < 18; i++) { const a = P.r() * 6.28, d = Math.sqrt(P.r()); P2.fillLeaf(g, cx + Math.cos(a) * d * box.w * 0.32, top * 0.66 + Math.sin(a) * d * top * 0.22, top * 0.1, P.r() * 6.28, 0.32); } }, leaf, { depth: 0.7 });
    if (fruit) P.layer((g) => { for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(cx + (P.r() - 0.5) * box.w * 0.6, top * (0.5 + P.r() * 0.35), box.w * 0.04, 0, 7); g.fill(); } }, fruit, { depth: 0.5 });
    hatch(P, circlePath(cx + box.w * 0.18, top * 0.58, box.w * 0.3), { angle: 0.9, gap: 4.5, width: 1.1, alpha: 0.35 });
    P.felt(0.8);
  };
}
/** Cut cloud with an engraved underside. */
export function paintCloud({ c0, c1, ink = INK }) {
  return (P) => {
    const { box } = P; P.fill(c0);
    P.layer((g) => { g.beginPath(); g.ellipse((box.x0 + box.x1) / 2, box.y0 + box.h * 0.62, box.w * 0.36, box.h * 0.3, 0, 0, 7); g.fill(); }, c1, { depth: 0.8 });
    const under = new Path2D(); under.rect(box.x0, box.y0, box.w, box.h * 0.38);
    hatch(P, under, { angle: 0.05, gap: 4, width: 1.1, color: ink, alpha: 0.35 });
    P.felt(0.6);
  };
}
/** The backdrop sky page: torn colour strips (collage), engraved stars, a celestial chart and constellation lines. */
export function paintSky({ bands, star, line, ink = INK, chart = true, seed = 1 }) {
  return (P) => {
    const { box } = P; const r = P2.rng(seed);
    P.fill(bands[0]);
    for (let i = 1; i < bands.length; i++) {
      const y0 = box.y0 + box.h * (1 - i / bands.length);
      P.layer((g) => { g.beginPath(); g.moveTo(box.x0 - 1, box.y0 - 1); for (let k = 0; k <= 40; k++) g.lineTo(box.x0 + box.w * k / 40, y0 + Math.sin(k * 0.7 + i) * 0.35 + (r() - 0.5) * 0.25); g.lineTo(box.x1 + 1, box.y0 - 1); g.closePath(); g.fill(); }, bands[i], { depth: 2, shadow: 0.7 });
    }
    if (chart) P.draw((g) => {
      g.strokeStyle = line; g.globalAlpha = 0.45; g.lineWidth = 1.3 * P.px;
      const cx = box.x0 + box.w * 0.5, cy = box.y0 - box.h * 0.2;
      for (let k = 1; k < 9; k++) { g.beginPath(); g.arc(cx, cy, box.h * 0.18 * k, 0, Math.PI); g.stroke(); }
      for (let k = 0; k < 13; k++) { const a = Math.PI * k / 12; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * box.w, cy + Math.sin(a) * box.w); g.stroke(); }
    });
    P.draw((g) => {
      g.fillStyle = star; g.strokeStyle = star;
      const pts = [];
      for (let i = 0; i < 260; i++) {
        const x = box.x0 + r() * box.w, y = box.y0 + box.h * (0.15 + r() * 0.85), s = 0.05 + Math.pow(r(), 4) * 0.42;
        if (s > 0.2) { sparkle(g, x, y, s); pts.push([x, y]); } else { g.globalAlpha = 0.8; g.beginPath(); g.arc(x, y, s * 0.6, 0, 7); g.fill(); g.globalAlpha = 1; }
      }
      g.globalAlpha = 0.55; g.lineWidth = 1.3 * P.px; g.setLineDash([6 * P.px, 5 * P.px]);
      for (let i = 0; i + 1 < pts.length; i += 1) { const a = pts[i], b = pts[i + 1]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 6) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } }
      g.setLineDash([]);
      for (const [x, y] of pts) { g.beginPath(); g.arc(x, y, 0.32, 0, 7); g.stroke(); }
    });
    hatch(P, (() => { const p = new Path2D(); p.rect(box.x0, box.y0, box.w, box.h * 0.35); return p; })(), { angle: 0.02, gap: 5, width: 1.1, color: ink, alpha: 0.18 });
    P.felt(0.9);
  };
}
/** Floor sheet (lies flat): torn paper with the system's ground. kind: ember-ice | sand | salmon | frost | meadow | orbits */
export function paintFloor(kind, seed = 1) {
  return (P) => {
    const { box } = P; const r = P2.rng(seed);
    const blobs = (n, c, k, alpha = 1) => P.layer((g) => { for (let i = 0; i < n; i++) { g.beginPath(); g.ellipse(box.x0 + box.w * r(), box.y0 + box.h * r(), box.w * k * (0.5 + r()), box.h * k * (0.4 + r() * 0.6), r() * 3, 0, 7); g.fill(); } }, c, { depth: 1.2, alpha });
    if (kind === 'ember-ice') {
      P.fill('#e9dcc3');
      P.layer((g) => { g.beginPath(); g.moveTo(box.x0 - 1, box.y0 - 1); for (let i = 0; i <= 30; i++) g.lineTo(-0.8 + Math.sin(i * 1.9) * 0.6 + (r() - 0.5) * 0.4, box.y0 + box.h * i / 30); g.lineTo(box.x0 - 1, box.y1 + 1); g.closePath(); g.fill(); }, '#9c3a1e', { depth: 1.5 });
      P.layer((g) => { g.beginPath(); g.moveTo(box.x1 + 1, box.y0 - 1); for (let i = 0; i <= 30; i++) g.lineTo(0.8 + Math.sin(i * 2.3) * 0.6 + (r() - 0.5) * 0.4, box.y0 + box.h * i / 30); g.lineTo(box.x1 + 1, box.y1 + 1); g.closePath(); g.fill(); }, '#c9dbe4', { depth: 1.5 });
      P.layer((g) => { for (let i = 0; i < 22; i++) { const x = box.x0 + box.w * 0.45 * r(), y = box.y0 + box.h * r(); g.beginPath(); g.ellipse(x, y, 0.5 + r(), 0.2 + r() * 0.3, r() * 3, 0, 7); g.fill(); } }, '#e0662a', { depth: 1 });
      P.glow((g) => { g.globalAlpha = 0.6; g.lineWidth = 0.18; g.strokeStyle = '#fff'; for (let i = 0; i < 14; i++) { const x = box.x0 + box.w * 0.42 * r(), y = box.y0 + box.h * r(); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) g.lineTo(x + (r() - 0.5) * 3, y + (r() - 0.5) * 2); g.stroke(); } });
      P.layer((g) => { for (let i = 0; i < 26; i++) { const x = box.x1 - box.w * 0.45 * r(), y = box.y0 + box.h * r(); g.beginPath(); g.ellipse(x, y, 0.5 + r(), 0.2 + r() * 0.3, r() * 3, 0, 7); g.fill(); } }, '#f2f4ee', { depth: 1 });
      const ice = new Path2D(); ice.rect(0.6, box.y0, box.x1, box.h); hatch(P, ice, { angle: 0.4, gap: 6, width: 1.2, color: '#3b5670', alpha: 0.3 });
    } else if (kind === 'sand') {
      P.fill('#e6c48a'); blobs(10, '#d9a865', 0.12); blobs(8, '#f0d7a2', 0.08); P.marks('wave', { color: '#a8743c', alpha: 0.45, size: 0.035, width: 1.4 });
    } else if (kind === 'salmon') {
      P.fill('#e3a58f'); blobs(10, '#b97b8e', 0.1); blobs(8, '#f0c2a8', 0.07); blobs(6, '#7c5277', 0.05, 0.8); P.marks('dot', { color: '#5a3350', alpha: 0.4, size: 0.02 });
    } else if (kind === 'frost') {
      P.fill('#d9e6ef'); blobs(10, '#b3c9dc', 0.12); blobs(10, '#eef4f6', 0.08);
      P.draw((g) => { g.strokeStyle = '#5a7896'; g.globalAlpha = 0.45; g.lineWidth = 1.4 * P.px; for (let i = 0; i < 30; i++) { const x = box.x0 + box.w * r(), y = box.y0 + box.h * r(), s = 0.4 + r() * 0.8; for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; g.beginPath(); g.moveTo(x - Math.cos(a) * s, y - Math.sin(a) * s); g.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); g.stroke(); } } });
    } else if (kind === 'meadow') {
      P.fill('#b9c27a'); blobs(10, '#8fa65a', 0.12); blobs(8, '#d3cf8c', 0.08);
      P.layer((g) => { for (let i = 0; i < 60; i++) { const x = box.x0 + box.w * r(), y = box.y0 + box.h * r(); g.beginPath(); g.arc(x, y, 0.12 + r() * 0.1, 0, 7); g.fill(); } }, '#e9c84a', { depth: 0.6 });
      P.layer((g) => { for (let i = 0; i < 40; i++) { const x = box.x0 + box.w * r(), y = box.y0 + box.h * r(); g.beginPath(); g.arc(x, y, 0.1 + r() * 0.08, 0, 7); g.fill(); } }, '#d86b54', { depth: 0.6 });
    } else { // orbits: the plate of our solar system printed on the floor
      P.fill('#ead9b6'); blobs(6, '#dcc79c', 0.12, 0.7);
      P.draw((g) => { g.strokeStyle = INK; g.globalAlpha = 0.5; g.lineWidth = 1.6 * P.px; for (let k = 1; k < 8; k++) { g.beginPath(); g.ellipse(-box.w * 0.18, box.h * 0.1, k * 2.6, k * 1.1, 0, 0, 7); g.stroke(); } g.setLineDash([5 * P.px, 6 * P.px]); for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.beginPath(); g.moveTo(-box.w * 0.18, box.h * 0.1); g.lineTo(-box.w * 0.18 + Math.cos(a) * 24, box.h * 0.1 + Math.sin(a) * 10); g.stroke(); } g.setLineDash([]); });
      P.layer((g) => { for (let i = 0; i < 30; i++) { const a = r() * 6.28, k = 1 + Math.floor(r() * 7); g.beginPath(); g.arc(-box.w * 0.18 + Math.cos(a) * k * 2.6, box.h * 0.1 + Math.sin(a) * k * 1.1, 0.12 + r() * 0.14, 0, 7); g.fill(); } }, '#b5552e', { depth: 0.6 });
    }
    P.felt(0.9);
  };
}
/** Clock face for Sirius: rim, face, engraved minute ticks and hour blocks (no numerals: a plate, not text). */
export function paintClock({ rim, face, ink = INK, accent }) {
  return (P) => {
    const { box } = P; const R = (box.x1 - box.x0) / 2, cy = box.y1 - R;
    P.fill(rim);
    P.layer(circlePath(0, cy, R * 0.86), face, { depth: 1.1 });
    P.layer(circlePath(0, cy, R * 0.58), accent, { depth: 0.8, alpha: 0.6 });
    P.draw((g) => { g.fillStyle = ink; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.save(); g.translate(Math.cos(a) * R * 0.72, cy + Math.sin(a) * R * 0.72); g.rotate(a); g.fillRect(-R * 0.08, -R * 0.03, R * 0.16, R * 0.06); g.restore(); } g.globalAlpha = 0.6; g.strokeStyle = ink; g.lineWidth = 1.2 * P.px; for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30; g.beginPath(); g.moveTo(Math.cos(a) * R * 0.8, cy + Math.sin(a) * R * 0.8); g.lineTo(Math.cos(a) * R * 0.84, cy + Math.sin(a) * R * 0.84); g.stroke(); } });
    rings(P, 0, cy, R * 0.3, R * 0.5, { n: 4, alpha: 0.25 });
    P.felt(0.6);
  };
}
