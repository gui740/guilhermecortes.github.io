// scene.js — "E SE A TERRA MUDASSE DE SOL?" (PERA, OI?) — a YouTube Short animated in code.
// A pop-up paper diorama in three.js (papercraft kit: paper material, cut cards, PCSS shadows, macro tilt-shift lens),
// built in 5-7 parallax planes, with collage type drawn over it. Every frame is a pure function of the film time t,
// so frames render in any order and the film loops (frame N == frame 0).
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { paperTextures, paperMaterial, makeCard, paperLights, enableSoftShadows, PaperPost, PAPER_LIGHT, crossCard, clipHalf, clipBelow } from 'papercraft/lib/paperkit-3d.js';
import * as A from './art.js';
import { W, H, loadFonts, Ransom, Caption, drawCounter } from './overlay.js';

export const T = 33.6, FPS = 30, NF = Math.round(T * FPS);   // 56 beats at 100 bpm: the score loops with the picture

// ================================================================================================ curves
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const lerp = (a, b, k) => a + (b - a) * k;
const sstep = (a, b, x) => { const k = clamp01((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const smoother = (a, b, x) => { const k = clamp01((x - a) / (b - a)); return k * k * k * (k * (k * 6 - 15) + 10); };
/** Paper rise: fast, 8-15 % overshoot, a quiver, still by ~1 s (w: stiffness; big pieces lower). */
function riseC(tau, w = 9.5, z = 0.55) {
  if (tau <= 0) return 0;
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * tau) * (Math.cos(wd * tau) + (z * w / wd) * Math.sin(wd * tau));
}
/** Paper fall: gravity in, one small slap. */
function fallC(from, to, tau, Tf = 0.42) {
  if (tau <= 0) return from;
  if (tau < Tf) { const k = tau / Tf; return from + (to - from) * k * k; }
  const u = tau - Tf; return to + (from - to) * 0.07 * Math.exp(-u * 11) * Math.abs(Math.sin(u * 22));
}
/** Hinge state from events [[t, target, instant?], ...] (sorted). */
function hingeP(ev, t, p0 = 0, w = 9.5, Tf = 0.42) {
  let sStart = -1e9, sFrom = p0, sTo = p0;
  const val = (from, to, tau) => (to > from ? from + (to - from) * riseC(tau, w) : to < from ? fallC(from, to, tau, Tf) : to);
  for (const e of ev) {
    if (e[0] > t) break;
    const cur = e[2] ? e[1] : val(sFrom, sTo, e[0] - sStart);
    sStart = e[0]; sFrom = cur; sTo = e[1];
    if (e[2]) sFrom = e[1];
  }
  return val(sFrom, sTo, t - sStart);
}
/** Periodic over the loop: sin with an integer number of cycles in T, closest to the period asked. */
const per = (t, period, ph = 0) => Math.sin((2 * Math.PI * Math.max(1, Math.round(T / period)) * t) / T + ph);

// ================================================================================================ timeline
export const SC = { home: [0, 3.0], proxima: [3.0, 9.0], alpha: [9.0, 14.4], trappist: [14.4, 20.4], sirius: [20.4, 25.8], ret: [25.8, T] };
const TURNS = [3.0, 9.0, 14.4, 20.4, 25.8];          // page turns cover the swap of systems
function systemAt(t) {
  if (t < 3.0) return 'home'; if (t < 9.0) return 'proxima'; if (t < 14.4) return 'alpha';
  if (t < 20.4) return 'trappist'; if (t < 25.8) return 'sirius'; return 'home';
}
export const AUDIO = [];                              // sound cues, read by audio.py
const cue = (t, type, o = {}) => AUDIO.push({ t: +t.toFixed(3), type, ...o });

// ================================================================================================ renderer
const glCanvas = document.getElementById('gl'), out = document.getElementById('out');
out.width = W; out.height = H;
const octx = out.getContext('2d');
const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.BasicShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#d9c7a2');
const camera = new THREE.PerspectiveCamera(28, W / H, 2, 400);
scene.add(camera);
const paper = paperTextures(renderer, { color: '#f6efe2', unitsPerTile: 6 });

const TARGET = new THREE.Vector3(0, 3, -4);
const L = paperLights(scene, { key: '#ffdcb2', keyIntensity: 3.0, keyDir: [-0.75, 0.85, 0.5], fill: '#f2dcc2', fillIntensity: 0.85, fillDir: [0.45, 0.5, 1.0],
  sky: '#fff0da', ground: '#b39a78', skyIntensity: 0.45, target: TARGET, shadowExtent: 30, mapSize: 2048, distance: 90 });
// the second sun of Alfa Centauri: a second shadow-casting key (dark elsewhere, so the shader set never changes)
const key2 = new THREE.DirectionalLight('#ff9a4a', 0);
key2.castShadow = true;
key2.shadow.mapSize.set(2048, 2048);
Object.assign(key2.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 36, far: 144 });
key2.shadow.bias = -0.0004; key2.shadow.normalBias = 0.02;
key2.target.position.copy(TARGET);
scene.add(key2, key2.target);
enableSoftShadows(L.key, { softness: 0.26, maxPenumbra: 1.4, blockerSamples: 10, filterSamples: 14 });

const post = new PaperPost(renderer, scene, camera, {
  focusBand: 0.2, ramp: 0.27, maxBlur: 18, nearGain: 1.7, farGain: 1.0, depthWeight: 0.5, taps: 36,
  haze: '#d8bf8e', hazeStart: 40, hazeEnd: 110, hazeAmount: 0.25,
  tint: [1.03, 0.985, 0.98], saturation: 0.97, greenDesat: 0.12, exposure: 0.84, contrast: 1.15, vignette: 0.07, grain: 0.012,
  ao: 1.0, aoRadius: 1.4, aoTint: '#5a3214', shadowTint: '#3a200c', shadowLift: 0.035, sharpen: 0.3,
});
post.bandScale = 1;

// ================================================================================================ helpers
let SEED = 100;
const R = (s) => P2.rng(s);
function card(pts, paint, o = {}) {
  const m = makeCard(pts, { paint, paper, pxPerUnit: o.ppu ?? 60, seed: o.seed ?? SEED++, back: o.back ?? false, effects: o.effects ?? 1,
    edgeWidth: o.edgeWidth ?? 0.06, thickness: o.thickness ?? 0.08, glow: o.glow ?? 0.0, glowColor: o.glowColor ?? '#ffb060',
    contact: o.contact === undefined ? { amount: 0.12, height: 0.4 } : o.contact, folds: o.folds ?? ['bottom'], geomPts: o.geomPts ?? null, materials: o.materials ?? null, rimLight: o.rimLight });
  if (o.shadow === false) m.castShadow = false;
  return m;
}
const HANDLES = [];
let LIFT = 0;
/** A standing piece on its fold line. p(t) from events; sway about the fold, a little rock about its base. */
function stand(node, parent, { x = 0, z = 0, y = 0, yaw = 0, rest = null, w = 9.5, Tf = 0.42, sway = 0.05, rock = 0.02, seed = SEED++ } = {}) {
  const r = R(seed * 13 + 7);
  const yawG = new THREE.Group(); yawG.position.set(x, y + 0.012 + (LIFT++ % 40) * 0.0035, z); yawG.rotation.y = yaw;
  const pivot = new THREE.Group(); yawG.add(pivot); pivot.add(node); parent.add(yawG);
  const h = { yawG, pivot, node, ev: [], p0: 0, w, Tf, rest: rest ?? (r() - 0.5) * 0.07, sway: sway * (0.6 + r() * 0.8), rock: rock * (0.5 + r()), ph: r() * 6.28, ph2: r() * 6.28, per: 2.4 + r() * 1.8, z,
    flat: -Math.PI / 2 + 0.012, extraY: 0 };
  HANDLES.push(h);
  return h;
}
function updateStand(h, t) {
  const p = hingeP(h.ev, t, h.p0, h.w, h.Tf);
  const k = clamp01(p);
  const sw = h.sway * per(t, h.per, h.ph) * k, rk = h.rock * per(t, h.per * 1.3, h.ph2) * k;
  h.pivot.rotation.x = h.flat + (h.rest - h.flat) * p - sw;
  h.pivot.rotation.z = rk;
  h.yawG.position.y = h.baseY + h.extraY;
  h.yawG.visible = p > 0.004;
  if (h.node.userData.follow) h.node.userData.follow(Math.max(0, p));
  return p;
}
/** Open a list of handles in flat-stack order (nearest first), staggered. Returns the time the last one starts. */
function openAll(hs, t0, dt = 0.06, { sound = true, size = 0.5 } = {}) {
  const s = [...hs].sort((a, b) => b.z - a.z);
  s.forEach((h, i) => h.ev.push([t0 + i * dt, 1]));
  if (sound) cue(t0, 'flap', { size, n: hs.length });
  return t0 + (s.length - 1) * dt;
}
function closeAll(hs, t0, dt = 0.04, { sound = false } = {}) {
  [...hs].sort((a, b) => a.z - b.z).forEach((h, i) => h.ev.push([t0 + i * dt, 0]));
  if (sound) cue(t0, 'flapdown');
}
const snap = (hs, t, v) => hs.forEach((h) => h.ev.push([t, v, true]));
/** A thread: a thin paper-cord cylinder between two points. */
const UP = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3();
function thread(color = '#5a4636', r = 0.025) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 6, 1), paperMaterial({ color }));
  m.castShadow = true; m.receiveShadow = false;
  return m;
}
function setThread(m, a, b) {
  _d.subVectors(b, a); const L = _d.length();
  m.position.copy(a).addScaledVector(_d, 0.5);
  m.quaternion.setFromUnitVectors(UP, _d.normalize());
  m.scale.set(1, L, 1);
}

