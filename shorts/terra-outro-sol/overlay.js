// overlay.js — the type of the short, drawn over the graded 3D frame in a 2D canvas:
//  * ransom-note titles: every letter its own scrap of magazine paper (font, colour, stock), slightly turned, popping
//    in letter by letter;
//  * captions: Montserrat Black in mustard, lower third, 3-5 words, numbers in Anton with an outline;
//  * the "light-years from home" counter at the top.
// Everything is a pure function of the film time t (frames render in any order).
import { rng, paperSheet } from 'papercraft/lib/paperkit-2d.js';

export const W = 1080, H = 1920, CX = 510;            // CX: centre of the safe area (120 px kept clear on the right)
export const FONTS = ['AbrilFatface', 'AlfaSlabOne', 'BebasNeue', 'PlayfairDisplay', 'Rye', 'Bungee', 'ArchivoBlack', 'SpecialElite', 'Ultra', 'Shrikhand', 'Staatliches', 'Righteous', 'Oswald', 'BodoniModa', 'CourierPrime', 'Anton'];
const INK = '#2b1d16', CREAM = '#f3e7cc', MUSTARD = '#e3a928';

export async function loadFonts(base = './fonts/') {
  const all = [...FONTS, 'Montserrat'];
  await Promise.all(all.map(async (f) => { const ff = new FontFace(f, `url(${base}${f}.woff2)`); await ff.load(); document.fonts.add(ff); }));
}

// ------------------------------------------------------------------------------------------------ curves
const clamp01 = (x) => Math.max(0, Math.min(1, x));
/** Springy pop 0 -> 1 with ~14 % overshoot, settled by ~0.45 s. */
export function pop(tau, speed = 1) {
  if (tau <= 0) return 0;
  const t = tau * speed, z = 0.52, w = 17, wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t));
}
const easeIn = (x) => x * x * x;

// ------------------------------------------------------------------------------------------------ paper
let SHEET = null;
function sheet() { if (!SHEET) SHEET = paperSheet({ size: 512, color: '#faf6ee', seed: 31, fibres: 1, mottle: 0.06 }); return SHEET; }

const STOCKS = [
  { bg: '#efe6d0', fg: INK }, { bg: '#f6efe0', fg: '#b8362a' }, { bg: '#c2412d', fg: '#f6efe0' }, { bg: '#26385a', fg: '#f1e2bf' },
  { bg: '#2b1d16', fg: '#f2c230' }, { bg: '#e0a92a', fg: INK }, { bg: '#e7a3a0', fg: '#2b2440' }, { bg: '#3f7f7a', fg: '#f6efe0' },
  { bg: '#9cc3d6', fg: '#1e2e48' }, { bg: '#c79f6b', fg: INK }, { bg: '#e9e2cf', fg: '#26385a' }, { bg: '#f2d9a8', fg: '#7a2a1c' },
];
const YELLOW = [
  { bg: '#f2c230', fg: INK }, { bg: '#e8b520', fg: INK }, { bg: '#f6d04a', fg: '#7a2a1c' }, { bg: '#2b1d16', fg: '#f2c230' },
  { bg: '#f0c43c', fg: '#26385a' }, { bg: '#e9a91c', fg: INK },
];