// ================================================================================================ the page (ground)
function printGround() {
  const GW = 70, GH = 46, ppu = 30;
  const c = document.createElement('canvas'); c.width = GW * ppu; c.height = GH * ppu;
  const g = c.getContext('2d'), r = R(5);
  const gr = g.createRadialGradient(c.width * 0.5, c.height * 0.45, 100, c.width * 0.5, c.height * 0.5, c.width * 0.7);
  gr.addColorStop(0, '#f1e4c6'); gr.addColorStop(1, '#dcc49a');
  g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
  // tea stains with darker rims, foxing, old fold creases
  for (let i = 0; i < 26; i++) {
    const x = r() * c.width, y = r() * c.height, rr = 40 + r() * 220;
    const s = g.createRadialGradient(x, y, rr * 0.2, x, y, rr);
    s.addColorStop(0, 'rgba(160,110,50,0.0)'); s.addColorStop(0.8, `rgba(150,100,45,${0.05 + r() * 0.06})`); s.addColorStop(0.95, `rgba(120,75,30,${0.08 + r() * 0.08})`); s.addColorStop(1, 'rgba(120,75,30,0)');
    g.fillStyle = s; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill();
  }
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(130,80,35,${0.08 + r() * 0.2})`; g.beginPath(); g.arc(r() * c.width, r() * c.height, 1 + r() * 4, 0, 7); g.fill(); }
  const crease = (x0, y0, x1, y1) => {
    for (const [off, col] of [[0, 'rgba(90,55,25,0.22)'], [3, 'rgba(255,248,230,0.35)']]) {
      g.strokeStyle = col; g.lineWidth = 2.2; g.beginPath();
      for (let k = 0; k <= 40; k++) { const u = k / 40; const x = x0 + (x1 - x0) * u + off + Math.sin(u * 13) * 3, y = y0 + (y1 - y0) * u + Math.sin(u * 9) * 3; k ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
    }
  };
  crease(c.width * 0.33, 0, c.width * 0.36, c.height); crease(c.width * 0.71, 0, c.width * 0.69, c.height); crease(0, c.height * 0.55, c.width, c.height * 0.52);
  // faint engraved chart grid
  g.strokeStyle = 'rgba(70,45,25,0.12)'; g.lineWidth = 1.4;
  for (let k = 0; k < 30; k++) { g.beginPath(); g.moveTo(k * c.width / 30, 0); g.lineTo(k * c.width / 30, c.height); g.stroke(); }
  for (let k = 0; k < 20; k++) { g.beginPath(); g.moveTo(0, k * c.height / 20); g.lineTo(c.width, k * c.height / 20); g.stroke(); }
  // the fibre sheet multiplied over
  g.globalCompositeOperation = 'multiply'; g.fillStyle = g.createPattern(paper.sheet, 'repeat');
  const pat = g.fillStyle; if (pat.setTransform) pat.setTransform(new DOMMatrix().scaleSelf(ppu * 6 / 512));
  g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over';
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const nrm = paper.normalMap.clone(); nrm.repeat.set(GW / 6, GH / 6); nrm.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(GW, GH), paperMaterial({ map: tex, normalMap: nrm, normalScale: 0.6 }));
  m.rotation.x = -Math.PI / 2; m.position.set(0, 0, -6); m.receiveShadow = true;
  scene.add(m);
  const far = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), paperMaterial({ color: '#dcc49a' }));
  far.rotation.x = -Math.PI / 2; far.position.y = -0.02; far.receiveShadow = true; scene.add(far);
}
printGround();

// ================================================================================================ systems
const SYS = {};
function system(name) { const g = new THREE.Group(); g.name = name; scene.add(g); SYS[name] = { g, hs: [], upd: [] }; return SYS[name]; }
function floorSheet(S, kind, { w = 38, h = 24, z = -3, seed = 3 } = {}) {
  const r = R(seed);
  const m = card(A.tornSheet(r, w, h, { amp: 0.6 }), A.paintFloor(kind, seed), { ppu: 24, contact: null, folds: [], edgeWidth: 0.08, effects: 1 });
  m.rotation.x = -Math.PI / 2; m.position.set(0, 0.006, z); m.castShadow = false; m.receiveShadow = true;
  S.g.add(m); return m;
}
function backdrop(S, sky, { w = 64, h = 30, z = -13.5, x = 0, rest = -0.1, seed = 9 } = {}) {
  const r = R(seed);
  const m = card(A.tornRect(r, w, h, { amp: 0.5 }), A.paintSky({ ...sky, seed }), { ppu: 12, effects: 1, contact: null });
  m.castShadow = true;
  const h0 = stand(m, S.g, { x, z, rest, w: 6.2, Tf: 0.6, sway: 0.004, rock: 0.0 });
  S.hs.push(h0); return h0;
}
function planetStalk(S, Rr, hgt, paint, { x, z, ppu = 64 } = {}) {
  const m = card(A.discOnStalk(Rr, hgt, { w: Math.max(0.28, Rr * 0.3) }), paint, { ppu });
  const h = stand(m, S.g, { x, z }); S.hs.push(h); return h;
}
function sunStalk(S, r, hgt, cols, { x, z, rays = 14, depth = 0.22, ppu = 48 } = {}) {
  const pts = A.sunOnStalk(r, hgt, { rays, depth, w: Math.max(0.5, r * 0.18) });
  const m = card(pts, A.paintSun(r, hgt + r, cols), { ppu, edgeWidth: 0.08 });
  const h = stand(m, S.g, { x, z, w: 7.5, sway: 0.02, rock: 0.012 }); S.hs.push(h);
  h.center = new THREE.Vector3(x, hgt + r, z); h.r = r;
  return h;
}
function rocks(S, n, cols, area, { seed = 1, size = [0.8, 1.6] } = {}) {
  const r = R(seed), out = [];
  for (let i = 0; i < n; i++) {
    const w = size[0] + r() * (size[1] - size[0]);
    const pts = P2.shape.mound(r, { w: w * 1.6, h: w * (0.6 + r() * 0.35), lobes: 3 + Math.floor(r() * 3), depth: 0.2 });
    const m = card(pts, A.paintRock(cols), { ppu: 56 });
    const h = stand(m, S.g, { x: area.x0 + r() * (area.x1 - area.x0), z: area.z0 + r() * (area.z1 - area.z0), yaw: (r() - 0.5) * 0.4 });
    S.hs.push(h); out.push(h);
  }
  return out;
}
function shards(S, n, cols, area, { seed = 1, hh = [1.6, 3.4], glow = 0 } = {}) {
  const r = R(seed), out = [];
  for (let i = 0; i < n; i++) {
    const hgt = hh[0] + r() * (hh[1] - hh[0]);
    const m = card(A.shard(r, { w: hgt * (0.4 + r() * 0.2), h: hgt }), A.paintShard({ ...cols, glow: glow > 0 }), { ppu: 56, glow });
    const h = stand(m, S.g, { x: area.x0 + r() * (area.x1 - area.x0), z: area.z0 + r() * (area.z1 - area.z0), yaw: (r() - 0.5) * 0.5, rest: (r() - 0.5) * 0.25 });
    S.hs.push(h); out.push(h);
  }
  return out;
}
function hills(S, rows, { seed = 1 } = {}) {
  const r = R(seed), out = [];
  for (const row of rows) {
    const pts = P2.shape.hill(r, { w: row.w, h: row.h, bumps: row.bumps ?? 2 });
    const m = card(pts, A.paintHill(row.cols), { ppu: row.ppu ?? 30, effects: row.effects ?? 1 });
    const h = stand(m, S.g, { x: row.x ?? 0, z: row.z, w: 7.5, sway: 0.01, rock: 0.004 }); S.hs.push(h); out.push(h);
  }
  return out;
}
function plants(S, n, cols, area, { seed = 1, hh = [1.4, 2.4] } = {}) {
  const r = R(seed), out = [];
  for (let i = 0; i < n; i++) {
    const hgt = hh[0] + r() * (hh[1] - hh[0]);
    const pts = P2.shape.radial(r, { cx: 0, cy: hgt * 0.55, rx: hgt * 0.7, ry: hgt * 0.5, lobes: 7, depth: 0.25, stalk: { w: 0.22, base: 0 } });
    const m = card(pts, A.paintPlant(cols), { ppu: 56 });
    out.push({ m, x: area.x0 + r() * (area.x1 - area.x0), z: area.z0 + r() * (area.z1 - area.z0), yaw: (r() - 0.5) * 0.5 });
  }
  return out.map((o) => { const h = stand(o.m, S.g, { x: o.x, z: o.z, yaw: o.yaw, sway: 0.07 }); S.hs.push(h); return h; });
}
function smallStars(S, n, col, area, { seed = 1 } = {}) {
  const r = R(seed), out = [];
  for (let i = 0; i < n; i++) {
    const s = 0.45 + r() * 0.35, hgt = 1.2 + r() * 2.4;
    const st = A.star5(s, { cy: hgt + s, inner: 0.48 });
    // star on a thin stalk: join the star's lowest point to a strip
    const pts = [[-0.08, 0], [0.08, 0], [0.08, hgt + s * 0.4], ...st.slice(4).concat(st.slice(0, 4)).filter((p) => p[1] > hgt + s * 0.3), [-0.08, hgt + s * 0.4]];
    const m = card(A.star5(s, { cy: hgt + s, inner: 0.5 }).concat([]), (P) => { P.fill(col.a); P.layer(A.circlePath(0, hgt + s, s * 0.38), col.b, { depth: 0.6 }); A.hatch(P, A.circlePath(s * 0.2, hgt + s * 0.8, s * 0.6), { gap: 3.6, alpha: 0.4 }); P.felt(0.6); }, { ppu: 64, contact: null, folds: [] });
    const stalk = card(A.rectPts(0.12, hgt + s * 0.6), (P) => { P.fill(col.stalk); P.felt(0.6); }, { ppu: 40, edgeWidth: 0.02 });
    const g = new THREE.Group(); g.add(m, stalk);
    const h = stand(g, S.g, { x: area.x0 + r() * (area.x1 - area.x0), z: area.z0 + r() * (area.z1 - area.z0), sway: 0.08, rock: 0.05 });
    S.hs.push(h); out.push(h); void pts;
  }
  return out;
}
/** A hanging piece: card on a thread from far above; drops in on its string with a bounce. */
function hanger(S, node, { x, y, z, col = '#5a4636', top, drop = 16, w = 8, swing = 0.05, per: pp = 3.2, seed = SEED++ } = {}) {
  const r = R(seed);
  const g = new THREE.Group(); g.add(node); S.g.add(g);
  const th = thread(col); S.g.add(th);
  const h = { g, node, th, x, y, z, top: top ?? 0, ev: [], p0: 0, drop, w, swing: swing * (0.6 + r() * 0.8), ph: r() * 6.28, per: pp * (0.8 + r() * 0.4) };
  S.hang = S.hang || []; S.hang.push(h);
  return h;
}
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
function updateHanger(h, t) {
  const p = hingeP(h.ev, t, h.p0, h.w);
  const yy = h.y + (1 - p) * h.drop;
  const sw = h.swing * per(t, h.per, h.ph) + (1 - clamp01(p)) * 0.1;
  const len = 40 - yy;
  h.g.position.set(h.x + Math.sin(sw) * 0.0, yy, h.z);
  h.g.rotation.z = sw * 0.6; h.g.rotation.y = per(t, h.per * 1.7, h.ph) * 0.12;
  _a.set(h.x, yy + h.top, h.z); _b.set(h.x - Math.sin(sw) * len * 0.15, 40, h.z);
  setThread(h.th, _a, _b);
  h.g.visible = h.th.visible = p > 0.001;
}

// ------------------------------------------------------------------------------------------------ HOME (hook + return)
const HOME = system('home');
const STAND = new THREE.Vector3(2.0, 3.7, -1.2), ER = 2.3;   // the Earth's hinge stand and radius
{
  const S = HOME;
  floorSheet(S, 'orbits', { seed: 21 });
  S.back = backdrop(S, { bands: ['#e2dcc4', '#ccd2c0', '#b2c2bc', '#96aeb2'], star: '#3a3a40', line: '#5a6a6a' }, { seed: 31 });
  S.sun = sunStalk(S, 3.6, 5.4, { rays: '#de9632', ring: '#eeb648', disc: '#f4c95a', core: '#f8dc84', hot: '#fbeab4' }, { x: -5.6, z: -7.8, rays: 16 });
  const pl = (R_, h_, paint, x, z) => planetStalk(S, R_, h_, paint, { x, z });
  S.planets = [
    pl(0.55, 2.4, A.paintPlanet(0.55, { cy: 2.4 + 0.55, base: '#a89a88', dark: '#6e6254', light: '#d6cbb8', craters: 4 }), -1.6, -4.6),
    pl(0.8, 3.2, A.paintPlanet(0.8, { cy: 3.2 + 0.8, base: '#e2c48a', dark: '#b08a50', light: '#f4e2b4', bands: [{ y: 0.2, h: 0.12, c: '#d4ad6c' }] }), -0.2, -6.4),
    pl(0.65, 2.8, A.paintPlanet(0.65, { cy: 2.8 + 0.65, base: '#c1583a', dark: '#83331f', light: '#e49a72', craters: 3 }), 4.9, -4.8),
    pl(1.35, 6.0, A.paintPlanet(1.35, { cy: 6 + 1.35, base: '#d9b07e', dark: '#9a6a44', light: '#f1d8ac', bands: [{ y: 0.45, h: 0.1, c: '#b9794a' }, { y: 0.05, h: 0.14, c: '#c58a58' }, { y: -0.4, h: 0.1, c: '#a8643c' }], spots: [{ x: 0.3, y: -0.2, r: 0.16, c: '#b0472c' }] }), 5.8, -9.5),
  ];
  // Saturn: planet + ring card slotted across it
  {
    const Rr = 1.0, hg = 7.0;
    const m = card(A.discOnStalk(Rr, hg, { w: 0.3 }), A.paintPlanet(Rr, { cy: hg + Rr, base: '#e0c58e', dark: '#a8864e', light: '#f3e2b2', bands: [{ y: 0.3, h: 0.1, c: '#c9a466' }, { y: -0.2, h: 0.1, c: '#b8924f' }] }), { ppu: 60 });
    const ringPts = []; for (let i = 0; i < 80; i++) { const a = (i / 80) * Math.PI * 2; ringPts.push([Math.cos(a) * Rr * 2.1, hg + Rr + Math.sin(a) * Rr * 0.5]); }
    const inner = []; for (let i = 79; i >= 0; i--) { const a = (i / 80) * Math.PI * 2; inner.push([Math.cos(a) * Rr * 1.35, hg + Rr + Math.sin(a) * Rr * 0.3]); }
    const ring = card(ringPts, (P) => { P.fill('#c9a46a'); P.layer((g) => { g.beginPath(); g.ellipse(0, hg + Rr, Rr * 1.75, Rr * 0.4, 0, 0, 7); g.fill(); }, '#e6cf98', { depth: 0.6 }); A.rings(P, 0, hg + Rr, Rr * 1.4, Rr * 2.0, { n: 5, alpha: 0.3 }); P.felt(0.6); }, { ppu: 60, contact: null, folds: [], holes: null });
    ring.rotation.x = -0.25; ring.position.z = 0.05;
    const g = new THREE.Group(); g.add(m, ring);
    const h = stand(g, S.g, { x: -3.4, z: -10.5 }); S.hs.push(h); S.planets.push(h);
  }
  S.rocks = rocks(S, 6, { base: '#9a8a76', dark: '#6a5a4a', light: '#c8b9a0', accent: '#b86a3a' }, { x0: -6, x1: 5, z0: 1.5, z1: 6 }, { seed: 41, size: [0.6, 1.3] });
  S.stars = smallStars(S, 5, { a: '#e9b84a', b: '#f6dc8a', stalk: '#6a4a30' }, { x0: -6.5, x1: 5.5, z0: -6, z1: 0 }, { seed: 43 });
  // the Earth's hinge stand: a paper post with a folded tab at the top
  {
    const post_ = card(A.rectPts(0.5, STAND.y), (P) => { P.fill('#b5552e'); P.layer((g) => { g.fillRect(-0.12, 0, 0.24, P.box.y1); }, '#d8794a', { depth: 0.5 }); A.hatch(P, (() => { const p = new Path2D(); p.rect(0.05, 0, 0.3, P.box.y1); return p; })(), { gap: 4, alpha: 0.35 }); P.felt(0.7); }, { ppu: 60 });
    const tab = card([[-0.7, 0], [0.7, 0], [0.55, 0.42], [-0.55, 0.42]], (P) => { P.fill('#e9b84a'); P.layer((g) => { g.beginPath(); g.arc(0, 0.2, 0.12, 0, 7); g.fill(); }, '#6a4a30', { depth: 0.4 }); P.felt(0.6); }, { ppu: 80, contact: null });
    tab.position.y = STAND.y - 0.05;
    const g = new THREE.Group(); g.add(post_, tab);
    S.stand = stand(g, S.g, { x: STAND.x, z: STAND.z, rest: 0, sway: 0.0, rock: 0.0 }); S.hs.push(S.stand);
  }
  // LIFE for the return: hills, trees, clouds on sticks, flowers, birds
  S.life = [];
  S.hills = hills(S, [
    { w: 26, h: 3.4, z: -8.6, x: 1, cols: { c0: '#7f9a52', c1: '#93ad5e', c2: '#a9bf6c', mark: '#5f7a3c', grass: true } },
    { w: 12, h: 2.2, z: -4.2, x: -6, cols: { c0: '#8aa65a', c1: '#a2b868', c2: '#bac87a', mark: '#62803e', grass: true } },
    { w: 10, h: 1.8, z: 4.5, x: 4, cols: { c0: '#6f8c4a', c1: '#86a056', c2: '#9db466', mark: '#506c34', grass: true } },
  ], { seed: 51 });
  S.life.push(...S.hills);
  const r = R(61);
  S.trees = [];
  const treeSpots = [[-7.5, -5.5], [-4.6, -3.2], [-2.6, -6.8], [0.4, -3.6], [4.2, -6.2], [6.4, -3.6], [-6.4, 0.8], [5.6, 1.6]];
  for (const [x, z] of treeSpots) {
    const hg = 2.2 + r() * 1.4, wd = hg * 0.7;
    const pts = P2.shape.radial(r, { cx: 0, cy: hg * 0.68, rx: wd * 0.5, ry: hg * 0.34, lobes: 6, depth: 0.16, stalk: { w: wd * 0.16, base: 0 } });
    const cols = r() < 0.5 ? { crown: '#5f8a44', crown2: '#77a052', leaf: '#94b862', trunk: '#7a5034', fruit: '#d8603a' } : { crown: '#6d9448', crown2: '#86a95a', leaf: '#a9c46c', trunk: '#6a4630', fruit: '#e9b84a' };
    const m = crossCard(pts, { paint: A.paintTree(cols), paper, pxPerUnit: 56, seed: SEED++, edgeWidth: 0.05 });
    const h = stand(m, S.g, { x, z, yaw: (r() - 0.5) * 0.8, sway: 0.06 }); S.hs.push(h); S.trees.push(h);
  }
  S.life.push(...S.trees);
  S.flowers = plants(S, 6, { leaf: '#7aa052', leaf2: '#5e8642', vein: '#e9c84a', stem: '#d86b54' }, { x0: -5, x1: 5, z0: 0.5, z1: 4.5 }, { seed: 67, hh: [0.8, 1.3] });
  S.life.push(...S.flowers);
  S.cloudSticks = [];
  for (const [x, z, hg] of [[-3.2, -9.2, 7.5], [3.6, -10, 8.8], [-7.6, -8, 6.2]]) {
    const pts = P2.shape.radial(r, { cx: 0, cy: hg, rx: 1.8, ry: 0.9, lobes: 7, depth: 0.2, stalk: { w: 0.16, base: 0 } });
    const m = card(pts, A.paintCloud({ c0: '#f1e8d6', c1: '#fbf4e6' }), { ppu: 40 });
    const h = stand(m, S.g, { x, z, sway: 0.03 }); S.hs.push(h); S.cloudSticks.push(h);
  }
  S.life.push(...S.cloudSticks);
}

// ------------------------------------------------------------------------------------------------ PROXIMA CENTAURI
const PROX = system('proxima');
{
  const S = PROX;
  floorSheet(S, 'ember-ice', { seed: 22 });
  S.backL = backdrop(S, { bands: ['#e7c3a0', '#dc9a72', '#cc6e4c', '#b14a34'], star: '#4a1a10', line: '#7a2a1c' }, { w: 34, x: -16.5, seed: 32 });
  S.backR = backdrop(S, { bands: ['#e3e8e2', '#cfdde2', '#b5cbd6', '#9bb6c8'], star: '#24384f', line: '#46627e' }, { w: 34, x: 16.5, z: -13.3, seed: 33 });
  S.star = sunStalk(S, 2.1, 6.4, { rays: '#9e2416', ring: '#c23a22', disc: '#da542c', core: '#ec7a38', hot: '#ffb35a' }, { x: -3.3, z: -4.8, rays: 18, depth: 0.38, ppu: 80 });
  S.rocks = rocks(S, 5, { base: '#6e4a3e', dark: '#40261e', light: '#9c7262', accent: '#d06a3a' }, { x0: -6, x1: 6, z0: 1, z1: 6 }, { seed: 71 });
  S.ember = [
    ...shards(S, 6, { a: '#b8401e', b: '#7a2412', edge: '#f08a3a', ink: '#2b120c' }, { x0: -8, x1: -1.5, z0: -7, z1: 2 }, { seed: 72, glow: 0.9 }),
  ];
  S.flames = [];
  {
    const r = R(73);
    for (let i = 0; i < 4; i++) {
      const hg = 1.4 + r() * 1.2;
      const m = card(A.flame(r, { w: hg * 0.7, h: hg }), A.paintFlame({ outer: '#c2341c', mid: '#e8682a', inner: '#f6b04a' }), { ppu: 56, glow: 1.0, glowColor: '#ff8a3a' });
      const h = stand(m, S.g, { x: -7.5 + r() * 5.5, z: -5 + r() * 7, sway: 0.08, rock: 0.05 }); S.hs.push(h); S.flames.push(h);
    }
  }
  S.ice = shards(S, 8, { a: '#e4eef2', b: '#a9c4d4', edge: '#ffffff', ink: '#2c4460' }, { x0: 1.2, x1: 8, z0: -7, z1: 2 }, { seed: 74 });
  S.iceRocks = rocks(S, 3, { base: '#cddde6', dark: '#8aa6bc', light: '#f1f5f2', accent: null }, { x0: 2, x1: 7, z0: 0, z1: 5 }, { seed: 75 });
  // flares: red paper tongues hinged on the star's rim, lashing toward the Earth
  S.flares = [];
  {
    const r = R(76);
    for (let i = 0; i < 3; i++) {
      const L_ = 2.6 + r() * 1.2;
      const m = card(A.flame(r, { w: 1.0, h: L_ }), A.paintFlame({ outer: '#b8281a', mid: '#e0502a', inner: '#f39a3e' }), { ppu: 60, glow: 1.2, glowColor: '#ff7a3a', folds: ['bottom'] });
      m.castShadow = true;
      const pivot = new THREE.Group(); pivot.add(m);
      const aim = new THREE.Group(); aim.add(pivot);
      const ang = [-0.25, 0.25, 0.0][i];
      aim.position.copy(S.star.center).add(new THREE.Vector3(Math.cos(ang) * 1.45, Math.sin(ang) * 1.45, 0.12 + i * 0.02));
      aim.rotation.z = -Math.PI / 2 + ang;
      S.g.add(aim);
      S.flares.push({ pivot, aim, ev: [] });
    }
  }
  // atmosphere scraps torn off the Earth by the flares
  S.scraps = [];
  {
    const r = R(77);
    for (let i = 0; i < 18; i++) {
      const s = 0.18 + r() * 0.22;
      const pts = [[-s, -s * 0.6], [s * (0.8 + r() * 0.4), -s * 0.5], [s * 0.7, s * (0.6 + r() * 0.4)], [-s * 0.6, s * 0.7]];
      const m = card(pts, (P) => { P.fill(r() < 0.6 ? '#9cc3d6' : '#f1ead8'); P.felt(0.6); }, { ppu: 80, contact: null, folds: [], shadow: false, edgeWidth: 0.02 });
      m.castShadow = false; S.g.add(m);
      S.scraps.push({ m, k: i % 3, dx: 4 + r() * 4, dy: (r() - 0.5) * 3, dz: (r() - 0.3) * 3, spin: (r() - 0.5) * 14, d: r() * 0.25 });
    }
  }
}

// ------------------------------------------------------------------------------------------------ ALFA CENTAURI
const ALFA = system('alpha');
{
  const S = ALFA;
  floorSheet(S, 'sand', { seed: 23 });
  S.back = backdrop(S, { bands: ['#f2d8a4', '#ebbd7c', '#e0a060', '#cf844a'], star: '#6a3a1a', line: '#8a5a2a' }, { seed: 34 });
  S.night = backdrop(S, { bands: ['#3a4064', '#454870', '#56527a', '#6a5a7e'], star: '#f1e2bf', line: '#b8a6c8' }, { z: -12.0, seed: 35 });
  S.sunA = sunStalk(S, 2.6, 7.4, { rays: '#e09a2c', ring: '#efb540', disc: '#f5cc58', core: '#f9df88', hot: '#fcecbc' }, { x: -5.0, z: -9.0, rays: 16 });
  S.sunB = sunStalk(S, 1.8, 6.6, { rays: '#cc5e22', ring: '#e07a32', disc: '#ec9446', core: '#f4b26a', hot: '#f9d29a' }, { x: 3.4, z: -10.2, rays: 13 });
  S.dunes = hills(S, [
    { w: 30, h: 3.4, z: -7.0, x: 0, bumps: 3, cols: { c0: '#d79a58', c1: '#e3b06c', c2: '#edc684', mark: '#a8682e' } },
    { w: 11, h: 2.0, z: -3.0, x: -6.5, cols: { c0: '#dba462', c1: '#e8bc7c', c2: '#f0cf94', mark: '#a8682e' } },
    { w: 9, h: 1.7, z: -2.4, x: 7.0, cols: { c0: '#d1914e', c1: '#dfa866', c2: '#ebc07e', mark: '#a0622a' } },
    { w: 14, h: 2.2, z: 4.6, x: -1, cols: { c0: '#c9874a', c1: '#d89e5e', c2: '#e6b676', mark: '#94582a' }, effects: 0 },
  ], { seed: 81 });
  S.rocks = rocks(S, 5, { base: '#a8724a', dark: '#73462a', light: '#d29e70', accent: '#e9c06a' }, { x0: -6, x1: 6, z0: -1, z1: 5 }, { seed: 82 });
  S.cacti = [];
  {
    const r = R(83);
    for (const [x, z] of [[-3.0, -4.6], [-6.8, 0.2], [5.2, -4.2], [0.2, 1.8], [-1.6, -1.2]]) {
      const hg = 1.6 + r() * 1.2;
      const g = (gg) => { P2.fillLimb(gg, 0, 0, 0, hg * 0.5, 0, hg, 0.55, 0.4); P2.fillLimb(gg, 0, hg * 0.45, 0.5, hg * 0.4, 0.55, hg * 0.75, 0.3, 0.25); P2.fillLimb(gg, 0, hg * 0.3, -0.5, hg * 0.3, -0.5, hg * 0.6, 0.28, 0.22); };
      const pts = P2.shape.fromDrawing(g, { w: 2, h: hg + 0.3 });
      const m = crossCard(pts, { paint: (P) => { P.fill('#7d8c4a'); P.layer((gg) => g(gg), '#93a35a', { depth: 0.8 }); P.marks('tick', { color: '#f1e2bf', alpha: 0.7, size: 0.08, width: 1.6 }); A.hatch(P, A.circlePath(0.4, hg * 0.4, hg * 0.5), { gap: 4, alpha: 0.35 }); P.layer((gg) => { gg.beginPath(); gg.arc(0, hg, 0.18, 0, 7); gg.fill(); }, '#e0603a', { depth: 0.5 }); P.felt(0.6); }, paper, pxPerUnit: 56, seed: SEED++, edgeWidth: 0.05 });
      const h = stand(m, S.g, { x, z, yaw: r() * 0.8, sway: 0.03 }); S.hs.push(h); S.cacti.push(h);
    }
  }
}

// ------------------------------------------------------------------------------------------------ TRAPPIST-1
const TRAP = system('trappist');
{
  const S = TRAP;
  floorSheet(S, 'salmon', { seed: 24 });
  S.back = backdrop(S, { bands: ['#f2c6ac', '#eaac94', '#dc9088', '#c27886'], star: '#5a3366', line: '#7a4a7a' }, { seed: 36 });
  S.star = sunStalk(S, 2.0, 5.2, { rays: '#9a3226', ring: '#b24430', disc: '#c45a38', core: '#d27448', hot: '#e09a68' }, { x: -0.6, z: -11.5, rays: 12, depth: 0.18 });
  const pc = [
    { R: 2.3, x: -5.2, y: 13.2, z: -8.5, base: '#7b5a8c', dark: '#4e3462', light: '#b096bc', bands: [{ y: 0.3, h: 0.12, c: '#9a78a8' }, { y: -0.3, h: 0.1, c: '#664a7a' }] },
    { R: 1.6, x: 5.0, y: 12.6, z: -9.5, base: '#4f8a86', dark: '#2e5a5a', light: '#8cc0b6', bands: [{ y: 0.1, h: 0.18, c: '#5f9e94' }] },
    { R: 1.15, x: -1.8, y: 15.6, z: -7.0, base: '#c8924a', dark: '#8a5a2a', light: '#ecc488', craters: 4 },
    { R: 2.7, x: 3.2, y: 17.2, z: -12.0, base: '#c46a6a', dark: '#863e44', light: '#e8a49a', bands: [{ y: 0.4, h: 0.1, c: '#a85458' }, { y: -0.05, h: 0.16, c: '#d8867a' }, { y: -0.5, h: 0.08, c: '#9a4a50' }] },
    { R: 0.95, x: -3.4, y: 10.4, z: -3.5, base: '#5d6a8c', dark: '#38425e', light: '#97a4c4', craters: 3 },
    { R: 1.5, x: 5.6, y: 8.6, z: -5.2, base: '#d8b07a', dark: '#9a7044', light: '#f4d8a8', bands: [{ y: 0.2, h: 0.1, c: '#c49460' }] },
  ];
  S.planets = pc.map((p, i) => {
    const m = card(A.circle(p.R), A.paintPlanet(p.R, { ...p, ink: '#2b1d26' }), { ppu: 54, contact: null, folds: [] });
    return hanger(S, m, { x: p.x, y: p.y, z: p.z, top: p.R, drop: 18, seed: 300 + i });
  });
  S.green = plants(S, 8, { leaf: '#6f9a52', leaf2: '#557f42', vein: '#c8d87a', stem: '#7a5034' }, { x0: -7, x1: 6.5, z0: -6, z1: 3.5 }, { seed: 91, hh: [1.6, 2.8] });
  S.black = plants(S, 8, { leaf: '#2e282c', leaf2: '#1f1a1f', vein: '#8a5a7a', stem: '#3a2a30', ink: '#6a4a5a' }, { x0: -7, x1: 6.5, z0: -6, z1: 3.5 }, { seed: 91, hh: [1.6, 2.8] });
  S.rocks = rocks(S, 5, { base: '#8a6a86', dark: '#5a4058', light: '#b896b0', accent: '#e0a090' }, { x0: -6.5, x1: 6, z0: 0.5, z1: 6 }, { seed: 92 });
}

// ------------------------------------------------------------------------------------------------ SIRIUS A
const SIRI = system('sirius');
{
  const S = SIRI;
  floorSheet(S, 'frost', { seed: 25 });
  S.back = backdrop(S, { bands: ['#e2ebf0', '#cbdbe7', '#adc5da', '#93afcc'], star: '#2c4466', line: '#4a6a8a' }, { seed: 37 });
  // swell rings behind the star: each pops up bigger (the star swells)
  S.rings = [];
  const ringCols = ['#cfe0f0', '#ece4cc', '#f0c88c', '#e8925e'];
  [6.6, 7.6, 8.7, 9.9].forEach((rr, i) => {
    const CY = 8.6;
    const pts = rr < 8.2 ? A.discOnStalk(rr, CY - rr, { w: 0.7 }) : clipBelow(A.circle(rr, { cy: CY, n: 140 }).map(([x, y]) => [x, -y]), 0).map(([x, y]) => [x, -y]);
    const m = card(pts, (P) => { P.fill(ringCols[i]); P.layer(A.circlePath(0, CY, rr * 0.86), A.CREAM, { depth: 1, alpha: 0.3 }); A.rings(P, 0, CY, rr * 0.9, rr * 0.98, { n: 3, alpha: 0.3 }); A.hatch(P, A.circlePath(rr * 0.25, CY - rr * 0.2, rr * 0.8), { gap: 4, alpha: 0.18 }); P.felt(0.7); }, { ppu: 12, effects: 0, contact: null });
    const h = stand(m, S.g, { x: -3.2, z: -12.2 - 0.38 * i, w: 8, sway: 0.004, rock: 0.002 }); S.hs.push(h); S.rings.push(h);
  });
  S.star = sunStalk(S, 5.6, 3.0, { rays: '#9cc0e6', ring: '#bcd4ee', disc: '#dce8f4', core: '#f1f2ea', hot: '#fbf8ee', ink: '#22344e' }, { x: -3.2, z: -11.0, rays: 22, depth: 0.14, ppu: 30 });
  S.ice = shards(S, 10, { a: '#e6f0f4', b: '#a9c4d8', edge: '#ffffff', ink: '#2c4460' }, { x0: -7.5, x1: 7, z0: -6, z1: 3 }, { seed: 101, hh: [1.4, 3.2] });
  S.rocks = rocks(S, 4, { base: '#b8c8d6', dark: '#7a92aa', light: '#e8f0f2', accent: null }, { x0: -6, x1: 6, z0: 1, z1: 6 }, { seed: 102 });
  // the paper clock: a face on a stalk + two hands that spin
  {
    const Rc = 1.35, hg = 3.0;
    const face = card(A.discOnStalk(Rc, hg, { w: 0.34 }), A.paintClock({ rim: '#b5552e', face: '#f3e7cc', accent: '#cfe0f0' }), { ppu: 80 });
    const mk = (len, wd, col) => { const m = card([[-wd / 2, -0.15], [wd / 2, -0.15], [wd * 0.3, len], [0, len + 0.12], [-wd * 0.3, len]], (P) => { P.fill(col); P.felt(0.5); }, { ppu: 90, contact: null, folds: [], edgeWidth: 0.02 }); m.position.set(0, hg + Rc, 0.07); return m; };
    const hHour = mk(Rc * 0.5, 0.2, A.INK), hMin = mk(Rc * 0.75, 0.14, '#7a2a1c');
    hMin.position.z = 0.1;
    const g = new THREE.Group(); g.add(face, hHour, hMin);
    S.clock = stand(g, S.g, { x: -4.4, z: -2.6, sway: 0.03 }); S.hs.push(S.clock);
    S.hands = [hHour, hMin];
  }
}

// ================================================================================================ the Earth
const EARTH = (() => {
  const circ = A.circle(ER, { n: 120 });
  const backPaint = A.paintEarth(ER, 'locked');
  const left = makeCard(circ, { paint: A.paintEarth(ER, 'home'), paper, pxPerUnit: 84, seed: 777, back: backPaint, backRes: 1, geomPts: clipHalf(circ, -1), folds: [], contact: null, edgeWidth: 0.07, thickness: 0.09 });
  const right = makeCard(circ, { materials: left.material, geomPts: clipHalf(circ, 1), thickness: 0.09 });
  left.castShadow = right.castShadow = true;
  const fold = new THREE.Group(); fold.add(right);
  const g = new THREE.Group(); g.add(left, fold); scene.add(g);
  const th = thread('#b3261e', 0.045); scene.add(th);
  return { g, fold, th };
})();
/** Earth pose: { pos, rz, ry, rx, fold, anchor } for film time t. */
const EP = { pos: new THREE.Vector3(), anchor: new THREE.Vector3(), rz: 0, ry: 0, rx: 0, fold: 0, vis: true };
function seated(phi, lift) { // tilt about the hinge at the Earth's lowest point (on the stand's tab)
  return new THREE.Vector3(STAND.x - Math.sin(phi) * ER, STAND.y + 0.35 + lift + Math.cos(phi) * ER, STAND.z + 0.25);
}
function hookEarth(u) { // u = t (0..3) or t - T (-1..0): continuous across the loop
  const PHI0 = -0.4, LIFT0 = 0.3;
  if (u < 0) {
    const k = smoother(-1.0, 0, u);
    const phi = PHI0 * k + Math.sin(u * 18) * 0.03 * k, lift = LIFT0 * k;
    return { pos: seated(phi, lift), rz: phi, ry: 0, anchorDx: 2.2 * k, vis: true };
  }
  if (u < 0.85) {
    const jerk = Math.sin(u * 16) * 0.05 * (1 - u / 0.85) + Math.max(0, Math.sin(u * 7.5)) * 0.06;
    const phi = PHI0 - 0.18 * sstep(0, 0.85, u) - jerk, lift = LIFT0 + 0.35 * sstep(0, 0.85, u);
    return { pos: seated(phi, lift), rz: phi, ry: 0, anchorDx: 2.2 + u * 0.6, vis: true };
  }
  const v = u - 0.85, k = v * v;
  const p0 = seated(PHI0 - 0.18, LIFT0 + 0.35);
  const pos = p0.clone().add(new THREE.Vector3(1.8 * v + 0.6 * k, 9 * k + 2.2 * v, 0));
  return { pos, rz: PHI0 - 0.18 + v * 1.6, ry: v * 2.4, anchorDx: 2.8 + v * 3, vis: pos.y < 34 };
}
function enterSwing(t, t0, rest) { // swings in from the right on its thread, a damped pendulum
  const tau = t - t0;
  const dx = 9.0 * Math.exp(-3.2 * tau) * Math.cos(4.6 * tau + 0.0);
  const pos = rest.clone().add(new THREE.Vector3(dx, 0.07 * dx * dx, 0));
  return { pos, rz: -dx * 0.05, ry: 0 };
}
function exitYank(t, t1, base) { // yanked up and left by the thread before the page turns
  const tau = Math.max(0, t - (t1 - 0.5)), k = tau * tau;
  return base.clone().add(new THREE.Vector3(-26 * k, 22 * k, 0));
}
const REST = { proxima: new THREE.Vector3(2.4, 6.8, -1.4), alpha: new THREE.Vector3(2.0, 6.6, -1.0), trappist: new THREE.Vector3(1.6, 6.3, -0.4), sirius: new THREE.Vector3(2.3, 6.3, -1.0) };
function earthPose(t) {
  EP.fold = 0; EP.rx = 0; EP.vis = true;
  let o;
  if (t < 3.0) { o = hookEarth(t); EP.vis = o.vis; }
  else if (t >= T - 1.0) { o = hookEarth(t - T); }
  else if (t < 9.0) {
    const S = PROX.star.center;
    o = enterSwing(t, 3.0, REST.proxima);
    // closer to the star, then one fast lap round it ("a year lasts 11 days")
    const near = new THREE.Vector3(S.x + 4.0, 7.2, S.z + 1.8);
    const kc = smoother(4.0, 4.7, t);
    o.pos.lerp(near, kc);
    if (t > 4.7 && t < 5.65) {
      const a = (t - 4.7) / 0.95 * Math.PI * 2, rad = Math.hypot(near.x - S.x, near.z - S.z), a0 = Math.atan2(near.z - S.z, near.x - S.x);
      o.pos.set(S.x + Math.cos(a0 - a) * rad, 7.2 + Math.sin(a) * 0.3, S.z + Math.sin(a0 - a) * rad);
    }
    o.ry = Math.PI * clamp01(riseC(t - 5.75, 11, 0.6));
    // flares push it
    for (const tf of [6.55, 7.35, 8.05]) { const d = t - tf; if (d > 0) o.pos.x += 0.45 * Math.exp(-d * 4) * Math.sin(Math.min(d * 9, Math.PI)); }
    o.pos.copy(exitYank(t, 9.0, o.pos)); EP.vis = t < 8.95;
  } else if (t < 14.4) { o = enterSwing(t, 9.0, REST.alpha); o.pos.copy(exitYank(t, 14.4, o.pos)); EP.vis = t < 14.35; }
  else if (t < 20.4) {
    o = enterSwing(t, 14.4, REST.trappist);
    const d = t - 19.2; if (d > 0) o.pos.y += 0.5 * Math.exp(-d * 6) * Math.sin(d * 30);   // the "PERA, OI?" jolt
    o.pos.copy(exitYank(t, 20.4, o.pos)); EP.vis = t < 20.35;
  } else if (t < 25.8) {
    o = enterSwing(t, 20.4, REST.sirius);
    EP.fold = clamp01(riseC(t - 24.55, 9, 0.62));
    if (t > 24.95) {     // folded, it drops to the floor with a dry knock
      const v = t - 24.95, land = 0.38, fallT = Math.sqrt((REST.sirius.y - 1.2 - land) / 30);
      const k = Math.min(1, v / fallT);
      o.pos.y = lerp(REST.sirius.y, land + 1.2, k * k);
      EP.rx = -Math.PI / 2 * smoother(0, fallT, v) * 0.96;
      if (v > fallT) { const b = v - fallT; o.pos.y = land + 1.2 + 0.25 * Math.exp(-b * 10) * Math.abs(Math.sin(b * 18)); }
      o.pos.y -= 1.2 * Math.sin(-EP.rx);   // lying flat: the disc's centre comes down with it
      o.pos.y = Math.max(o.pos.y, 0.2);
    }
  } else { // the return: pulled back home by the red thread, onto its stand
    const seat = seated(0, 0);
    const k = smoother(25.8, 26.85, t);
    const from = new THREE.Vector3(-10, 15, -1.2);
    const pos = new THREE.Vector3().lerpVectors(from, seat, k);
    pos.y += Math.sin(k * Math.PI) * 2.0;
    const b = t - 26.85; if (b > 0) pos.y += 0.22 * Math.exp(-b * 9) * Math.abs(Math.sin(b * 20));
    o = { pos, rz: (1 - k) * 0.6, ry: 0 };
  }
  EP.pos.copy(o.pos); EP.rz = o.rz; EP.ry = o.ry ?? 0;
  EP.anchor.set(o.pos.x + (o.anchorDx ?? 0) + Math.sin(o.rz) * 6, 40, o.pos.z);
  return EP;
}
function updateEarth(t) {
  const e = earthPose(t);
  EARTH.g.position.copy(e.pos);
  EARTH.g.rotation.set(e.rx, e.ry, e.rz, 'YXZ');
  EARTH.fold.rotation.y = -e.fold * Math.PI * 0.94;
  EARTH.g.visible = e.vis;
  // the thread leaves from the top of the disc
  _a.set(0, ER, 0).applyEuler(EARTH.g.rotation).add(e.pos);
  const slack = t > 24.95 && t < 25.8;
  _b.copy(e.anchor); if (slack) _b.set(e.pos.x + 1.5, 40, e.pos.z);
  setThread(EARTH.th, _a, _b);
  EARTH.th.visible = e.vis;
}

// ================================================================================================ common planes: clouds, front debris, dust, comets
const COMMON = new THREE.Group(); scene.add(COMMON);
const CLOUDS = [];
{
  const r = R(201);
  const spots = [[-9, 3.2, 8.5, 2.6], [1, 2.6, 9.5, 2.9], [10, 3.6, 7.5, 2.4], [-6.5, 16.5, -1.5, 1.6], [7.5, 17.5, -2.5, 1.5]];
  spots.forEach(([x0, y, z, wd], i) => {
    const pts = P2.shape.radial(r, { cx: 0, cy: 0, rx: wd, ry: wd * 0.42, lobes: 7, depth: 0.2 });
    const m = card(pts, A.paintCloud({ c0: '#efe4ce', c1: '#f8f0e0' }), { ppu: 34, contact: null, folds: [] });
    m.castShadow = i >= 3;
    const th = thread('#6a5442', 0.02); COMMON.add(m, th);
    CLOUDS.push({ m, th, x0, y, z, top: wd * 0.42, ph: r() * 6.28, speed: (i % 2 ? 1 : -1) * (i >= 3 ? 0.5 : 1) });
  });
}
const FRONT = [];
{
  const r = R(211);
  const cols = ['#e9b84a', '#c2412d', '#efe2c4', '#c79f6b', '#26385a'];
  for (let i = 0; i < 6; i++) {
    const big = i < 2, s = big ? 1.0 + r() * 0.5 : 0.45 + r() * 0.35;
    const pts = big ? A.star5(s, { inner: 0.5 }) : [[-s, -s * 0.5], [s, -s * 0.7], [s * 0.8, s * 0.6], [-s * 0.7, s * 0.8]];
    const c = cols[i % cols.length];
    const m = card(pts, (P) => { P.fill(c); P.layer(A.circlePath(0, 0, s * 0.35), A.CREAM, { depth: 0.6, alpha: 0.6 }); P.felt(0.6); }, { ppu: 20, effects: 0, contact: null, folds: [], shadow: false });
    m.castShadow = false; COMMON.add(m);
    const low = i % 2 === 0;
    FRONT.push({ m, x0: -9 + r() * 18, y: low ? 6.5 + r() * 2.5 : 4.5 + r() * 1.5, z: 16 + r() * 5, ph: r() * 6.28, spin: (r() - 0.5) * 0.6, speed: (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.8) });
  }
}
const DUST = (() => {
  const n = 170, geo = new THREE.PlaneGeometry(0.16, 0.16);
  const mat = paperMaterial({ color: '#ffffff' });
  const m = new THREE.InstancedMesh(geo, mat, n);
  m.castShadow = false; m.receiveShadow = false;
  const r = R(221), cols = ['#f3e7cc', '#e9b84a', '#e0a07a', '#cfe0f0', '#f6efe0'];
  const d = [];
  for (let i = 0; i < n; i++) { d.push({ x: -11 + r() * 22, y: 0.8 + r() * 18, z: -11 + r() * 22, ph: r() * 6.28, s: 0.6 + r() * 1.1, sp: 0.3 + r() * 0.6 }); m.setColorAt(i, new THREE.Color(cols[i % cols.length])); }
  COMMON.add(m);
  return { m, d, o: new THREE.Object3D() };
})();
const COMETS = [];
{
  const r = R(231);
  for (let i = 0; i < 2; i++) {
    const pts = []; const hr = 0.42;
    for (let k = 0; k <= 30; k++) { const a = Math.PI / 2 + (k / 30) * Math.PI; pts.push([Math.cos(a) * hr, Math.sin(a) * hr]); }
    pts.push([4.2, -0.08], [4.6, 0], [4.2, 0.08]);
    const m = card(pts, (P) => { P.fill('#e9c46a'); P.layer((g) => { g.beginPath(); g.moveTo(0, -0.2); g.lineTo(4.2, 0); g.lineTo(0, 0.2); g.fill(); }, '#f6e2a8', { depth: 0.5 }); P.layer(A.circlePath(0, 0, hr * 0.65), '#fbf0cc', { depth: 0.5 }); A.hatch(P, (() => { const p = new Path2D(); p.rect(0, -0.5, 5, 0.5); return p; })(), { gap: 3.5, alpha: 0.35 }); P.felt(0.5); }, { ppu: 60, contact: null, folds: [], shadow: false });
    m.castShadow = false; COMMON.add(m); COMETS.push(m);
  }
}
const COMET_TIMES = [[0.2, 2.0], [4.4, 6.2], [10.0, 11.8], [15.0, 16.8], [21.2, 23.0], [27.2, 29.0], [31.0, 32.8]];
const CLOUD_TINT = { home: '#ffffff', proxima: '#ffd2c0', alpha: '#ffe6c0', trappist: '#ffd0d0', sirius: '#dbe8ff' };
function updateCommon(t, sys) {
  const tint = new THREE.Color(CLOUD_TINT[sys]);
  for (const c of CLOUDS) {
    const span = 28, x = ((c.x0 + c.speed * (span / T) * t + 14) % span + span) % span - 14;
    const y = c.y + per(t, 4.2, c.ph) * 0.3;
    c.m.position.set(x, y, c.z); c.m.rotation.z = per(t, 3.4, c.ph) * 0.05; c.m.rotation.y = per(t, 5.6, c.ph) * 0.15;
    for (const mt of c.m.material) mt.color.copy(tint);
    _a.set(x, y + c.top, c.z); _b.set(x, 40, c.z); setThread(c.th, _a, _b);
  }
  for (const f of FRONT) {
    const span = 30, x = ((f.x0 + f.speed * (span / T) * t + 15) % span + span) % span - 15;
    f.m.position.set(x, f.y + per(t, 5.6, f.ph) * 0.5, f.z);
    f.m.rotation.set(per(t, 6.7, f.ph) * 0.3, per(t, 4.8, f.ph) * 0.5, f.ph + (2 * Math.PI * Math.round(f.spin * 4) * t) / T);
  }
  for (let i = 0; i < DUST.d.length; i++) {
    const d = DUST.d[i], o = DUST.o;
    o.position.set(d.x + per(t, 7 + d.sp * 3, d.ph) * 0.6, d.y + per(t, 5 + d.sp * 2, d.ph + 1) * 0.5, d.z + per(t, 9, d.ph + 2) * 0.4);
    o.rotation.set(d.ph + per(t, 3.3, d.ph) * 1.5, d.ph * 2 + per(t, 4.1, d.ph) * 1.5, 0);
    o.scale.setScalar(d.s); o.updateMatrix(); DUST.m.setMatrixAt(i, o.matrix);
  }
  DUST.m.instanceMatrix.needsUpdate = true;
  COMETS.forEach((m, i) => {
    m.visible = false;
    for (let k = i; k < COMET_TIMES.length; k += 2) {
      const [a, b] = COMET_TIMES[k];
      if (t >= a && t <= b) { const u = (t - a) / (b - a); m.visible = true; m.position.set(lerp(12, -12, u), 14 - u * 3 + i * 2, -9.5 + i * 2); m.rotation.set(0, 0, 0.12); }
    }
  });
}

// ================================================================================================ the page turn (a big page sweeping past the lens)
const PAGE = (() => {
  const pts = [[0, -2.4], [3.4, -2.4], [3.4, 2.4], [0, 2.4]];
  const m = card(pts, (P) => { P.fill('#ecdcb8'); P.layer((g) => { g.fillRect(0.2, -2.2, 3.0, 4.4); }, '#f3e7cc', { depth: 2 }); P.draw((g) => { g.strokeStyle = A.INK; g.globalAlpha = 0.3; g.lineWidth = 2 * P.px; for (let k = 0; k < 7; k++) { g.beginPath(); g.arc(1.7, -2.6, 0.8 + k * 0.45, 0, Math.PI); g.stroke(); } }); P.felt(0.9); }, { ppu: 140, contact: null, folds: ['left'], back: (P) => { P.fill('#d9c49a'); P.felt(0.9); }, shadow: false, effects: 1 });
  m.castShadow = false; m.receiveShadow = false;
  const hinge = new THREE.Group(); hinge.add(m); hinge.position.set(-1.05, 0, -6.2);
  camera.add(hinge);
  return { hinge, m };
})();
function updatePage(t) {
  let on = false;
  for (const tc of TURNS) {
    const u = (t - (tc - 0.32)) / 0.64;
    if (u >= 0 && u <= 1) { on = true; const e = smoother(0, 1, u); PAGE.hinge.rotation.y = lerp(1.75, -1.75, e); PAGE.hinge.rotation.z = Math.sin(u * Math.PI) * 0.05; }
  }
  PAGE.hinge.visible = on;
}

// ================================================================================================ choreography (events)
function choreo() {
  // HOME: up at the start (hook), down at the first turn, up again for the return; life rises only on the return
  const base = HOME.hs.filter((h) => !HOME.life.includes(h));
  snap(base, -20, 1); snap(HOME.life, -20, 0);
  snap(HOME.hs, 3.0, 0);
  HOME.back.ev.push([25.86, 1]); cue(25.86, 'flap', { size: 1 });
  HOME.sun.ev.push([26.05, 1]);
  openAll(base.filter((h) => h !== HOME.back && h !== HOME.sun), 26.15, 0.035, { size: 0.5 });
  openAll(HOME.hills, 26.75, 0.12, { size: 0.8 });
  openAll(HOME.trees, 27.05, 0.06, { size: 0.5 });
  openAll([...HOME.flowers, ...HOME.cloudSticks], 27.55, 0.04, { size: 0.35 });
  closeAll(HOME.life, 32.35, 0.03, { sound: true });
  // PROXIMA
  const P = PROX;
  snap(P.hs, -20, 0);
  P.backL.ev.push([3.04, 1]); P.backR.ev.push([3.12, 1]); cue(3.06, 'flap', { size: 1 });
  P.star.ev.push([3.35, 1]); cue(3.4, 'flap', { size: 0.6 });
  openAll(P.rocks, 3.65, 0.06, { sound: false });
  openAll([...P.ember, ...P.flames], 5.95, 0.045, { size: 0.6 });
  openAll([...P.ice, ...P.iceRocks], 6.2, 0.04, { size: 0.5 });
  [6.55, 7.35, 8.05].forEach((tf, i) => { P.flares[i].ev.push([tf, 1], [tf + 0.75, 0]); cue(tf, 'flare'); });
  // ALFA
  const Al = ALFA;
  snap(Al.hs, -20, 0);
  Al.back.ev.push([9.04, 1]); cue(9.06, 'flap', { size: 1 });
  Al.sunA.ev.push([9.3, 1]); Al.sunB.ev.push([9.48, 1]); cue(9.35, 'flap', { size: 0.7 });
  openAll([...Al.dunes], 9.6, 0.08, { sound: false });
  openAll([...Al.rocks, ...Al.cacti], 9.95, 0.04, { size: 0.45 });
  Al.night.ev.push([12.0, 1]); cue(12.0, 'flap', { size: 1 });
  // TRAPPIST
  const Tp = TRAP;
  snap(Tp.hs, -20, 0);
  Tp.back.ev.push([14.44, 1]); cue(14.46, 'flap', { size: 1 });
  Tp.star.ev.push([14.62, 1]);
  Tp.planets.forEach((h, i) => h.ev.push([14.75 + i * 0.13, 1]));
  cue(14.78, 'drop'); cue(15.3, 'drop');
  openAll([...Tp.green, ...Tp.rocks], 15.0, 0.04, { size: 0.5 });
  closeAll(Tp.green, 17.75, 0.03, { sound: true });
  openAll(Tp.black, 18.15, 0.04, { size: 0.55 });
  // SIRIUS
  const Si = SIRI;
  snap(Si.hs, -20, 0);
  Si.back.ev.push([20.44, 1]); cue(20.46, 'flap', { size: 1 });
  Si.star.ev.push([20.62, 1]); cue(20.66, 'flap', { size: 0.9 });
  openAll([...Si.ice, ...Si.rocks], 20.85, 0.035, { sound: false });
  Si.clock.ev.push([21.05, 1]); cue(21.1, 'flap', { size: 0.4 });
  Si.rings.forEach((h, i) => h.ev.push([23.0 + i * 0.22, 1]));
  cue(23.0, 'boom');
  // the Earth
  cue(0.85, 'rip'); cue(0.9, 'whoosh');
  for (const tc of TURNS) { cue(tc - 0.35, 'turn'); cue(tc - 0.5, 'whoosh', { soft: 1 }); }
  cue(5.75, 'spin');
  cue(4.7, 'swoosh');
  cue(24.55, 'fold'); cue(25.27, 'thud');
  cue(26.85, 'click');
  cue(19.2, 'impact');
  cue(21.4, 'ticks', { dur: 2.0 });
  cue(27.8, 'silence', { dur: 0.5 });
  cue(28.3, 'land');
  // counter ticks while it counts
  for (const [a, b] of [[3.1, 3.9], [9.1, 9.7], [14.5, 15.4], [20.5, 21.2], [25.9, 26.8]]) cue(a, 'count', { dur: b - a });
}
choreo();
for (const h of HANDLES) { h.ev.sort((a, b) => a[0] - b[0]); h.baseY = h.yawG.position.y; }
for (const S of Object.values(SYS)) for (const hh of S.hang || []) hh.ev.sort((a, b) => a[0] - b[0]);
AUDIO.sort((a, b) => a.t - b.t);

// ================================================================================================ moods (light per system)
const MOODS = {
  home: { key: '#ffe0b0', ki: 3.0, dir: [-0.75, 0.85, 0.5], k2: 0, fill: '#f2dcc2', fi: 0.85, sky: '#fff0da', skyG: '#b39a78', si: 0.45, leak: '#a8602a', exp: 0.84, tint: [1.03, 0.99, 0.97], ao: '#5a3214', sh: '#3a200c', haze: '#d8bf8e' },
  proxima: { key: '#ff9a66', ki: 2.7, dir: [-0.85, 0.6, 0.35], k2: 0, fill: '#b9c6dc', fi: 0.8, sky: '#ffd8c4', skyG: '#6a3a30', si: 0.4, leak: '#9a3018', exp: 0.86, tint: [1.04, 0.97, 0.97], ao: '#4a1a10', sh: '#3a120c', haze: '#d89a7a' },
  alpha: { key: '#ffd884', ki: 2.3, dir: [-0.7, 0.75, 0.45], k2: 1.7, k2c: '#ff9a4a', k2dir: [0.8, 0.6, 0.35], fill: '#f2d8b8', fi: 0.6, sky: '#ffe8c4', skyG: '#a07448', si: 0.4, leak: '#b0602a', exp: 0.84, tint: [1.04, 0.99, 0.95], ao: '#5a3214', sh: '#3a200c', haze: '#e0b47a' },
  night: { key: '#ffd884', ki: 0.0, dir: [-0.7, 0.75, 0.45], k2: 2.2, k2c: '#ff9248', k2dir: [0.8, 0.55, 0.35], fill: '#8a90c0', fi: 0.55, sky: '#a8a8d8', skyG: '#3a3050', si: 0.5, leak: '#5a3a6a', exp: 0.9, tint: [0.99, 0.97, 1.03], ao: '#2a1a3a', sh: '#1e1830', haze: '#6a6a90' },
  trappist: { key: '#ffb49a', ki: 1.8, dir: [-0.35, 0.8, 0.35], k2: 0, fill: '#dcb0cc', fi: 0.75, sky: '#ffd4c4', skyG: '#8a5a6a', si: 0.6, leak: '#7a3a6a', exp: 0.98, tint: [1.03, 0.97, 1.0], ao: '#3a1a34', sh: '#2a1226', haze: '#d4908a' },
  sirius: { key: '#d6e8ff', ki: 3.3, dir: [-0.65, 0.8, 0.4], k2: 0, fill: '#a9c4f0', fi: 0.85, sky: '#e6f0ff', skyG: '#7d90aa', si: 0.5, leak: '#2c4f8a', exp: 0.82, tint: [0.96, 1.0, 1.05], ao: '#1a2a4a', sh: '#14203a', haze: '#a8c0d8' },
};
const _c1 = new THREE.Color(), _c2 = new THREE.Color();
const mixC = (a, b, k) => _c1.set(a).lerp(_c2.set(b), k).clone();
function applyMood(a, b, k) {
  const A_ = MOODS[a], B = MOODS[b];
  const mx = (p) => lerp(A_[p], B[p], k);
  L.key.color.copy(mixC(A_.key, B.key, k)); L.key.intensity = mx('ki');
  const dir = new THREE.Vector3(...A_.dir).lerp(new THREE.Vector3(...B.dir), k).normalize();
  L.key.position.copy(TARGET).addScaledVector(dir, 90);
  key2.intensity = lerp(A_.k2 || 0, B.k2 || 0, k);
  key2.color.copy(mixC(A_.k2c || '#ff9a4a', B.k2c || '#ff9a4a', k));
  key2.position.copy(TARGET).addScaledVector(new THREE.Vector3(...(B.k2dir || A_.k2dir || [0.8, 0.6, 0.35])).normalize(), 90);
  L.fill.color.copy(mixC(A_.fill, B.fill, k)); L.fill.intensity = mx('fi');
  L.sky.color.copy(mixC(A_.sky, B.sky, k)); L.sky.groundColor.copy(mixC(A_.skyG, B.skyG, k)); L.sky.intensity = mx('si');
  PAPER_LIGHT.leak.value.copy(mixC(A_.leak, B.leak, k));
  const o = post.o;
  o.exposure = mx('exp'); o.tint = [0, 1, 2].map((i) => lerp(A_.tint[i], B.tint[i], k));
  o.aoTint = '#' + mixC(A_.ao, B.ao, k).getHexString(); o.shadowTint = '#' + mixC(A_.sh, B.sh, k).getHexString(); o.haze = '#' + mixC(A_.haze, B.haze, k).getHexString();
  post.apply();
}

// ================================================================================================ camera
function hookCam(u) { // continuous over u in [-3.2, 3]: the end of the film flows into its first frame
  const lift = sstep(0.9, 2.6, u);
  return { tx: 0.8 - u * 0.12, ty: 6.0 + lift * 2.6, tz: -2.2, dist: 49 - u * 0.9, yaw: -0.07 + u * 0.022, pitch: 0.47 - u * 0.008 - lift * 0.04, roll: -0.012 + u * 0.004 };
}
const CAMS = {
  proxima: { t0: 3.0, t1: 9.0, a: { tx: 0.0, ty: 6.6, tz: -2.6, dist: 52, yaw: 0.09, pitch: 0.46, roll: 0.015 }, b: { tx: -0.6, ty: 6.8, tz: -3.0, dist: 45, yaw: -0.02, pitch: 0.44, roll: -0.01 } },
  alpha: { t0: 9.0, t1: 14.4, a: { tx: 0.8, ty: 6.4, tz: -2.6, dist: 53, yaw: -0.1, pitch: 0.47, roll: -0.015 }, b: { tx: 0.3, ty: 6.8, tz: -3.2, dist: 46, yaw: 0.03, pitch: 0.43, roll: 0.012 } },
  trappist: { t0: 14.4, t1: 20.4, a: { tx: 0.3, ty: 7.6, tz: -3.0, dist: 55, yaw: 0.08, pitch: 0.43, roll: 0.012 }, b: { tx: 0.9, ty: 7.2, tz: -2.6, dist: 47, yaw: -0.05, pitch: 0.42, roll: -0.014 } },
  sirius: { t0: 20.4, t1: 25.8, a: { tx: -0.2, ty: 7.2, tz: -3.2, dist: 54, yaw: -0.08, pitch: 0.44, roll: -0.012 }, b: { tx: 0.8, ty: 5.6, tz: -2.4, dist: 46, yaw: 0.06, pitch: 0.5, roll: 0.012 } },
  ret: { t0: 25.8, t1: 30.6, a: { tx: -0.6, ty: 7.0, tz: -2.8, dist: 55, yaw: 0.1, pitch: 0.44, roll: 0.016 } },
};
function camAt(t) {
  let c;
  if (t < 3.0) c = hookCam(t);
  else if (t < 25.8) {
    const k = Object.values(CAMS).find((s) => t >= s.t0 && t < s.t1);
    const u = (t - k.t0) / (k.t1 - k.t0), e = u * 0.75 + smoother(0, 1, u) * 0.25;
    c = {}; for (const p of Object.keys(k.a)) c[p] = lerp(k.a[p], k.b[p], e);
  } else {
    const a = CAMS.ret.a, h = hookCam(t - T), k = smoother(26.0, 32.6, t);
    c = {}; for (const p of Object.keys(a)) c[p] = lerp(a[p], h[p], k);
  }
  // a breathing handheld drift (periodic over the loop) and shakes on the impacts
  c.tx += per(t, 6.7, 0.3) * 0.12; c.ty += per(t, 5.3, 1.1) * 0.1; c.roll += per(t, 8.4, 2.0) * 0.006;
  for (const [ts, amp] of [[19.2, 0.35], [23.0, 0.5], [25.27, 0.22], [0.85, 0.12]]) {
    const d = t - ts; if (d > 0 && d < 0.8) { const e = Math.exp(-d * 6) * amp; c.tx += Math.sin(d * 63) * e; c.ty += Math.sin(d * 51 + 1) * e; c.roll += Math.sin(d * 41) * e * 0.02; }
  }
  return c;
}
function placeCam(c) {
  const cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
  camera.position.set(c.tx + c.dist * cp * Math.sin(c.yaw), c.ty + c.dist * sp, c.tz + c.dist * cp * Math.cos(c.yaw));
  camera.up.set(0, 1, 0); camera.lookAt(c.tx, c.ty, c.tz); camera.rotateZ(c.roll);
  camera.updateMatrixWorld();
}

// ================================================================================================ per-frame update
const ORDER = ['home', 'proxima', 'alpha', 'trappist', 'sirius'];
function update(t) {
  const sys = systemAt(t);
  for (const n of ORDER) SYS[n].g.visible = n === sys;
  for (const h of HANDLES) updateStand(h, t);
  for (const S of Object.values(SYS)) for (const hh of S.hang || []) updateHanger(hh, t);
  // system specifics
  if (sys === 'proxima') {
    PROX.flares.forEach((f) => { const p = hingeP(f.ev, t, 0, 13); f.pivot.rotation.x = -Math.PI / 2 + 0.02 + (Math.PI / 2) * p; f.aim.visible = p > 0.01; });
    const ep = earthPose(t).pos;
    PROX.scraps.forEach((s) => {
      const tf = [6.55, 7.35, 8.05][s.k] + 0.12 + s.d, u = t - tf;
      s.m.visible = u > 0 && u < 1.4;
      if (s.m.visible) { s.m.position.set(ep.x + 1.6 + s.dx * u, ep.y + s.dy * u - 1.2 * u * u * 0.3, ep.z + s.dz * u); s.m.rotation.set(s.spin * u, s.spin * 0.7 * u, s.spin * 0.4 * u); }
    });
  }
  if (sys === 'alpha') {
    const sinkA = smoother(10.5, 11.5, t) * 11, sinkB = smoother(10.9, 11.9, t) * 10 - (1 - riseC(t - 12.25, 7.5) - 1) * 0 - (t > 12.25 ? 10 * riseC(t - 12.25, 7.5) : 0);
    ALFA.sunA.extraY = -sinkA; ALFA.sunB.extraY = -sinkB;
    updateStand(ALFA.sunA, t); updateStand(ALFA.sunB, t);
  }
  if (sys === 'sirius') {
    const spin = t < 21.4 ? 0 : (t < 23.4 ? Math.pow(t - 21.4, 2.2) * 9 : 9 * Math.pow(2, 2.2) + (t - 23.4) * 2);
    SIRI.hands[0].rotation.z = -spin * 0.4 - 0.6; SIRI.hands[1].rotation.z = -spin * 4.8;
  }
  updateEarth(t);
  updateCommon(t, sys);
  updatePage(t);
  // light
  const moodSys = sys === 'home' ? 'home' : sys;
  if (sys === 'alpha') applyMood('alpha', 'night', smoother(11.4, 12.4, t));
  else applyMood(moodSys, moodSys, 0);
  if (sys === 'alpha') { // the suns' light follows them down
    const a = 1 - smoother(10.6, 11.5, t), b = t < 12.25 ? 1 - smoother(11.0, 11.9, t) : clamp01(riseC(t - 12.25, 7.5));
    L.key.intensity *= Math.max(0.0, a); key2.intensity *= Math.max(0.15, b);
  }
  if (sys === 'sirius') { const s = smoother(23.0, 24.0, t); L.key.intensity *= 1 + s * 0.35; L.key.color.lerp(_c2.set('#ffe0c8'), s * 0.5); }
  const cam = camAt(t); placeCam(cam);
  post.focus.copy(EARTH.g.visible && EP.pos.y < 20 ? EP.pos : new THREE.Vector3(cam.tx, cam.ty, cam.tz));
}

// ================================================================================================ type
const TXT = {};
async function buildType() {
  await loadFonts('./fonts/');
  TXT.hook = new Ransom(['E SE A TERRA', 'MUDASSE', 'DE SOL?'], { y: 250, size: 108, seed: 11, stagger: 0.02 });
  TXT.tProx = new Ransom(['PROXIMA CENTAURI'], { y: 300, size: 64, seed: 12 });
  TXT.tAlfa = new Ransom(['ALFA CENTAURI'], { y: 300, size: 66, seed: 13 });
  TXT.tTrap = new Ransom(['TRAPPIST-1'], { y: 300, size: 72, seed: 14 });
  TXT.tSiri = new Ransom(['SIRIUS A'], { y: 300, size: 74, seed: 15 });
  TXT.tSol = new Ransom(['SISTEMA SOLAR'], { y: 300, size: 66, seed: 16 });
  TXT.pera1 = new Ransom(['PERA, OI?'], { y: 520, size: 140, seed: 17, yellow: true, stagger: 0.05 });
  TXT.soAqui = new Ransom(['SÓ AQUI', 'DEU CERTO'], { y: 330, size: 124, seed: 18, stagger: 0.06 });
  TXT.end1 = new Ransom(['EM QUAL SISTEMA', 'VOCÊ MORARIA?'], { y: 290, size: 80, seed: 19, stagger: 0.03 });
  TXT.end2 = new Ransom(['COMENTA'], { y: 560, size: 104, seed: 20, stagger: 0.05 });
  TXT.pera2 = new Ransom(['PERA, OI?'], { y: 1330, size: 112, seed: 21, yellow: true, stagger: 0.05 });
  TXT.caps = [
    [new Caption('UM ANO DURA|11 DIAS'), 3.95, 5.6],
    [new Caption('E ELA SOLTA RAJADAS'), 6.45, 7.5],
    [new Caption('QUE ARRANCAM|ATMOSFERA'), 7.6, 8.7],
    [new Caption('DOIS PÔR DO SOL|POR DIA'), 9.85, 11.9],
    [new Caption('NOITE? QUE NOITE?'), 12.35, 14.1],
    [new Caption('PLANETAS VIZINHOS'), 15.55, 16.6],
    [new Caption('MAIORES QUE A LUA'), 16.7, 17.75],
    [new Caption('AS FOLHAS|SERIAM PRETAS'), 18.0, 19.1],
    [new Caption('UM ANO DURARIA|QUASE 8 ANOS'), 21.15, 22.95],
    [new Caption('ELA MORRE ANTES'), 23.2, 24.2],
    [new Caption('DA VIDA EVOLUIR'), 24.25, 25.45],
  ];
}
const COUNT = [[3.1, 3.9, 0, 4.2], [9.1, 9.7, 4.2, 4.4], [14.5, 15.4, 4.4, 40], [20.5, 21.2, 40, 8.6], [25.9, 26.8, 8.6, 0]];
function counterValue(t) {
  let v = 0;
  for (const [a, b, f, to] of COUNT) { if (t >= a) v = t >= b ? to : lerp(f, to, smoother(a, b, t)); }
  return v;
}
function drawType(ctx, t) {
  const X = TXT;
  if (t < 3.0) X.hook.draw(ctx, t, -10, 2.45);
  if (t >= 32.7) X.hook.draw(ctx, t, 32.72, null);
  // counter
  const cv = t >= 3.08 && t < 32.5 ? Math.min(1, Math.max(0, require01(t))) : 0;
  if (cv > 0) { const ticking = COUNT.some(([a, b]) => t > a && t < b) ? Math.sin(t * 60) * 0.3 : 0; drawCounter(ctx, counterValue(t), cv, t, { ticking }); }
  X.tProx.draw(ctx, t, 3.4, 5.5); X.tAlfa.draw(ctx, t, 9.35, 11.1); X.tTrap.draw(ctx, t, 14.75, 16.3); X.tSiri.draw(ctx, t, 20.75, 22.4); X.tSol.draw(ctx, t, 26.15, 27.6);
  X.pera1.draw(ctx, t, 19.2, 20.2);
  X.soAqui.draw(ctx, t, 28.3, 30.45);
  X.end1.draw(ctx, t, 30.62, 32.55); X.end2.draw(ctx, t, 31.15, 32.6); X.pera2.draw(ctx, t, 31.5, 32.62);
  for (const [c, a, b] of X.caps) c.draw(ctx, t, a, b);
}
function require01(t) { // the counter pops in at 3.08 and out at 32.35
  const inn = clamp01(riseC(t - 3.08, 14, 0.55)), outk = t > 32.3 ? clamp01((t - 32.3) / 0.15) : 0;
  return inn * (1 - outk * outk);
}

// ================================================================================================ frame + capture hook
function renderAt(t) {
  update(t);
  post.render(t);
  octx.drawImage(glCanvas, 0, 0, W, H);
  drawType(octx, t);
}
(async () => {
  await buildType();
  renderer.compile(scene, camera);
  renderAt(0);
  const params = new URLSearchParams(location.search);
  window.__short = {
    T, FPS, NF, AUDIO, ready: true,
    frame(i, q = 0.94) { renderAt((i % NF) / FPS); return out.toDataURL('image/jpeg', q); },
    at(t, q = 0.94) { renderAt(t); return out.toDataURL('image/jpeg', q); },
    png(t) { renderAt(t); return out.toDataURL('image/png'); },
  };
  if (params.has('play')) { // live preview (not frame-accurate)
    let t0 = performance.now();
    const loop = () => { renderAt(((performance.now() - t0) / 1000) % T); requestAnimationFrame(loop); };
    loop();
  } else if (params.has('t')) renderAt(+params.get('t'));
})();