/** One scrap of magazine paper with one letter, pre-rendered (its own font, colour, stock, cut). */
function letterTile(ch, size, r, palette) {
  const font = FONTS[Math.floor(r() * FONTS.length)];
  const stock = palette[Math.floor(r() * palette.length)];
  const fs = size * (0.86 + r() * 0.3);
  const c = document.createElement('canvas'), g = c.getContext('2d');
  g.font = `${fs}px ${font}`;
  const m = g.measureText(ch);
  const asc = m.actualBoundingBoxAscent || fs * 0.72, desc = m.actualBoundingBoxDescent || 0;
  const tw = Math.max(m.width, (m.actualBoundingBoxRight || 0) + (m.actualBoundingBoxLeft || 0));
  const padX = fs * (0.12 + r() * 0.12), padY = fs * (0.1 + r() * 0.1);
  const w = Math.ceil(tw + padX * 2), h = Math.ceil(asc + desc + padY * 2);
  const M = 14;                                     // room for the cut wobble
  c.width = w + M * 2; c.height = h + M * 2;
  const g2 = c.getContext('2d');
  // a scissor-cut quad (each corner nudged), sometimes a corner clipped
  const j = () => (r() - 0.5) * fs * 0.1;
  const quad = [[M + j(), M + j()], [M + w + j(), M + j()], [M + w + j(), M + h + j()], [M + j(), M + h + j()]];
  g2.beginPath(); quad.forEach(([x, y], i) => (i ? g2.lineTo(x, y) : g2.moveTo(x, y))); g2.closePath();
  g2.fillStyle = stock.bg; g2.fill();
  g2.save(); g2.clip();
  // printed magazine texture under the letter: halftone dots or a stripe on some scraps
  const tex = r();
  if (tex < 0.25) { g2.fillStyle = 'rgba(43,29,22,0.12)'; for (let y = 0; y < c.height; y += 6) for (let x = (y / 6) % 2 * 3; x < c.width; x += 6) { g2.beginPath(); g2.arc(x, y, 1.3, 0, 7); g2.fill(); } }
  else if (tex < 0.4) { g2.fillStyle = 'rgba(255,255,255,0.18)'; g2.fillRect(0, c.height * (0.15 + r() * 0.5), c.width, fs * 0.12); }
  g2.fillStyle = stock.fg; g2.font = `${fs}px ${font}`; g2.textBaseline = 'alphabetic';
  g2.fillText(ch, M + padX - (m.actualBoundingBoxLeft ? -m.actualBoundingBoxLeft : 0), M + padY + asc);
  // fibre: the paper sheet multiplied over ink and stock
  g2.globalCompositeOperation = 'multiply'; g2.globalAlpha = 0.9;
  const pat = g2.createPattern(sheet(), 'repeat'); pat.setTransform(new DOMMatrix().translateSelf(r() * 512, r() * 512));
  g2.fillStyle = pat; g2.fillRect(0, 0, c.width, c.height);
  g2.globalCompositeOperation = 'source-over'; g2.globalAlpha = 1;
  // a soft shade on one edge (the scrap curls a hair)
  const gr = g2.createLinearGradient(0, 0, c.width, c.height); gr.addColorStop(0, 'rgba(255,248,230,0.12)'); gr.addColorStop(1, 'rgba(60,30,10,0.14)');
  g2.fillStyle = gr; g2.fillRect(0, 0, c.width, c.height);
  g2.restore();
  // the cut edge: thin dark line
  g2.beginPath(); quad.forEach(([x, y], i) => (i ? g2.lineTo(x, y) : g2.moveTo(x, y))); g2.closePath();
  g2.strokeStyle = 'rgba(58,36,22,0.55)'; g2.lineWidth = 1.2; g2.stroke();
  return { c, w, h, M };
}

/**
 * A ransom-note title. lines: array of strings. Placed centred on (x, y) (top of the block), letter height `size`.
 * show(ctx, t): draws it for film time t given tIn (first letter starts), tOut (letters start leaving; null = stays).
 */
export class Ransom {
  constructor(lines, { x = CX, y = 400, size = 90, seed = 1, yellow = false, gap = 1.08, stagger = 0.035, maxW = 880 } = {}) {
    const r = rng(seed);
    this.items = []; this.stagger = stagger;
    const pal = yellow ? YELLOW : STOCKS;
    let yy = y, idx = 0;
    for (const line of lines) {
      const tiles = [...line].map((ch) => (ch === ' ' ? null : letterTile(ch, size, r, pal)));
      const space = size * 0.36, kern = size * -0.02;
      let lw = tiles.reduce((a, t) => a + (t ? t.w + kern : space), 0);
      const k = lw > maxW ? maxW / lw : 1;
      let xx = x - (lw * k) / 2;
      for (const t of tiles) {
        if (!t) { xx += space * k; idx += 0.6; continue; }
        const rot = (r() - 0.5) * 0.24, dy = (r() - 0.5) * size * 0.12;
        this.items.push({ t, x: xx + (t.w * k) / 2, y: yy + size * 0.6 + dy, rot, k: k * (0.94 + r() * 0.1), i: idx, ph: r() * 6.28, wob: 0.6 + r() * 0.8 });
        xx += (t.w + kern) * k; idx++;
      }
      yy += size * gap * 1.08;
    }
    this.count = idx;
  }
  /** Seconds from tIn until the last letter has landed. */
  get dur() { return this.count * this.stagger + 0.4; }
  draw(ctx, t, tIn, tOut = null, { loopT = 33.6 } = {}) {
    for (const it of this.items) {
      const a = t - tIn - it.i * this.stagger;
      let s = pop(a, 1.15);
      if (s <= 0.001) continue;
      let extraRot = (1 - Math.min(1, s)) * 0.6;
      if (tOut != null) {
        const b = t - tOut - it.i * this.stagger * 0.4;
        if (b > 0) { const e = easeIn(clamp01(b / 0.18)); s *= 1 - e; extraRot -= e * 0.5; if (s <= 0.01) continue; }
      }
      // idle wobble: periodic over the loop so the last frame meets the first
      const w = Math.sin((2 * Math.PI * Math.round(loopT / 2.2) * t) / loopT + it.ph) * 0.025 * it.wob;
      const { c, w: tw, h: th, M } = it.t;
      ctx.save();
      ctx.translate(it.x, it.y);
      ctx.rotate(it.rot + extraRot + w);
      ctx.scale(s * it.k, s * it.k);
      ctx.shadowColor = 'rgba(52,28,12,0.45)'; ctx.shadowBlur = 10; ctx.shadowOffsetX = 4; ctx.shadowOffsetY = 6;
      ctx.drawImage(c, -tw / 2 - M, -th / 2 - M);
      ctx.restore();
    }
  }
}

// ------------------------------------------------------------------------------------------------ captions
/** A caption: words pop in one by one. Tokens with a digit are set in Anton, bigger, with an outline. */
export class Caption {
  constructor(text, { y = 1320, size = 74, x = CX, maxW = 860 } = {}) {
    this.text = text; this.y = y; this.size = size; this.x = x; this.maxW = maxW; this.layout = null;
  }
  _layout(ctx) {
    const words = this.text.replace(/\|/g, ' | ').split(' ').filter(Boolean);
    const fontFor = (wd) => (/\d/.test(wd) ? `${Math.round(this.size * 1.55)}px Anton` : `${this.size}px Montserrat`);
    const sp = this.size * 0.28;
    const ws = words.map((wd) => { ctx.font = fontFor(wd); return { wd, font: fontFor(wd), w: ctx.measureText(wd).width, num: /\d/.test(wd) }; });
    const lines = []; let cur = [], cw = 0;
    for (const w of ws) { if (w.wd === '|') { if (cur.length) lines.push(cur); cur = []; cw = 0; continue; } if (cur.length && cw + sp + w.w > this.maxW) { lines.push(cur); cur = []; cw = 0; } cur.push(w); cw += (cur.length > 1 ? sp : 0) + w.w; }
    if (cur.length) lines.push(cur);
    const out = []; let y = this.y, i = 0;
    for (const L of lines) {
      const lh = Math.max(...L.map((w) => (w.num ? this.size * 1.4 : this.size * 1.06)));
      const total = L.reduce((a, w) => a + w.w, 0) + sp * (L.length - 1);
      let x = this.x - total / 2;
      for (const w of L) { out.push({ ...w, x: x + w.w / 2, y: y + lh * 0.5, i: i++ }); x += w.w + sp; }
      y += lh + this.size * 0.12;
    }
    this.layout = out;
  }
  draw(ctx, t, tIn, tOut) {
    if (t < tIn || t > tOut + 0.3) return;
    if (!this.layout) this._layout(ctx);
    for (const w of this.layout) {
      const a = t - tIn - w.i * 0.09;
      let s = pop(a, 1.2);
      if (s <= 0.001) continue;
      const b = t - tOut;
      if (b > 0) { s *= 1 - easeIn(clamp01(b / 0.16)); if (s <= 0.01) continue; }
      ctx.save();
      ctx.translate(w.x, w.y); ctx.scale(s, s); ctx.rotate((1 - Math.min(1, s)) * -0.15);
      ctx.font = w.font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      ctx.shadowColor = 'rgba(40,20,8,0.55)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 6;
      ctx.lineWidth = w.num ? 16 : 13; ctx.strokeStyle = INK; ctx.strokeText(w.wd, 0, 0);
      ctx.shadowColor = 'transparent';
      if (w.num) { ctx.lineWidth = 6; ctx.strokeStyle = CREAM; ctx.strokeText(w.wd, 0, 0); }
      ctx.fillStyle = MUSTARD; ctx.fillText(w.wd, 0, 0);
      ctx.restore();
    }
  }
}

// ------------------------------------------------------------------------------------------------ counter
/** "4,2 ANOS-LUZ DE CASA" — a torn strip with a big Anton number. value: number; vis: 0..1 pop. */
export function drawCounter(ctx, value, vis, t, { y = 120, ticking = 0 } = {}) {
  if (vis <= 0.001) return;
  const label = 'ANOS-LUZ DE CASA';
  const txt = value >= 10 ? String(Math.round(value)) : value < 0.05 ? '0' : value.toFixed(1).replace('.', ',');
  ctx.save();
  ctx.translate(CX, y + 70); ctx.scale(vis, vis); ctx.rotate(-0.02 + Math.sin(t * 2.0) * 0.004 + ticking * 0.03);
  // torn paper strip behind
  const sw = 640, sh = 150, r = rng(77);
  ctx.beginPath(); ctx.moveTo(-sw / 2, -sh / 2);
  for (let i = 0; i <= 24; i++) ctx.lineTo(-sw / 2 + (sw * i) / 24, -sh / 2 + (r() - 0.5) * 8);
  for (let i = 0; i <= 10; i++) ctx.lineTo(sw / 2 + (r() - 0.5) * 8, -sh / 2 + (sh * i) / 10);
  for (let i = 24; i >= 0; i--) ctx.lineTo(-sw / 2 + (sw * i) / 24, sh / 2 + (r() - 0.5) * 8);
  for (let i = 10; i >= 0; i--) ctx.lineTo(-sw / 2 + (r() - 0.5) * 8, -sh / 2 + (sh * i) / 10);
  ctx.closePath();
  ctx.shadowColor = 'rgba(52,28,12,0.4)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#efe3c6'; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.save(); ctx.clip(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = ctx.createPattern(sheet(), 'repeat'); ctx.fillRect(-sw, -sh, sw * 2, sh * 2); ctx.restore();
  ctx.strokeStyle = 'rgba(58,36,22,0.5)'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.font = '128px Anton'; const nw = ctx.measureText(txt).width;
  ctx.font = '40px Montserrat'; const lw = ctx.measureText(label).width;
  const gap = 26, total = nw + gap + Math.min(lw, 300);
  let x = -total / 2;
  ctx.font = '128px Anton'; ctx.textAlign = 'left';
  ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.strokeText(txt, x, 6);
  ctx.fillStyle = MUSTARD; ctx.fillText(txt, x, 6);
  x += nw + gap;
  ctx.font = '40px Montserrat'; ctx.fillStyle = INK;
  ctx.fillText('ANOS-LUZ', x, -20); ctx.fillText('DE CASA', x, 26);
  ctx.restore();
}
