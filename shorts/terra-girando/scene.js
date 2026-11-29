// "Por que a gente não sente a Terra girando?" - a 55 s papercraft Short (1080x1920, 30 fps).
// Built on the papercraft kit (lib/: paperkit-3d cards, paper light, the macro lens PaperPost, paper-sound flaps).
// Everything is a pure function of time t: frame(t) poses the world, the camera, the light and the lens, so a still
// at any t is exactly the video frame at t.
import * as THREE from 'three';
import * as P2 from './lib/paperkit-2d.js';
import { paperTextures, paperMaterial, makeCard, crossCard, boxFold, paperLights, enableSoftShadows, PaperPost, PAPER_LIGHT, setPrintScale, fitShadow } from './lib/paperkit-3d.js';
import { renderOffline, encodeWav16, hashSeed } from './lib/paper-sound.js';
import { FlapSpring } from './lib/paper-motion.js';

const T0 = performance.now();
const W = 1080, HGT = 1920, DUR = 55;
const D = P2.draw2;
let rnd = P2.rng(7);
const between = (a, b) => a + rnd() * (b - a);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, k) => a + (b - a) * k;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// paper hinge spring: ~12 % overshoot, a quiver, settled by ~1 s (pure function of time since the cue)
// the kit's FlapSpring (rise: snap, whip, 4.5 Hz quiver, still by ~1 s; fall: unlatch twitch, soft fall, one slap),
// baked at 240 Hz so any frame is a pure lookup
const HZ = 240;
const bakeCurve = (size, from, to, secs = 2.5) => { const f = new FlapSpring({ p: from, size }); f.set(to); const a = new Float32Array(secs * HZ + 1); a[0] = from; for (let i = 1; i < a.length; i++) a[i] = f.step(1 / HZ); return a; };
const RISE = bakeCurve(0.4, 0, 1), FALL = bakeCurve(0.4, 1, 0);
const look = (a, u) => { if (u <= 0) return a[0]; const x = u * HZ, i = Math.floor(x); if (i >= a.length - 1) return a[a.length - 1]; return a[i] + (a[i + 1] - a[i]) * (x - i); };
const spring = (t, t0) => look(RISE, t - t0);
const fall = (t, t0) => look(FALL, t - t0);
// ---- pop-up hinges: every piece is a card on a crease; a list of (time, open) events is simulated once with the
// kit's FlapSpring (size-aware, jittered), and each frame reads p(t). Rises in flat-stack order, one paper flap each.
const pops = [];
function makePop(child, { size = 0.4, flat = -Math.PI / 2 + 0.01, rest = 0, sound = true, pan = 0, gain = 1 } = {}) {
  const pivot = new THREE.Group(); pivot.add(child);
  const id = pops.length, sg = id % 2 ? 1 : -1;
  const P = { id, pivot, child, size: clamp(size, 0.12, 0.8), flat, rest, sound, pan, gain, events: [], tab: null, lock: null,
    twist: sg * 0.6 * (0.55 + ((id * 37) % 45) / 100) * (0.6 + 0.4 * clamp((size - 0.12) / 0.58, 0, 1)), jit: (((id * 7919) % 200) / 100 - 1) };
  pops.push(P); return P;
}
function bakePops() {
  const N = Math.ceil((DUR + 1) * HZ);
  for (const P of pops) {
    P.events.sort((a, b) => a[0] - b[0]);
    const start = P.events.length && P.events[0][1] === 1 ? 0 : 1;
    const f = new FlapSpring({ p: start, size: P.size, jitter: P.jit });
    P.tab = new Float32Array(N); P.lock = new Uint8Array(N);
    let e = 0;
    for (let i = 0; i < N; i++) {
      const t = i / HZ;
      while (e < P.events.length && P.events[e][0] <= t) { f.set(P.events[e][1]); e++; }
      P.tab[i] = i ? f.step(1 / HZ) : f.p; P.lock[i] = f.locked ? 1 : 0;
    }
    if (P.sound) for (const [t, o, quiet] of P.events) if (!quiet) events.push({ t, size: P.size, up: o === 1, key: P.id, pan: P.pan, distance: 0, seed: hashSeed('pop', P.id, Math.round(t * 100)) });
  }
}
function applyPops(t) {
  const x = clamp(t * HZ, 0, (DUR + 1) * HZ - 2), i = Math.floor(x), k = x - i;
  for (const P of pops) {
    const p = P.tab[i] + (P.tab[i + 1] - P.tab[i]) * k;
    P.pivot.rotation.x = P.flat + (P.rest - P.flat) * p;
    P.pivot.rotation.y = P.lock[i] && p !== 1 ? P.twist * (p - 1) : 0;
    if (P.child.userData.follow) P.child.userData.follow(clamp(p, 0, 1));
  }
}
// put obj on a pop hinge at pos (yaw ry) under parent
function popAt(obj, parent, pos, ry = 0, opts = {}) {
  const g = new THREE.Group(); g.position.copy(pos); g.rotation.y = ry; obj.position.set(0, 0, 0);
  const P = makePop(obj, opts); g.add(P.pivot); parent.add(g); g.userData.pop = P; return g;
}

// ---------------------------------------------------------------- palette (derived from the brief)
const C = {
  moss: '#6f8a4a', mossL: '#93a35e', mossD: '#4f6a3a', ochre: '#c8963e', ochreD: '#9a6a2e', cream: '#f2e6cc', wall: '#efe2c6',
  path: '#e6d3aa', orange: '#d8743a', orangeD: '#b0552a', ink: '#2b2238', navy: '#161b3e', indigo: '#2c3470', night: '#3a4a8e',
  ocean: '#3e6f8f', oceanD: '#2f5674', glow: '#ffc45a', wood: '#a8703e', woodD: '#7a4c2a', lilac: '#8f86b8', skin: '#f0d2ae',
  pants: '#3d4566', hair: '#4a2e22', teal: '#4f8a86', berry: '#c8452d',
};

// ---------------------------------------------------------------- renderer, camera, paper, light, lens
setPrintScale(1.33);
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, HGT);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.BasicShadowMap;
renderer.localClippingEnabled = true;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(C.navy);
const camera = new THREE.PerspectiveCamera(40, W / HGT, 0.3, 5000);
const paper = paperTextures(renderer, { color: '#f4ecdc', seed: 11 });
const L = paperLights(scene, { key: '#ffcf9c', keyIntensity: 3.1, fill: '#7c80c4', fillIntensity: 0.9, sky: '#c9b8e0', ground: '#6a5a4a', skyIntensity: 0.45, shadowExtent: 26, mapSize: 2048, distance: 70 });
enableSoftShadows(L.key, { softness: 0.24, maxPenumbra: 1.0 });
const post = new PaperPost(renderer, scene, camera, { exposure: 0.95 });
post.setSize(W, HGT);
post.magnify = 1.33;

let seed = 1;
const card = (pts, paint, o = {}) => makeCard(pts, { paint, paper, seed: seed++, pxPerUnit: o.ppu ?? 64, back: o.back ?? 'mirror', folds: o.folds ?? ['bottom'], thickness: o.th ?? 0.07, edgeWidth: o.ew ?? 0.05, effects: o.fx ?? 1, contact: o.contact ?? { amount: 0.1, height: 0.4 }, holes: o.holes ?? null, rimLight: o.rim ?? [-0.55, 0.83] });
const cross = (pts, paint, o = {}) => crossCard(pts, { paper, seed: seed++, paint, pxPerUnit: o.ppu ?? 56, thickness: 0.07, edgeWidth: 0.05 });
const updaters = [];
const onT = (fn) => updaters.push(fn);
const events = [];
const flap = (t, size = 0.5, up = true, pan = 0) => events.push({ t, size, up, pan, distance: 0 });
const step = (t, foot, surface = 'wood') => events.push({ kind: 'step', t, foot, surface, pan: 0 });

// text printed on a card (upright, in shape units)
function text(P, s, x, y, size, color = C.ink, align = 'center', weight = 800) {
  const { g, box } = P; const k = g.getTransform().a;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  g.font = `${weight} ${Math.round(size * k)}px Inter, 'Inter Display', sans-serif`;
  g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = color;
  g.fillText(s, (x - box.x0) * k, (box.y1 - y) * k);
  g.restore();
}
const plain = (c, k = 0.1) => (P) => { P.gradient(P2.shade(c, k), P2.shade(c, -k), 0.5); P.felt(0.5); P.innerShade(P2.shade(c, -0.55), { alpha: 0.3, blurPx: 8 }); };
const roundRect = (w, h, r = 0.2) => P2.fromDrawing((g) => D.rect(g, -w / 2, 0, w, h, r), { w: w + 0.2, h: h + 0.1 });
const circlePts = (r, n = 64, wob = 0) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; const rr = r * (1 + wob * Math.sin(a * 5 + 1.3) * 0.5 + wob * 0.5 * Math.sin(a * 11)); return [Math.cos(a) * rr, Math.sin(a) * rr]; });
const cloudPts = (w, h, lobes = 6) => P2.roughen(P2.shape.radial(rnd, { cx: 0, cy: h / 2, rx: w / 2, ry: h / 2, lobes, depth: 0.2 }), rnd);
const paintCloud = (base = '#f3ead8', shadeC = '#b9b2d6') => (P) => {
  const { box } = P;
  P.gradient(base, P2.mix(base, shadeC, 0.35), 0);
  P.layer((g) => { g.beginPath(); g.ellipse((box.x0 + box.x1) / 2 + box.w * 0.08, box.y0 + box.h * 0.32, box.w * 0.42, box.h * 0.26, 0, 0, Math.PI * 2); g.fill(); }, P2.mix(base, shadeC, 0.6), { lip: 0.6 });
  P.layer((g) => { g.beginPath(); g.ellipse((box.x0 + box.x1) / 2 - box.w * 0.12, box.y0 + box.h * 0.62, box.w * 0.22, box.h * 0.16, 0, 0, Math.PI * 2); g.fill(); }, '#fbf5e8', { lip: 0.6 });
  P.innerShade('#5a4a8a', { alpha: 0.3, blurPx: 10 });
};
const starPts = (r, inner = 0.45) => Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + (i / 10) * Math.PI * 2, rr = i % 2 ? r * inner : r; return [Math.cos(a) * rr, Math.sin(a) * rr]; });
const paintStar = (c) => (P) => { P.gradient(P2.shade(c, 0.15), P2.shade(c, -0.12), 0.6); P.layer(starPts(P.box.w * 0.26, 0.5), P2.shade(c, 0.22), { lip: 0.7 }); P.innerShade(P2.shade(c, -0.6), { alpha: 0.3, blurPx: 6 }); };

// ================================================================= THE GLOBE (world origin) =====================
const R = 60, LAT = 35 * Math.PI / 180;
const G = new THREE.Group(); scene.add(G);
{
  const geo = new THREE.IcosahedronGeometry(R, 3);
  const pos = geo.attributes.position, n = pos.count, col = new Float32Array(n * 3);
  const hash = (x, y, z) => { const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return s - Math.floor(s); };
  const land = (x, y, z) => Math.sin(x * 2.1 + 0.4) * Math.cos(y * 1.7 - 0.8) + 0.6 * Math.sin(z * 2.9 + x * 1.3) + 0.35 * Math.cos(y * 4.1 + z * 2.3) + 0.25 * Math.sin(x * 5.3 - y * 3.1);
  const cc = new THREE.Color();
  for (let i = 0; i < n; i += 3) {
    let cx = 0, cy = 0, cz = 0; for (let k = 0; k < 3; k++) { cx += pos.getX(i + k); cy += pos.getY(i + k); cz += pos.getZ(i + k); }
    const l = Math.hypot(cx, cy, cz); cx /= l; cy /= l; cz /= l;
    const v = land(cx, cy, cz), j = hash(cx, cy, cz);
    let hex;
    if (Math.abs(cy) > 0.86) hex = j < 0.5 ? '#efe6d2' : '#e2d8c4';
    else if (v > 0.05) hex = v > 0.8 ? (j < 0.5 ? C.ochre : '#d4a656') : (j < 0.33 ? C.moss : j < 0.66 ? C.mossL : '#7f9450');
    else hex = v > -0.12 ? '#5f8fa3' : (j < 0.5 ? C.ocean : C.oceanD);
    cc.set(hex);
    const tone = 0.94 + j * 0.1;
    for (let k = 0; k < 3; k++) { col[(i + k) * 3] = cc.r * tone; col[(i + k) * 3 + 1] = cc.g * tone; col[(i + k) * 3 + 2] = cc.b * tone; }
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const map = paper.map.clone(); map.repeat.set(30, 15); map.needsUpdate = true;
  const nm = paper.normalMap.clone(); nm.repeat.set(30, 15); nm.needsUpdate = true;
  const m = new THREE.Mesh(geo, paperMaterial({ color: '#ffffff', vertexColors: true, map, normalMap: nm, normalScale: 0.5 }));
  m.receiveShadow = false; m.castShadow = false; G.add(m);
  // the equator strip: a band of warm orange card glued round the middle
  const bandTex = P2.printCard(P2.shape.rect(40, 1.2), { pxPerUnit: 24, sheet: paper.sheet, paint: (P) => { P.fill(C.orange); P.marks('stripe', { color: P2.shade(C.orange, 0.25), alpha: 0.4, size: 0.4 }); } });
  const bt = new THREE.CanvasTexture(bandTex.canvas); bt.colorSpace = THREE.SRGBColorSpace; bt.wrapS = THREE.RepeatWrapping; bt.repeat.set(4, 1);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.35, R + 0.35, 2.2, 96, 1, true), paperMaterial({ color: '#ffffff', map: bt, side: THREE.DoubleSide }));
  G.add(band);
}
// paper clouds that ride round the globe, tangent to it
for (let i = 0; i < 7; i++) {
  const lon = (i / 7) * Math.PI * 2 + 0.6, lat = (i % 2 ? -1 : 1) * between(0.1, 0.7);
  const c = card(cloudPts(between(9, 14), between(4, 6)), paintCloud(), { ppu: 18, folds: [] });
  const holder = new THREE.Group();
  holder.position.set(Math.cos(lat) * Math.sin(lon) * (R + 3.5), Math.sin(lat) * (R + 3.5), Math.cos(lat) * Math.cos(lon) * (R + 3.5));
  holder.lookAt(holder.position.clone().multiplyScalar(2));
  { const CP = makePop(c, { size: 0.5, sound: i % 2 === 0 }); CP.pivot.position.y = -2; holder.add(CP.pivot); CP.events.push([8.7 + i * 0.22, 1]); }
  G.add(holder);
  if (i === 0) holder.visible = false;   // not over the town
}

// ================================================================= THE TOWN (an island on the globe) ===========
const T = new THREE.Group();
T.position.set(0, Math.sin(LAT) * (R + 0.6), Math.cos(LAT) * (R + 0.6));
T.rotation.x = Math.PI / 2 - LAT;
G.add(T);
const DISC = 21;
const pathA = P2.pathLine([[0.8, -2.2], [0.5, -6], [2, -11], [6, -16], [9, -19.5]]);   // from the bench (card y = -z) toward the edge
const pathB = P2.pathLine([[-19, -2], [-10, -1], [-3, -0.5], [0.8, -2.2], [7, -1.5], [14, 1], [19.5, 4]]);
const pathC = P2.pathLine([[0.8, 0.8], [-1, 6], [-3, 12], [-2, 19.5]]);
{
  // the printed ground: moss card, lighter and darker patches, torn cream paths, tick grass and tiny flowers
  const pts = P2.roughen(circlePts(DISC, 160, 0.02), rnd, { amp: 0.25 });
  const ground = card(pts, (P) => {
    const { g, box } = P;
    P.gradient(C.mossL, C.moss, 0.3); P.felt(0.6);
    for (let i = 0; i < 16; i++) { const x = between(-17, 17), y = between(-17, 17), r = between(1.5, 4); P.layer(P2.roughen(circlePts(r, 28, 0.1).map(([a, b]) => [a + x, b + y]), rnd), i % 2 ? P2.shade(C.moss, -0.1) : P2.shade(C.mossL, 0.08), { lip: 0.5, shadow: 0.5 }); }
    for (const pl of [pathB, pathA, pathC]) {
      P.layer((gg) => { gg.lineCap = 'round'; gg.lineJoin = 'round'; gg.lineWidth = 2.6; gg.beginPath(); pl.pts.forEach(([x, y], i) => (i ? gg.lineTo(x + (rnd() - 0.5) * 0.12, y) : gg.moveTo(x, y))); gg.stroke(); }, '#f3e8cf', { lip: 0.6, shadow: 0.6 });
      P.layer((gg) => { gg.lineCap = 'round'; gg.lineJoin = 'round'; gg.lineWidth = 2.0; gg.beginPath(); pl.pts.forEach(([x, y], i) => (i ? gg.lineTo(x, y + (rnd() - 0.5) * 0.1) : gg.moveTo(x, y))); gg.stroke(); }, C.path, { lip: 0.8, shadow: 0.8 });
    }
    P.marks('tick', { color: P2.shade(C.moss, -0.35), alpha: 0.35, size: 0.012, density: 0.7 });
    P.draw(() => { for (let i = 0; i < 260; i++) { const x = between(-19, 19), y = between(-19, 19); if (Math.hypot(x, y) > 19.5) continue; g.fillStyle = ['#f2e6cc', '#e9b44c', '#d8743a', '#c9b8e0'][i % 4]; g.beginPath(); g.arc(x, y, 0.09, 0, 7); g.fill(); } });
    P.innerShade('#2a2456', { alpha: 0.35, blurPx: 18 });
  }, { ppu: 64, folds: [], th: 0.12, contact: { amount: 0 } });
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; T.add(ground);
  // the plinth under the island: ochre strata card wrapped round
  const strata = P2.printCard(P2.shape.rect(66, 6), { pxPerUnit: 20, sheet: paper.sheet, paint: (P) => {
    P.gradient(C.ochre, C.ochreD, 0);
    for (let k = 0; k < 4; k++) P.layer(P2.roughen([[-34, 0], [34, 0], [34, 1.2 + k * 1.2], [-34, 1.3 + k * 1.1]], rnd, { amp: 0.15 }), [C.ochreD, '#b07a38', C.ochre, '#d9ab5e'][k], { lip: 0.6 });
    P.layer(P2.roughen([[-34, 4.9], [34, 4.9], [34, 6.2], [-34, 6.2]], rnd, { amp: 0.15 }), C.mossD, { lip: 0.7 });
  } });
  const st = new THREE.CanvasTexture(strata.canvas); st.colorSpace = THREE.SRGBColorSpace; st.wrapS = THREE.RepeatWrapping; st.repeat.set(2, 1);
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(DISC - 0.1, DISC + 3.5, 7, 80, 1, true), paperMaterial({ color: '#ffffff', map: st, side: THREE.DoubleSide }));
  plinth.position.y = -3.55; plinth.receiveShadow = true; T.add(plinth);
}

// ---- town pieces
const townPops = [];
const place = (obj, x, z, ry = 0, parent = T, h = 2) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
  const P = makePop(obj, { size: h / (3.3 * 3.6), pan: clamp(x / 20, -0.8, 0.8) }); P.x = x; P.z = z; g.add(P.pivot); parent.add(g); g.userData.pop = P; townPops.push(P); return g;
};
const chimneys = [];
function house(x, z, ry, { w = 5, d = 4, wallH = 3.4, roofH = 2.2, wall = C.wall, roof = C.orange, door = C.indigo, chimney = true, s = 1 } = {}) {
  const win = (P, x0, y0, ww, hh) => {
    P.layer([[x0, y0], [x0 + ww, y0], [x0 + ww, y0 + hh], [x0, y0 + hh]], C.woodD, { lip: 0.6 });
    P.layer([[x0 + 0.08, y0 + 0.08], [x0 + ww - 0.08, y0 + 0.08], [x0 + ww - 0.08, y0 + hh - 0.08], [x0 + 0.08, y0 + hh - 0.08]], C.glow, { lip: 0.4, shadow: 0.3 });
    P.draw((g) => { g.fillStyle = C.woodD; g.fillRect(x0 + ww / 2 - 0.04, y0, 0.08, hh); g.fillRect(x0, y0 + hh / 2 - 0.04, ww, 0.08); });
    P.glow((g) => { g.fillRect(x0 + 0.1, y0 + 0.1, ww - 0.2, hh - 0.2); });
  };
  const front = (P) => {
    P.gradient(P2.shade(wall, 0.06), P2.shade(wall, -0.08), 0.4); P.felt(0.5);
    P.marks('brick', { color: P2.shade(wall, -0.25), alpha: 0.25, size: 0.07 });
    P.layer([[-w / 2, 0], [w / 2, 0], [w / 2, 0.45], [-w / 2, 0.45]], P2.shade(wall, -0.25), { lip: 0.5 });
    P.layer(P2.fromDrawing((g) => D.rect(g, -0.55, 0, 1.1, 2.0, 0.5), { w: 1.4, h: 2.2 }).map(([a, b]) => [a + w * 0.18, b]), door, { lip: 0.8 });
    P.draw((g) => { g.fillStyle = C.glow; g.beginPath(); g.arc(w * 0.18 + 0.3, 1.0, 0.07, 0, 7); g.fill(); });
    win(P, -w / 2 + 0.5, 1.2, 1.3, 1.3);
    if (w > 4.6) win(P, w * 0.18 + 0.9, 1.6, 0.0001, 0.0001);
    P.innerShade('#2a2456', { alpha: 0.35, blurPx: 10 });
  };
  const gable = (P) => { P.gradient(P2.shade(wall, -0.04), P2.shade(wall, -0.16), 0.4); P.felt(0.5); P.layer(circlePts(0.45, 24).map(([a, b]) => [a + (P.box.x0 + P.box.x1) / 2, b + wallH + 0.55]), C.glow, { lip: 0.4 }); P.glow((g) => { g.beginPath(); g.arc((P.box.x0 + P.box.x1) / 2, wallH + 0.55, 0.38, 0, 7); g.fill(); }); P.innerShade('#2a2456', { alpha: 0.35, blurPx: 10 }); };
  const roofP = (P) => { P.gradient(P2.shade(roof, 0.1), P2.shade(roof, -0.12), 0.2); P.marks('scallop', { color: P2.shade(roof, -0.4), alpha: 0.55, size: 0.12 }); P.innerShade(P2.shade(roof, -0.6), { alpha: 0.35, blurPx: 8 }); };
  const h = boxFold({ w, d, wallH, roofH, paper, seed: seed++, paints: { front, gable, roof: roofP }, print: { pxPerUnit: 56 } });
  h.traverse((o) => { if (o.userData.setGlow) o.userData.setGlow(0.75); });
  if (chimney) {
    const ch = cross(P2.shape.rect(0.75, 1.5), plain(P2.shade(roof, -0.35)), { ppu: 40 });
    ch.position.set(w * 0.25, -0.6, 0.1); h.userData.ridge.add(ch);
    chimneys.push(ch);
  }
  h.scale.setScalar(s);
  const g = place(h, x, z, ry, T, (wallH + roofH) * s);
  if (chimney) chimneys[chimneys.length - 1].userData.housePop = g.userData.pop;
  return g;
}
function tree(x, z, { h = between(5.5, 7.5), leaf = [C.mossD, C.moss, '#5d7a40'][Math.floor(rnd() * 3)], fruit = rnd() < 0.4 } = {}) {
  const w = h * between(0.55, 0.65);
  const pts = P2.roughen(P2.shape.radial(rnd, { cx: 0, cy: h * 0.64, rx: w / 2, ry: h * 0.36, lobes: 7 + Math.floor(rnd() * 3), depth: 0.12, stalk: { w: h * 0.09, base: 0 } }), rnd);
  const paint = (P) => {
    const { box } = P;
    P.fill(P2.shade(C.wood, -0.1));
    P.layer(P2.shape.radial(rnd, { cx: 0, cy: h * 0.64, rx: w / 2 * 0.98, ry: h * 0.355, lobes: 8, depth: 0.12 }), leaf, { lip: 0.8 });
    P.layer(P2.shape.radial(rnd, { cx: -w * 0.08, cy: h * 0.72, rx: w * 0.33, ry: h * 0.22, lobes: 6, depth: 0.15 }), P2.shade(leaf, 0.16), { lip: 0.8 });
    P.parts((g, ink) => { g.fillStyle = ink(P2.shade(leaf, 0.3)); for (let i = 0; i < 18; i++) { const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * 0.8; P2.fillLeaf(g, Math.cos(a) * w * 0.4 * d, h * 0.64 + Math.sin(a) * h * 0.3 * d, w * 0.16, rnd() * 6, 0.32); } });
    if (fruit) P.draw((g) => { g.fillStyle = C.orange; for (let i = 0; i < 7; i++) { const a = rnd() * 6.28, d = Math.sqrt(rnd()) * 0.75; g.beginPath(); g.arc(Math.cos(a) * w * 0.38 * d, h * 0.62 + Math.sin(a) * h * 0.28 * d, w * 0.05, 0, 7); g.fill(); } });
    P.innerShade('#2a2456', { alpha: 0.4, blurPx: 10 });
  };
  const c = cross(pts, paint);
  const g = place(c, x, z, between(-0.5, 0.5), T, h);
  onT((t) => { c.rotation.z = Math.sin(t * 1.1 + x) * 0.012; });
  return g;
}
function bush(x, z, { w = between(2.2, 3.4), col = rnd() < 0.5 ? C.mossD : '#5f7c44', berries = rnd() < 0.5 } = {}) {
  const pts = P2.roughen(P2.shape.mound(rnd, { w, h: w * 0.5, lobes: 6, depth: 0.2 }), rnd);
  const c = card(pts, (P) => { P.gradient(P2.shade(col, 0.12), P2.shade(col, -0.1), 0.3); P.layer(P2.shape.mound(rnd, { w: w * 0.7, h: w * 0.32, lobes: 5, depth: 0.15 }), P2.shade(col, 0.18), { lip: 0.8 }); if (berries) P.draw((g) => { g.fillStyle = C.berry; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(between(-w * 0.35, w * 0.35), between(0.2, w * 0.38), 0.09, 0, 7); g.fill(); } }); P.innerShade('#2a2456', { alpha: 0.35, blurPx: 8 }); }, { ppu: 56 });
  return place(c, x, z, between(-0.4, 0.4));
}
function rock(x, z, w = between(1.0, 1.8)) {
  const c = card(P2.roughen(P2.shape.mound(rnd, { w, h: w * 0.55, lobes: 3, depth: 0.1 }), rnd), (P) => { P.gradient('#b8a89a', '#8d7c78', 0.6); P.layer(P2.shape.mound(rnd, { w: w * 0.5, h: w * 0.3, lobes: 2, depth: 0.1 }).map(([a, b]) => [a - w * 0.15, b]), '#c9bcae', { lip: 0.8 }); P.innerShade('#2a2456', { alpha: 0.4, blurPx: 6 }); }, { ppu: 56 });
  return place(c, x, z, between(-0.6, 0.6));
}
function flowers(x, z, w = between(1.6, 2.4)) {
  const c = card(P2.roughen(P2.shape.mound(rnd, { w, h: w * 0.45, lobes: 8, depth: 0.3 }), rnd), (P) => { P.fill(C.mossD); P.parts((g, ink) => { for (let i = 0; i < 7; i++) P2.motif.flower(g, between(-w * 0.35, w * 0.35), between(0.25, w * 0.35), 0.16, ink(['#f2e6cc', C.orange, '#e9b44c', '#c9b8e0'][i % 4]), ink('#e9b44c', 'print')); }); P.innerShade('#2a2456', { alpha: 0.3, blurPx: 6 }); }, { ppu: 64 });
  return place(c, x, z, between(-0.4, 0.4));
}
function fence(x, z, ry, n = 5) {
  const pts = P2.fromDrawing((g) => { for (let i = 0; i < n; i++) { D.rect(g, -n * 0.32 + i * 0.64, 0, 0.36, 1.25, 0.08); D.poly(g, [[-n * 0.32 + i * 0.64, 1.2], [-n * 0.32 + i * 0.64 + 0.18, 1.45], [-n * 0.32 + i * 0.64 + 0.36, 1.2]]); } D.rect(g, -n * 0.32, 0.35, n * 0.64 - 0.28, 0.2); D.rect(g, -n * 0.32, 0.85, n * 0.64 - 0.28, 0.2); }, { w: n * 0.7 + 0.4, h: 1.6 });
  return place(card(pts, plain('#e6d6b6', 0.08), { ppu: 56 }), x, z, ry);
}
function lamp(x, z) {
  const pts = P2.fromDrawing((g) => { D.rect(g, -0.12, 0, 0.24, 3.4); D.rect(g, -0.32, 3.2, 0.64, 0.62, 0.1); D.poly(g, [[-0.42, 3.8], [0, 4.15], [0.42, 3.8]]); D.rect(g, -0.3, 0, 0.6, 0.2); }, { w: 1.0, h: 4.3 });
  const c = card(pts, (P) => { P.fill(C.ink); P.layer([[-0.24, 3.28], [0.24, 3.28], [0.24, 3.74], [-0.24, 3.74]], C.glow, { lip: 0.4 }); P.glow((g) => g.fillRect(-0.24, 3.28, 0.48, 0.46)); P.innerShade('#000', { alpha: 0.3, blurPx: 4 }); }, { ppu: 64 });
  c.userData.setGlow(1.3);
  return place(c, x, z, 0.2);
}
function mailbox(x, z) {
  const pts = P2.fromDrawing((g) => { D.rect(g, -0.1, 0, 0.2, 1.1); D.rect(g, -0.45, 1.0, 0.9, 0.55, 0.25); D.rect(g, 0.3, 1.4, 0.1, 0.45); D.rect(g, 0.3, 1.7, 0.35, 0.2); }, { w: 1.4, h: 2.0 });
  return place(card(pts, (P) => { P.fill(C.woodD); P.layer(P2.fromDrawing((g) => D.rect(g, -0.45, 1.0, 0.9, 0.55, 0.25), { w: 1.2, h: 1.7 }), C.indigo, { lip: 0.8 }); P.layer([[0.3, 1.7], [0.65, 1.7], [0.65, 1.9], [0.3, 1.9]], C.orange); P.innerShade('#000', { alpha: 0.25, blurPx: 4 }); }, { ppu: 72 }), x, z, -0.3);
}
// the neighbour's dog: a cut-out with a wagging tail on its own hinge
function dog(x, z, ry) {
  const body = P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#c98a4a'); D.ell(g, 0, 0.75, 0.75, 0.38); D.rect(g, -0.6, 0, 0.22, 0.75, 0.08); D.rect(g, 0.38, 0, 0.22, 0.75, 0.08); D.ell(g, 0.82, 1.15, 0.36, 0.32);
    g.fillStyle = ink('#8a5630'); D.ell(g, 0.68, 1.3, 0.14, 0.26, 0.4); D.ell(g, 1.12, 1.08, 0.12, 0.09);
    g.fillStyle = ink('#f2e6cc'); D.ell(g, -0.1, 0.62, 0.38, 0.2);
    g.fillStyle = ink(C.ink, 'print'); D.ell(g, 0.92, 1.22, 0.05, 0.035); D.ell(g, 1.2, 1.1, 0.05, 0.05);
    g.fillStyle = ink(C.berry, 'print'); D.rect(g, 0.55, 0.88, 0.5, 0.08, 0.04);
  }, { w: 2.6, h: 1.8, name: 'dog' });
  const c = card(body[0], body[1], { ppu: 80 });
  const tail = card(P2.fromDrawing((g) => { D.rect(g, -0.08, 0, 0.16, 0.6, 0.08); }, { w: 0.4, h: 0.7 }), plain('#c98a4a'), { ppu: 80, folds: [] });
  const tp = new THREE.Group(); tp.position.set(-0.68, 0.85, -0.05); tp.add(tail); c.add(tp);
  onT((t) => { tp.rotation.z = 0.5 + Math.sin(t * 9) * 0.5; });
  return place(c, x, z, ry);
}

// ---- the hero: a small 3D paper model, slouched on his bench in a hoodie, eyes half shut
function makeHero() {
  const root = new THREE.Group();
  const C2 = { hood: C.orange, hoodD: '#b65a2c', pants: C.pants, shoe: '#e9e0cc' };
  const bc = (pts, paint, x, y, z, parent, ry = 0) => { const m = card(pts, paint, { ppu: 96, folds: [], th: 0.05, ew: 0.035, contact: { amount: 0 } }); m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m; };
  const hips = new THREE.Group(); hips.position.set(0, 1.32, 0); root.add(hips);
  const torso = new THREE.Group(); hips.add(torso);
  // torso: hoodie front (pocket, strings), a side card behind it, a plain back
  const hoodie = P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(C2.hood); D.rect(g, -0.6, 0, 1.2, 1.4, 0.3);
    g.fillStyle = ink(C2.hoodD); D.rect(g, -0.6, 0, 1.2, 0.2, 0.08);
    g.fillStyle = ink(P2.shade(C2.hood, -0.12)); D.rect(g, -0.38, 0.25, 0.76, 0.42, 0.14);
    g.fillStyle = ink('#f2e6cc', 'print'); D.rect(g, -0.16, 0.95, 0.05, 0.36); D.rect(g, 0.11, 0.95, 0.05, 0.32); D.ell(g, -0.135, 0.95, 0.06, 0.06); D.ell(g, 0.135, 0.98, 0.06, 0.06);
    g.fillStyle = ink(P2.shade(C2.hood, -0.3), 'print'); D.rect(g, -0.02, 0.0, 0.04, 0.2);
  }, { w: 1.4, h: 1.5, name: 'hoodie' });
  bc(hoodie[0], hoodie[1], 0, 0, 0.16, torso);
  const side = roundRect(0.55, 1.32, 0.2); bc(side, plain(C2.hoodD), 0, 0, -0.1, torso, -Math.PI / 2);
  bc(roundRect(1.15, 1.35, 0.3), plain(C2.hoodD), 0, 0, -0.42, torso);
  // hood resting behind the neck
  const hood = P2.fromDrawing((g) => { D.ell(g, 0, 0.45, 0.62, 0.45); }, { w: 1.4, h: 1.0 });
  bc(hood, (P) => { P.gradient(C2.hood, C2.hoodD, 0); P.layer(P2.fromDrawing((g) => D.ell(g, 0, 0.5, 0.42, 0.3), { w: 1.0, h: 1.0 }), P2.shade(C2.hoodD, -0.2)); }, 0, 1.0, -0.32, torso);
  // head
  const neck = new THREE.Group(); neck.position.set(0, 1.3, 0.02); torso.add(neck);
  const face = P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(C.hair); D.ell(g, 0, 0.66, 0.6, 0.48); D.ell(g, -0.42, 0.9, 0.2, 0.2); D.ell(g, 0.35, 1.0, 0.24, 0.2); D.ell(g, 0.0, 1.06, 0.3, 0.16);
    g.fillStyle = ink(C.skin); D.ell(g, 0, 0.5, 0.53, 0.5);
    g.fillStyle = ink(C.hair); D.ell(g, -0.12, 0.92, 0.42, 0.14, -0.25); D.ell(g, 0.3, 0.88, 0.25, 0.12, 0.4);
    // half-shut eyes: whites, low pupils, heavy lids
    g.fillStyle = ink('#f7f0e0', 'print'); D.ell(g, -0.2, 0.52, 0.13, 0.085); D.ell(g, 0.2, 0.52, 0.13, 0.085);
    g.fillStyle = ink(C.ink, 'print'); D.ell(g, -0.19, 0.49, 0.06, 0.05); D.ell(g, 0.21, 0.49, 0.06, 0.05);
    g.fillStyle = ink('#d9a888', 'print'); D.rect(g, -0.35, 0.53, 0.3, 0.1, 0.04); D.rect(g, 0.05, 0.53, 0.3, 0.1, 0.04);
    g.fillStyle = ink('#8a4a3a', 'print'); D.rect(g, -0.35, 0.525, 0.3, 0.025); D.rect(g, 0.05, 0.525, 0.3, 0.025);
    g.fillStyle = ink('#e8a090', 'print'); D.ell(g, -0.34, 0.36, 0.09, 0.05); D.ell(g, 0.34, 0.36, 0.09, 0.05);
    g.fillStyle = ink('#7a3a2e', 'print'); D.rect(g, -0.08, 0.25, 0.2, 0.035, 0.015); D.rect(g, 0.1, 0.27, 0.06, 0.03, 0.01);
  }, { w: 1.5, h: 1.3, name: 'face' });
  const head = new THREE.Group(); neck.add(head);
  bc(face[0], face[1], 0, 0, 0.2, head);
  const prof = P2.fromDrawing((g) => { D.ell(g, 0, 0.55, 0.42, 0.5); }, { w: 1.0, h: 1.2 });
  bc(prof, (P) => { P.fill(C.hair); P.layer(P2.fromDrawing((g) => D.ell(g, 0.12, 0.42, 0.3, 0.36), { w: 1.0, h: 1.2 }), C.skin); P.layer(P2.fromDrawing((g) => D.ell(g, 0.0, 0.5, 0.1, 0.13), { w: 1.0, h: 1.2 }), '#e0b896'); }, 0, 0, -0.08, head, -Math.PI / 2);
  // arms on shoulder pivots, beside the body
  const arms = [-1, 1].map((sd) => {
    const sh = new THREE.Group(); sh.position.set(sd * 0.72, 1.22, 0.02); torso.add(sh);
    const arm = P2.drawnPiece((g, ink) => { g.fillStyle = ink(C2.hood); D.rect(g, -0.15, 0.27, 0.3, 1.05, 0.14); g.fillStyle = ink(C2.hoodD); D.rect(g, -0.16, 0.24, 0.32, 0.14, 0.06); g.fillStyle = ink(C.skin); D.ell(g, 0, 0.15, 0.15, 0.14); }, { w: 0.5, h: 1.45, name: 'arm' });
    const m = card(arm[0].map(([x, y]) => [x, y]), arm[1], { ppu: 96, folds: [], th: 0.05, ew: 0.035, contact: { amount: 0 } });
    m.position.y = -1.25; sh.add(m); return sh;
  });
  // legs: thighs forward, shins down, shoes
  const legs = [-1, 1].map((sd) => {
    const hip = new THREE.Group(); hip.position.set(sd * 0.28, 0.02, 0.12); hips.add(hip);
    const thigh = card(roundRect(0.44, 1.15, 0.16), plain(C2.pants), { ppu: 96, folds: [], th: 0.05, ew: 0.035, contact: { amount: 0 } });
    thigh.rotation.x = Math.PI / 2; hip.add(thigh);
    const knee = new THREE.Group(); knee.position.set(0, 0, 1.1); hip.add(knee);
    const shin = card(roundRect(0.4, 1.12, 0.14).map(([x, y]) => [x, y - 1.12]), plain(P2.shade(C2.pants, -0.08)), { ppu: 96, folds: [], th: 0.05, ew: 0.035, contact: { amount: 0 } });
    shin.position.z = 0.0; knee.add(shin);
    const shoe = P2.fromDrawing((g) => { D.rect(g, -0.25, 0, 0.62, 0.22, 0.1); }, { w: 0.9, h: 0.3 });
    const sh = card(shoe, (P) => { P.fill(C2.shoe); P.layer([[-0.3, 0], [0.4, 0], [0.4, 0.06], [-0.3, 0.06]], C.orange); }, { ppu: 96, folds: [], th: 0.05, ew: 0.03 });
    sh.position.set(0, -1.3, 0.05); sh.rotation.y = -Math.PI / 2; knee.add(sh);
    return { hip, knee };
  });
  root.userData = { hips, torso, neck, head, arms, legs };
  return root;
}
function bench() {
  const g = new THREE.Group();
  const seatC = card(P2.shape.rect(2.8, 0.9), (P) => { P.gradient(C.wood, C.woodD, 0); P.marks('stripe', { color: P2.shade(C.wood, -0.3), alpha: 0.5, size: 0.28 }); }, { ppu: 64, folds: [], th: 0.1 });
  seatC.rotation.x = -Math.PI / 2; seatC.position.set(0, 1.2, 0.45); g.add(seatC);
  const back = card(P2.fromDrawing((gg) => { D.rect(gg, -1.4, 0, 2.8, 0.25, 0.06); D.rect(gg, -1.4, 0.5, 2.8, 0.25, 0.06); D.rect(gg, -1.3, 0, 0.22, 0.8); D.rect(gg, 1.08, 0, 0.22, 0.8); }, { w: 3.0, h: 0.9 }), plain(C.wood), { ppu: 64, folds: [] });
  back.position.set(0, 1.55, -0.42); back.rotation.x = -0.15; g.add(back);
  for (const sd of [-1, 1]) {
    const leg = card(P2.fromDrawing((gg) => { D.rect(gg, -0.45, 0, 0.18, 1.2); D.rect(gg, 0.3, 0, 0.18, 1.2); D.rect(gg, -0.5, 1.0, 1.05, 0.18); D.rect(gg, -0.55, 1.0, 0.16, 0.95); }, { w: 1.3, h: 2.1 }), plain(C.woodD), { ppu: 64 });
    leg.rotation.y = -Math.PI / 2; leg.position.set(sd * 1.2, 0, 0.0); g.add(leg);
  }
  return g;
}

// town layout (T-local: x right, z toward the camera / south, y up)
const BENCH = [0.8, 0.8];
house(-0.3, -4.0, 0, { w: 5.2, roof: C.orange });
house(-9.5, -7.5, 0.35, { w: 4.6, roof: '#6b5a9a', wall: '#f0dcb8' });
house(8.5, -8.0, -0.3, { w: 4.8, roof: C.teal, wall: '#efe6d2' });
house(-13.5, 3.5, 0.9, { w: 4.2, roof: C.ochreD, s: 0.95 });
house(12.5, 4.5, -0.9, { w: 4.4, roof: '#a8432e', wall: '#f2e2c0', s: 0.95 });
house(-4.5, -13.5, 0.15, { w: 4.0, roof: C.teal, chimney: false, s: 0.9 });
house(5.5, -15.5, -0.2, { w: 4.4, roof: C.orange, s: 0.9 });
const benchObj = bench(), hero = makeHero(); hero.position.set(0, 0, 0.35); benchObj.add(hero);
const benchG = place(benchObj, BENCH[0], BENCH[1], 0, T, 3.4);
for (const [x, z] of [[-5.5, -1.5], [5.2, -3.5], [-11, -12], [12, -12.5], [-16, -4], [15.5, -3], [-8, 8.5], [9.5, 10], [-1, -18], [16, 9], [-15.5, 10]]) tree(x, z);
for (const [x, z] of [[-3.4, -1.6], [3.6, -2.0], [-7.2, -4.0], [6.5, -5.2], [-12, -1], [11, 0.5], [-3.5, 4], [4.6, 5.5], [-9, 12], [8, 14], [-6.5, -10], [3, -10.5], [14, -7], [-15, -8], [0.5, 12], [12.5, 12]]) bush(x, z);
for (const [x, z] of [[-2.2, 3.2], [3.4, 2.6], [-6.5, 2.4], [7.5, 2.0], [-10.5, 6], [2.5, 8.5], [-2.8, -9.5], [10, -4]]) flowers(x, z);
for (const [x, z] of [[2.6, 4.2], [-4.8, 6.5], [6.2, 8.2], [-13, -3.5], [14, 0], [-1.8, 15], [7, -12]]) rock(x, z);
fence(-3.6, -2.4, 0.08, 4); fence(3.2, -2.6, -0.1, 4); fence(-11, -4.5, 0.4, 5); fence(10.6, -4.6, -0.3, 5);
lamp(2.9, 0.2); lamp(-7.5, 0.3); mailbox(-1.8, -1.6);
dog(4.6, 1.6, -0.5);
// the cloud on a paper stalk that folds up beside him (shot 1)
const popCloud = (() => {
  const pts = P2.shape.radial(rnd, { cx: 0, cy: 3.3, rx: 1.7, ry: 1.0, lobes: 6, depth: 0.2, stalk: { w: 0.18, base: 0 } });
  const c = card(pts, (P) => { P.fill(C.cream); P.layer(P2.shape.radial(rnd, { cx: 0, cy: 3.3, rx: 1.68, ry: 0.98, lobes: 6, depth: 0.2 }), '#f3ead8', { lip: 0.8 }); P.layer(P2.shape.radial(rnd, { cx: 0.2, cy: 3.0, rx: 1.2, ry: 0.5, lobes: 5, depth: 0.2 }), '#cfc6e2', { lip: 0.6 }); P.innerShade('#5a4a8a', { alpha: 0.3, blurPx: 8 }); }, { ppu: 72 });
  const pv = place(c, -1.9, 2.4, 0.25, T, 4.3); pv.userData.pop.lag = 0.75;
  onT((t) => { c.rotation.z = Math.sin(t * 0.9) * 0.03; });
  return pv;
})();
// drifting clouds over the town (they cast moving shadows)
const townClouds = [];
for (let i = 0; i < 6; i++) {
  const c = card(cloudPts(between(4, 6.5), between(1.8, 2.6)), paintCloud(), { ppu: 40, folds: [] });
  const hold = new THREE.Group(); hold.add(c); T.add(hold);
  const y = between(6.5, 8.5), z = between(-14, 10), x0 = between(-24, 24), sp = between(0.35, 0.6);
  townClouds.push({ hold, y, z, x0, sp });
  onT((t) => { const x = ((x0 + t * sp + 26) % 52 + 52) % 52 - 26; hold.position.set(x, y, z); hold.rotation.x = -0.35; });
}
// birds circling: a body and two wing cards that flap
for (let i = 0; i < 4; i++) {
  const b = new THREE.Group(), body = card(P2.fromDrawing((g) => { D.ell(g, 0, 0.12, 0.32, 0.12); D.poly(g, [[0.25, 0.12], [0.45, 0.16], [0.28, 0.06]]); }, { w: 1, h: 0.4 }), plain(C.ink), { ppu: 80, folds: [] });
  body.rotation.x = -Math.PI / 2; b.add(body);
  const wings = [-1, 1].map((sd) => { const w = card(P2.fromDrawing((g) => { D.poly(g, [[-0.15, 0], [0.15, 0], [0.05, 0.6], [-0.2, 0.5]]); }, { w: 0.6, h: 0.7 }), plain(C.ink), { ppu: 80, folds: [] }); const p = new THREE.Group(); p.add(w); w.rotation.x = -Math.PI / 2; w.scale.z = sd; p.scale.z = sd; b.add(p); return p; });
  T.add(b);
  const r = between(6, 11), y = between(7, 9.5), ph = rnd() * 6.28, sp = between(0.25, 0.4), cx = between(-3, 3), cz = between(-6, 0);
  onT((t) => {
    const a = ph + t * sp; b.position.set(cx + Math.cos(a) * r, y + Math.sin(t * 0.7 + ph) * 0.4, cz + Math.sin(a) * r * 0.7);
    b.rotation.y = -a - Math.PI / 2;
    const f = Math.sin(t * 7 + ph) * 0.7; wings[0].rotation.x = f; wings[1].rotation.x = f;
  });
}
// chimney smoke: paper puffs that rise, drift with the wind and turn away
T.updateMatrixWorld(true);
const puffPts = circlePts(0.32, 24, 0.05);
const puffMat = card(puffPts, (P) => { P.fill('#e8e2d6'); P.draw((g) => { g.strokeStyle = '#bdb4c6'; g.lineWidth = 0.035; g.beginPath(); for (let a = 0; a < 9; a += 0.2) { const rr = 0.03 + a * 0.028; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.stroke(); }); }, { ppu: 120, folds: [] });
for (const ch of chimneys) {
  const hp = ch.userData.housePop;
  const wp = new THREE.Vector3(); ch.getWorldPosition(wp); T.worldToLocal(wp);
  const top = wp.clone().add(V(0, 1.3, 0));
  for (let k = 0; k < 5; k++) {
    const m = puffMat.clone(); T.add(m);
    onT((t) => {
      const ph = ((t * 0.3 + k / 5) % 1);
      const s = Math.min(1, ph * 6) * (1 - sstep(0.75, 1, ph));
      m.position.set(top.x + ph * 2.2 + Math.sin(ph * 6 + k) * 0.2, top.y - 0.4 + ph * 4.2, top.z - ph * 0.6);
      m.rotation.set(-0.3, 0, ph * 2 + k);
      m.scale.setScalar(Math.max(0.001, (0.8 + ph * 0.7) * s));
      if (hp) { const i = Math.floor(clamp(t * HZ, 0, hp.tab.length - 1)); m.visible = hp.tab[i] > 0.97 && hp.tab[Math.max(0, i - HZ)] > 0.97; }
    });
  }
}
// motion lines (shot 5): torn cream strips behind every piece, on hinges, pointing back along the motion (-x)
const motionLines = [];
const mlPts = (len, w) => P2.roughen([[0, -w / 2], [len, -w / 2 * 0.4], [len, w / 2 * 0.4], [0, w / 2]], rnd, { amp: 0.03 });
const mlPaint = (P) => { P.gradient('#f6eedc', '#e3d6bc', 1.57); P.draw((g) => { g.fillStyle = C.orange; g.fillRect(P.box.x0, -0.03, P.box.w * 0.3, 0.06); }); };
for (const [x, y, z, len] of [[-1.2, 2.2, 1.2, 4], [-1.2, 1.0, 1.4, 3.2], [-3.2, 1.8, -3.0, 5], [-3.2, 3.6, -3.4, 4.5], [-6.5, 3.0, -1.5, 3.5], [2.8, 0.7, 1.4, 2.4], [-12.5, 2.5, -7, 4], [6, 2.5, -8, 4], [-14, 2, 4, 3.5]]) {
  const m = card(mlPts(len, 0.32), mlPaint, { ppu: 64, folds: [] });
  const pv = new THREE.Group(); pv.position.set(x, y, z); m.rotation.y = Math.PI; pv.add(m); T.add(pv);
  motionLines.push(pv);
}
const cloudLines = townClouds.slice(0, 4).map((c) => { const m = card(mlPts(5, 0.4), mlPaint, { ppu: 48, folds: [] }); const pv = new THREE.Group(); m.rotation.y = Math.PI; pv.add(m); c.hold.add(pv); pv.position.set(-2.5, 0.8, 0.2); return pv; });
const allLines = [...motionLines, ...cloudLines];
onT((t) => {
  allLines.forEach((pv, i) => {
    const up = spring(t, 31.0 + i * 0.07), dn = t > 38.4 + i * 0.05 ? fall(t, 38.4 + i * 0.05) : 1;
    const p = Math.min(up, dn); pv.visible = p > 0.002;
    pv.rotation.y = -(1 - p) * Math.PI / 2 * 0.98; pv.scale.x = 1;
    pv.children[0].position.x = Math.sin(t * 5 + i) * 0.06;
  });
});
flap(31.0, 0.55, true, 0.1); flap(38.45, 0.5, false, -0.1);

// ================================================================= SPACE: stars, moon, planet, nebula ==========
{
  rnd = P2.rng(91);
  const starKinds = ['#f2e6cc', '#e9b44c', '#f6d9a0', '#c9b8e0'].map((c) => card(starPts(1, 0.45), paintStar(c), { ppu: 60, folds: [], th: 0.08 }));
  const stars = [];
  for (let i = 0; i < 420; i++) {
    const u = rnd() * 2 - 1, a = rnd() * Math.PI * 2, rr = between(1300, 1700);
    const p = V(Math.sqrt(1 - u * u) * Math.cos(a), u, Math.sqrt(1 - u * u) * Math.sin(a)).multiplyScalar(rr);
    const s = starKinds[i % 4].clone(); s.position.copy(p); s.scale.setScalar(between(6, 15) * (i % 9 === 0 ? 1.8 : 1)); s.castShadow = false; s.receiveShadow = false;
    scene.add(s); stars.push([s, rnd() * 6]);
  }
  onT((t) => { for (const [s, ph] of stars) { s.lookAt(camera.position); s.rotateZ(Math.sin(t * 1.3 + ph) * 0.25); } });
  const moon = card(P2.fromDrawing((g) => { D.ell(g, 0, 0.5, 0.5, 0.5); }, { w: 1.1, h: 1.1 }), (P) => { P.gradient('#f2e6cc', '#d6c9a6', 0.5); P.layer(circlePts(0.12, 20).map(([x, y]) => [x - 0.15, y + 0.6]), '#d8caa4'); P.layer(circlePts(0.08, 20).map(([x, y]) => [x + 0.18, y + 0.35]), '#d8caa4'); P.layer(circlePts(0.1, 20).map(([x, y]) => [x + 0.05, y + 0.8]), '#d8caa4'); P.innerShade('#2c3470', { alpha: 0.5, blurPx: 20 }); }, { ppu: 300, folds: [] });
  moon.scale.setScalar(110); moon.position.set(-420, 430, -1100); scene.add(moon);
  const planet = new THREE.Group();
  const pb = card(P2.fromDrawing((g) => D.ell(g, 0, 0.5, 0.5, 0.5), { w: 1.1, h: 1.1 }), (P) => { P.gradient('#8f86b8', '#4a4a8a', 0.4); P.marks('stripe', { color: '#6b64a0', alpha: 0.6, size: 0.12 }); P.innerShade('#161b3e', { alpha: 0.5, blurPx: 20 }); }, { ppu: 300, folds: [] });
  const ring = card(P2.fromDrawing((g) => { g.beginPath(); g.ellipse(0, 0.25, 1.0, 0.22, 0, 0, 7); g.ellipse(0, 0.25, 0.62, 0.1, 0, 0, 7, true); g.fill('evenodd'); }, { w: 2.2, h: 0.6 }), plain(C.orange), { ppu: 200, folds: [] });
  ring.position.set(0, 0.25, 0.05); planet.add(pb, ring); planet.scale.setScalar(150); planet.position.set(520, -520, -1250); planet.rotation.z = 0.3; scene.add(planet);
  onT(() => { moon.lookAt(camera.position); planet.lookAt(camera.position); planet.rotateZ(0.3); });
  // nebula: big layered indigo cut cards far behind (depth without fog)
  for (let i = 0; i < 9; i++) {
    const c = card(P2.roughen(P2.shape.radial(rnd, { rx: 1, ry: 0.55, lobes: 7, depth: 0.25 }), rnd), plain(['#26306a', '#2c3878', '#222a5e'][i % 3], 0.06), { ppu: 120, folds: [], fx: 0 });
    const u = between(-0.6, 0.6), a = between(0, 6.28);
    c.scale.setScalar(between(500, 900)); c.position.set(Math.cos(a) * 2600, u * 2000, Math.sin(a) * 2600); c.castShadow = false;
    scene.add(c); onT(() => c.lookAt(0, 0, 0));
  }
}
// the speed arrow at the equator, its label, and a paper airliner for scale (shot 3), fixed in space
const S3 = new THREE.Group(); scene.add(S3);
const arrowPv = new THREE.Group(), labelPv = new THREE.Group(), planePv = new THREE.Group(), plabelPv = new THREE.Group();
{
  const arrow = card(P2.fromDrawing((g) => { D.rect(g, -14, 0.6, 24, 2.2, 1); D.poly(g, [[9, -0.6], [16, 1.7], [9, 4.0]]); }, { w: 34, h: 5 }), (P) => { P.gradient('#f2c35e', '#c8902e', 0.2); P.layer(P2.fromDrawing((g) => D.rect(g, -13, 1.5, 21, 0.7, 0.35), { w: 34, h: 5 }), '#f8dc94', { lip: 0.6 }); P.innerShade('#5a2a10', { alpha: 0.35, blurPx: 10 }); }, { ppu: 40, folds: [] });
  arrow.position.y = -2.3; arrowPv.add(arrow); arrowPv.position.set(-1, -3.5, R + 4); S3.add(arrowPv);
  const lab = card(P2.fromDrawing((g) => D.rect(g, -14, 0, 28, 8.4, 1.6), { w: 30, h: 9 }), (P) => { P.fill('#f4ead6'); P.layer([[-14, 6.4], [14, 6.4], [14, 8.4], [-14, 8.4]], C.orange, { lip: 0.6 }); text(P, 'NO EQUADOR', 0, 7.4, 1.5, '#fff6e6'); text(P, '1.670 km/h', 0, 3.2, 4.6, C.ink); P.innerShade('#2a2456', { alpha: 0.3, blurPx: 12 }); }, { ppu: 44 });
  lab.scale.setScalar(1.35); labelPv.add(lab); labelPv.position.set(-1, -19, R + 4.5); S3.add(labelPv);
  const pl = card(P2.fromDrawing((g) => { D.poly(g, [[-5, 0.4], [5, 1.4], [-5, 2.6], [-3.6, 1.4]]); }, { w: 11, h: 3 }), (P) => { P.gradient('#f6efe0', '#d9cdb4', 0.3); P.layer([[-3.6, 1.4], [5, 1.4], [-5, 0.4]], '#cfc2a6', { lip: 0.6 }); P.innerShade('#2a2456', { alpha: 0.3, blurPx: 8 }); }, { ppu: 60, folds: [] });
  planePv.add(pl); planePv.position.set(-9, -29.5, R + 2); S3.add(planePv);
  const arrow2 = card(P2.fromDrawing((g) => { D.rect(g, -4, 0.5, 10, 1.2, 0.6); D.poly(g, [[5.5, 0], [9, 1.1], [5.5, 2.2]]); }, { w: 20, h: 3 }), plain('#8f86b8'), { ppu: 50, folds: [] });
  arrow2.position.set(9, -1.1, 0); planePv.add(arrow2);
  const lab2 = card(P2.fromDrawing((g) => D.rect(g, -10, 0, 20, 4.6, 1.2), { w: 21, h: 5 }), (P) => { P.fill('#f4ead6'); text(P, 'avião: ~900 km/h', 0, 2.3, 2.3, C.ink, 'center', 700); P.innerShade('#2a2456', { alpha: 0.3, blurPx: 10 }); }, { ppu: 44 });
  lab2.scale.setScalar(1.5); plabelPv.add(lab2); plabelPv.position.set(1, -40, R + 2.5); S3.add(plabelPv);
  onT((t) => {
    const k = (pv, t0) => { const up = spring(t, t0), dn = t > 17.6 ? fall(t, 17.6) : 1; const p = Math.min(up, dn); pv.visible = p > 0.002 && t < 18.2; pv.rotation.x = -(1 - p) * Math.PI / 2; };
    k(arrowPv, 9.4); k(labelPv, 10.2); k(planePv, 12.0); k(plabelPv, 12.8);
    arrowPv.children[0].position.x = Math.sin(t * 2.2) * 0.4;
    planePv.position.x = -9 + Math.sin(t * 1.4) * 0.6; planePv.children[0].rotation.z = Math.sin(t * 2) * 0.05;
  });
  flap(9.45, 0.6, true, 0); flap(10.25, 0.5, true, 0.1); flap(12.05, 0.4, true, -0.15); flap(12.85, 0.45, true, 0.1);
}

// ================================================================= THE AIRLINER (shot 4) =======================
const AP = V(3000, 0, 0);     // exterior flight
const AC = V(3000, 0, 400);   // the cabin
const airOut = new THREE.Group(); airOut.position.copy(AP); scene.add(airOut);
const cabin = new THREE.Group(); cabin.position.copy(AC); scene.add(cabin);
{
  rnd = P2.rng(301);
  // sky backdrop: dusk card, indigo to warm
  const sky = card(P2.shape.rect(260, 160), (P) => { P.gradient('#f4b27a', '#6a70c0', 0); P.layer(P2.roughen([[-130, 0], [130, 0], [130, 30], [-130, 26]], rnd, { amp: 1.5 }), '#e9b07a', { lip: 0.4 }); P.draw((g) => { g.fillStyle = '#f2e6cc'; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(between(-128, 128), between(95, 158), 0.5, 0, 7); g.fill(); } }); }, { ppu: 8, folds: [], fx: 0 });
  sky.position.set(0, -70, -60); airOut.add(sky);
  // the airliner: a side-profile collage (fuselage, windows with faces, wing, engine, tail)
  const fus = P2.fromDrawing((g) => { D.rect(g, -13, 0, 24, 4.2, 2.1); D.ell(g, 11, 2.0, 3.4, 2.0); D.poly(g, [[-13, 1.0], [-17.5, 3.8], [-13, 4.2]]); }, { w: 36, h: 5 });
  const fusP = card(fus, (P) => {
    P.gradient('#f6efe0', '#d9ccb2', 0); P.felt(0.5);
    P.layer([[-17.5, 1.3], [14.4, 1.3], [14.4, 1.75], [-17.5, 1.75]], C.orange, { lip: 0.6 });
    P.layer(P2.fromDrawing((g) => { D.rect(g, -13, 0, 24, 1.0, 0.5); D.ell(g, 11, 0.9, 3.0, 0.9); }, { w: 36, h: 5 }), C.indigo, { lip: 0.6 });
    for (let i = 0; i < 10; i++) {
      const x = -11 + i * 2.1;
      P.layer(P2.fromDrawing((g) => D.rect(g, x - 0.42, 2.2, 0.84, 1.15, 0.4), { w: 36, h: 5 }), '#2c3470', { lip: 0.6 });
      P.draw((g) => { g.fillStyle = [C.skin, '#c98a5a', '#e8c09a'][i % 3]; g.beginPath(); g.arc(x, 2.6, 0.28, 0, 7); g.fill(); g.fillStyle = [C.hair, '#2a1a12', '#d9a33a', '#6a3a2a'][i % 4]; g.beginPath(); g.arc(x, 2.78, 0.26, 3.3, 6.1); g.fill(); });
      P.glow((g) => g.fillRect(x - 0.38, 2.25, 0.76, 0.2));
    }
    P.layer(P2.fromDrawing((g) => { D.poly(g, [[12.0, 2.6], [13.6, 2.6], [13.9, 3.3], [12.4, 3.4]]); }, { w: 36, h: 5 }), '#2c3470', { lip: 0.6 });
    P.innerShade('#2a2456', { alpha: 0.35, blurPx: 14 });
  }, { ppu: 48, folds: [] });
  const tail = card(P2.fromDrawing((g) => D.poly(g, [[0, 0], [3.4, 0], [1.2, 5.4], [-0.6, 5.4]]), { w: 8, h: 6 }), (P) => { P.gradient(C.night, C.indigo, 0.3); P.layer(circlePts(0.7, 20).map(([x, y]) => [x + 1.2, y + 3.2]), C.orange); P.innerShade('#161b3e', { alpha: 0.4, blurPx: 8 }); }, { ppu: 48, folds: [] });
  tail.position.set(-16.6, 3.4, -0.2);
  const wing = card(P2.fromDrawing((g) => D.poly(g, [[-3, 4.2], [3, 4.2], [-1, 0], [-3.2, 0]]), { w: 7, h: 5 }), (P) => { P.gradient('#e9e0cc', '#bdb09a', 0.4); P.layer([[-3, 3.7], [3, 3.7], [2.8, 4.0], [-3, 4.0]], C.orange); P.innerShade('#2a2456', { alpha: 0.3, blurPx: 10 }); }, { ppu: 48, folds: [] });
  wing.position.set(-1, 1.3 - 4.2, 0.6);
  const eng = card(P2.fromDrawing((g) => D.rect(g, -1.6, 0, 3.2, 1.2, 0.6), { w: 3.6, h: 1.4 }), plain(C.indigo), { ppu: 48, folds: [] });
  eng.position.set(0.2, -2.4, 0.9);
  const plane = new THREE.Group(); plane.add(fusP, tail, wing, eng); airOut.add(plane);
  plane.traverse((o) => o.userData.setGlow && o.userData.setGlow(0.6));
  onT((t) => { plane.position.y = Math.sin(t * 1.2) * 0.15; plane.rotation.z = 0.32 + Math.sin(t * 0.8) * 0.01; plane.rotation.y = -0.35; });
  // clouds streaming past (the plane is fast: they whoosh by)
  for (let i = 0; i < 22; i++) {
    const c = card(cloudPts(between(8, 16), between(3, 5.5)), paintCloud('#f6e6d0', '#c89a9a'), { ppu: 14, folds: [], fx: 0 });
    const z = between(-40, 20), y = between(-22, 10), x0 = between(-120, 120), sp = 40 + (z + 40) * 0.8;
    if (z > 5 && Math.abs(y) < 7) continue;
    airOut.add(c);
    onT((t) => { c.position.set(((x0 - t * sp + 120) % 240 + 240) % 240 - 120, y, z); });
  }
  // ---- the cabin: a cutaway diorama
  const floor = card(P2.shape.rect(30, 8), (P) => { P.fill(C.indigo); P.marks('stripe', { color: C.night, alpha: 0.5, size: 0.08 }); P.layer([[-15, 3.4], [15, 3.4], [15, 4.6], [-15, 4.6]], C.orange, { lip: 0.6 }); }, { ppu: 40, folds: [] });
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 4); cabin.add(floor);
  const winHoles = [-8, -2, 4, 10].map((x) => P2.fromDrawing((g) => D.rect(g, x - 0.9, 3.0, 1.8, 2.3, 0.8), { w: 30, h: 8 }).map(([a, b]) => [a + 0, b]));
  const holes = [-8, -2, 4, 10].map((x) => { const p = []; for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2; p.push([x + Math.cos(a) * 0.85, 4.15 + Math.sin(a) * 1.15]); } return p; });
  const wall = card(P2.shape.rect(30, 8), (P) => { P.gradient('#f2e6cc', '#d9c9a8', 0); P.felt(0.5); P.layer([[-15, 1.2], [15, 1.2], [15, 1.7], [-15, 1.7]], C.orange, { lip: 0.6 }); P.layer([[-15, 6.6], [15, 6.6], [15, 8], [-15, 8]], '#e3d6bc', { lip: 0.6 }); for (const x of [-8, -2, 4, 10]) P.layer(circlePts(1.05, 40).map(([a, b]) => [a * 0.82 + x, b * 1.13 + 4.15]), '#cdbd9c', { lip: 0.7 }); P.innerShade('#2a2456', { alpha: 0.3, blurPx: 16 }); }, { ppu: 40, holes, folds: [] });
  wall.position.set(0, 0, 0); cabin.add(wall);
  const bins = card(P2.fromDrawing((g) => D.rect(g, -15, 0, 30, 1.6, 0.3), { w: 31, h: 2 }), (P) => { P.gradient('#efe2c6', '#cbbb9a', 0); for (let i = 0; i < 6; i++) P.layer([[-14.6 + i * 5, 0.25], [-10.2 + i * 5, 0.25], [-10.2 + i * 5, 1.35], [-14.6 + i * 5, 1.35]], '#e6d8ba', { lip: 0.7 }); }, { ppu: 40, folds: [] });
  bins.position.set(0, 6.6, 1.6); bins.rotation.x = 0.35; cabin.add(bins);
  // sky through the windows: a card behind the wall + clouds racing past
  const wsky = card(P2.shape.rect(40, 14), (P) => { P.gradient('#f0b47a', '#3a4a8e', 0); }, { ppu: 10, folds: [], fx: 0 });
  wsky.position.set(0, -1, -6); cabin.add(wsky);
  for (let i = 0; i < 10; i++) {
    const c = card(cloudPts(between(3, 5), between(1.2, 2)), paintCloud('#f6e6d0', '#c89a9a'), { ppu: 20, folds: [], fx: 0 });
    const y = between(2.8, 5.6), z = between(-5, -1.5), x0 = between(-22, 22), sp = between(16, 26);
    cabin.add(c); onT((t) => c.position.set(((x0 - t * sp + 22) % 44 + 44) % 44 - 22, y - 1.0, z));
  }
  // seats (profile), facing +x (the way the plane flies)
  const seatPts = P2.fromDrawing((g) => { D.rect(g, -0.9, 1.1, 1.9, 0.6, 0.25); D.rect(g, -1.1, 1.1, 0.6, 2.9, 0.28); D.rect(g, -0.2, 0, 0.3, 1.2); D.rect(g, -0.7, 0, 1.3, 0.2); }, { w: 2.6, h: 4.2 });
  const seatPaint = (P) => { P.fill(C.ink); P.layer(P2.fromDrawing((g) => { D.rect(g, -0.9, 1.1, 1.9, 0.6, 0.25); D.rect(g, -1.1, 1.1, 0.6, 2.9, 0.28); }, { w: 2.6, h: 4.2 }), C.teal, { lip: 0.8 }); P.layer(P2.fromDrawing((g) => D.rect(g, -1.1, 3.0, 0.6, 1.0, 0.28), { w: 2.6, h: 4.2 }), '#f2e6cc', { lip: 0.6 }); P.innerShade('#161b3e', { alpha: 0.35, blurPx: 8 }); };
  const person = (skin, hairC, shirt, { arm = true } = {}) => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(shirt); D.rect(g, -0.45, 0, 0.9, 1.5, 0.3); D.rect(g, -0.2, 0, 1.4, 0.55, 0.2);
    g.fillStyle = ink(skin); D.ell(g, 0.05, 2.0, 0.5, 0.52);
    g.fillStyle = ink(hairC); D.ell(g, -0.12, 2.25, 0.48, 0.36);
    g.fillStyle = ink(C.ink, 'print'); D.ell(g, 0.36, 2.02, 0.05, 0.06);
    g.fillStyle = ink('#e8a090', 'print'); D.ell(g, 0.3, 1.82, 0.08, 0.05);
  }, { w: 2.8, h: 2.8 });
  const peeps = [[C.skin, C.hair, '#8f86b8'], ['#c98a5a', '#2a1a12', C.orange], ['#e8c09a', '#d9a33a', C.moss]];
  let pourer = null;
  [-7.6, -1.6, 4.4].forEach((x, i) => {
    const s = card(seatPts, seatPaint, { ppu: 64 }); const sg = popAt(s, cabin, V(x, 0, 2.2), 0, { size: 0.36, pan: x / 12 });
    const pp = person(...peeps[i]); const p = card(pp[0], pp[1], { ppu: 72, folds: [] }); if (i === 1) pourer = p; const pg = popAt(p, cabin, V(x + 0.15, 1.65, 2.45), 0, { size: 0.25, pan: x / 12 });
    const s2 = card(seatPts, (P) => { P.fill(P2.shade(C.teal, -0.25)); P.innerShade('#161b3e', { alpha: 0.35, blurPx: 8 }); }, { ppu: 32 }); const s2g = popAt(s2, cabin, V(x + 0.4, 0, 1.0), 0, { size: 0.36, sound: false });
    s2g.userData.pop.events.push([21.68 + i * 0.16, 1]); sg.userData.pop.events.push([21.75 + i * 0.16, 1]); pg.userData.pop.events.push([21.86 + i * 0.16, 1]);
  });
  // the pourer: middle passenger, tray table, a can in hand, a cup; the liquid rises and its surface never shakes
  const tray = card(P2.fromDrawing((g) => { D.rect(g, -0.9, 1.0, 1.8, 0.14, 0.05); D.rect(g, 0.75, 0, 0.14, 1.1); }, { w: 2.0, h: 1.3 }), plain('#cbbb9a'), { ppu: 72, folds: [] });
  { const tg = popAt(tray, cabin, V(1.1, 2.25 - 1.0, 2.6), 0, { size: 0.15 }); tg.userData.pop.events.push([22.3, 1]); }
  const cupX = 1.4, cupY = 2.39, cupZ = 2.75;
  const cupPts = [[-0.26, 0], [0.26, 0], [0.34, 0.85], [-0.34, 0.85]];
  const cup = card(cupPts, (P) => { P.gradient('#e6eef0', '#bccfd6', 0.3); P.layer([[-0.3, 0.7], [0.3, 0.7], [0.34, 0.85], [-0.34, 0.85]], '#f6faf8'); }, { ppu: 200, folds: [] });
  cup.position.set(cupX, cupY, cupZ); cabin.add(cup);
  const clip = new THREE.Plane(V(0, -1, 0), 0);
  const liq = card([[-0.22, 0.04], [0.22, 0.04], [0.29, 0.8], [-0.29, 0.8]], (P) => { P.gradient('#e07a3a', '#a8432e', 0); P.draw((g) => { g.fillStyle = '#f6c08a'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(between(-0.2, 0.2), between(0.1, 0.75), 0.025, 0, 7); g.fill(); } }); }, { ppu: 200, folds: [], th: 0.02, ew: 0.0 });
  liq.position.set(cupX, cupY, cupZ + 0.06); cabin.add(liq);
  for (const m of [].concat(liq.material)) { m.clippingPlanes = [clip]; }
  const surf = card([[-0.3, -0.03], [0.3, -0.03], [0.3, 0.03], [-0.3, 0.03]], plain('#f6c08a', 0.02), { ppu: 200, folds: [], th: 0.02, ew: 0 });
  surf.position.set(cupX, cupY, cupZ + 0.09); cabin.add(surf);
  // the arm with the can on a shoulder pivot
  const shoulder = new THREE.Group(); shoulder.position.set(0.2, 1.35, 0.25); pourer.add(shoulder);
  const armC = card(P2.fromDrawing((g) => { D.rect(g, -0.15, 0.06, 2.2, 0.32, 0.15); D.ell(g, 2.1, 0.22, 0.2, 0.2); }, { w: 5, h: 0.6 }), plain(C.orange), { ppu: 90, folds: [] });
  armC.position.y = -0.16; shoulder.add(armC);
  const canPv = new THREE.Group(); canPv.position.set(2.1, 0.0, 0.1); shoulder.add(canPv);
  const can = card(P2.fromDrawing((g) => D.rect(g, -0.22, 0, 0.44, 0.85, 0.08), { w: 0.6, h: 1.2 }), (P) => { P.gradient('#e88a48', C.orangeD, 0.2); P.layer([[-0.22, 0.3], [0.22, 0.3], [0.22, 0.55], [-0.22, 0.55]], '#f4ead6'); text(P, 'REFRI', 0, 0.425, 0.12, C.ink); P.layer([[-0.2, 0.78], [0.2, 0.78], [0.2, 0.85], [-0.2, 0.85]], '#cfc6b6'); }, { ppu: 200, folds: [] });
  can.position.y = -0.3;
  canPv.add(can);
  const stream = card([[-0.04, 0], [0.04, 0], [0.04, 1], [-0.04, 1]], plain('#d8743a', 0.05), { ppu: 200, folds: [], th: 0.02, ew: 0 });
  const streamPv = new THREE.Group(); streamPv.add(stream); cabin.add(streamPv);
  onT((t) => {
    const tilt = Math.min(spring(t, 23.2, 0.7, 6), t > 26.3 ? fall(t, 26.3) : 1);
    shoulder.rotation.z = 0.12 + tilt * 0.2;
    canPv.rotation.z = -tilt * 1.75;
    const lv = clamp((t - 23.9) / 2.4, 0, 1);
    const level = cupY + 0.08 + lv * 0.6;
    clip.constant = AC.y + level;   // world-space plane: y <= level kept
    surf.position.y = level; surf.visible = lv > 0.01;
    // the stream: from the can's lip straight down to the surface while pouring
    cabin.updateMatrixWorld(true);
    const lip = V(0.2, 0.56, 0).applyMatrix4(canPv.matrixWorld); cabin.worldToLocal(lip);
    const pour = t > 23.85 && t < 26.35;
    streamPv.visible = pour; streamPv.position.set(cupX, level, cupZ + 0.12);
    stream.position.x = lip.x - cupX; stream.scale.y = Math.max(0.01, lip.y - level);
  });
  flap(23.25, 0.35, true, 0.1); flap(26.35, 0.3, false, 0.1);
  // the flight attendant walks the aisle (steps)
  const att = new THREE.Group(); cabin.add(att);
  const attBody = P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.indigo); D.rect(g, -0.5, 1.6, 1.0, 1.9, 0.3); g.fillStyle = ink(C.orange); D.poly(g, [[-0.25, 3.4], [0.25, 3.4], [0, 2.9]]); g.fillStyle = ink('#c98a5a'); D.ell(g, 0, 4.0, 0.5, 0.55); g.fillStyle = ink('#2a1a12'); D.ell(g, 0, 4.3, 0.55, 0.35); D.ell(g, -0.45, 4.0, 0.28, 0.3); g.fillStyle = ink(C.ink, 'print'); D.ell(g, -0.25, 4.0, 0.05, 0.06); }, { w: 1.6, h: 4.8 });
  const ab = card(attBody[0], attBody[1], { ppu: 72, folds: [] }); att.add(ab);
  const attLegs = [0, 1].map((k) => { const pv = new THREE.Group(); pv.position.set(0, 1.7, k ? -0.06 : 0.06); const l = card(P2.fromDrawing((g) => { D.rect(g, -0.15, 0, 0.3, 1.7, 0.12); D.rect(g, -0.35, 0, 0.5, 0.22, 0.1); }, { w: 0.8, h: 1.9 }), plain(k ? '#2a2456' : C.ink), { ppu: 72, folds: [] }); l.position.y = -1.7; pv.add(l); att.add(pv); return pv; });
  const attX = (t) => 13 - clamp(t - 26.6, 0, 4) * 3.6;
  onT((t) => {
    const x = attX(t), walking = t > 26.6 && t < 30.6, ph = (13 - x) / 1.4 * Math.PI;
    att.position.set(x, walking ? Math.abs(Math.sin(ph)) * 0.08 : 0, 5.2);
    attLegs[0].rotation.z = walking ? Math.sin(ph) * 0.35 : 0; attLegs[1].rotation.z = walking ? -Math.sin(ph) * 0.35 : 0;
  });
  for (let k = 0, tt = 26.75; tt < 30.1; k++, tt += 0.39) step(tt, k % 2, 'wood');
}

// ================================================================= THE EARTH CUT IN HALF (shot 6) ===============
const XC = V(-3000, 0, 0);
const cutG = new THREE.Group(); cutG.position.copy(XC); scene.add(cutG);
const spinG = new THREE.Group(); cutG.add(spinG);
const RC = 22;
const threads = [], tugs = [];
{
  rnd = P2.rng(505);
  const rings = [[RC, C.moss], [RC - 2.2, C.ochre], [RC - 8.5, '#d8743a'], [RC - 15, '#e9b44c']];
  rings.forEach(([r, c], i) => {
    const m = card(P2.roughen(circlePts(r, 120, 0.004), rnd, { amp: 0.12 }), (P) => { P.gradient(P2.shade(c, 0.1), P2.shade(c, -0.12), 0.5); P.felt(0.5); if (i === 0) P.marks('tick', { color: P2.shade(c, -0.35), alpha: 0.35, size: 0.008 }); if (i === 1) P.marks('dab', { color: P2.shade(c, -0.2), alpha: 0.3, size: 0.03 }); if (i === 3) P.layer(P2.shape.radial(rnd, { rx: r * 0.5, ry: r * 0.5, lobes: 9, spiky: true, depth: 0.25 }), '#f6d48a', { lip: 0.6 }); P.innerShade('#5a2a10', { alpha: 0.3, blurPx: 14 }); }, { ppu: 30, folds: [], th: 0.15 });
    m.position.set(0, 0, i * 0.35); spinG.add(m);
  });
  // a ring of ocean on the crust between towns
  const oceanRing = card(P2.roughen(circlePts(RC + 0.25, 120, 0), rnd, { amp: 0.1 }), plain(C.ocean, 0.05), { ppu: 20, folds: [], th: 0.1 });
  oceanRing.position.z = -0.2; spinG.add(oceanRing);
  // pieces standing radially on the rim; each gets a thread to the core
  const rim = (deg, obj, h, color) => {
    const a = deg * Math.PI / 180, pv = new THREE.Group();
    pv.position.set(Math.cos(a) * RC, Math.sin(a) * RC, 0.9); pv.rotation.z = a - Math.PI / 2; obj.scale.multiplyScalar(1.5);
    const RP = makePop(obj, { size: 0.45, flat: Math.PI / 2 - 0.01, pan: Math.cos(a) * 0.6 }); RP.events.push([42.6 + tugs.length * 0.13, 1]); pv.add(RP.pivot); spinG.add(pv);
    tugs.push(pv);
    // thread: a twine strip from the piece's foot to the core, on a hinge at the foot
    const len = RC - 0.5;
    const th = card([[-0.07, 0], [0.07, 0], [0.07, len], [-0.07, len]], (P) => { P.fill('#f2e6cc'); P.draw((g) => { g.fillStyle = color; for (let y = 0.4; y < len; y += 0.9) g.fillRect(-0.07, y, 0.14, 0.32); }); }, { ppu: 40, folds: [], th: 0.04, ew: 0.02 });
    th.rotation.z = Math.PI; th.position.y = 0.5;
    const tp = new THREE.Group(); tp.position.set(Math.cos(a) * (RC - 0.3), Math.sin(a) * (RC - 0.3), 1.7); tp.rotation.z = a - Math.PI / 2; tp.add(th); spinG.add(tp);
    threads.push(tp);
    return pv;
  };
  const mini = makeHero(); mini.userData.hips.position.y = 2.45; mini.scale.setScalar(0.8);
  { const g = new THREE.Group(); g.add(mini); mini.userData.legs.forEach((l) => { l.hip.rotation.x = Math.PI / 2; l.knee.rotation.x = -Math.PI / 2; }); rim(90, g, 3, C.orange); }
  const miniHouse = (roof) => { const h = boxFold({ w: 3.4, d: 2.6, wallH: 2.4, roofH: 1.5, paper, seed: seed++, paints: { front: plain(C.wall, 0.06), gable: plain(P2.shade(C.wall, -0.1)), roof: (P) => { P.fill(roof); P.marks('scallop', { color: P2.shade(roof, -0.4), alpha: 0.5, size: 0.12 }); } }, print: { pxPerUnit: 40 } }); return h; };
  rim(112, miniHouse(C.orange), 4, C.orange);
  rim(68, (() => { const c = cross(P2.shape.radial(rnd, { cx: 0, cy: 3, rx: 1.6, ry: 1.7, lobes: 7, depth: 0.12, stalk: { w: 0.4, base: 0 } }), (P) => { P.fill(C.wood); P.layer(P2.shape.radial(rnd, { cx: 0, cy: 3, rx: 1.58, ry: 1.68, lobes: 7, depth: 0.12 }), C.moss); P.innerShade('#2a2456', { alpha: 0.4, blurPx: 8 }); }); return c; })(), 4.5, C.moss);
  rim(30, miniHouse(C.teal), 4, C.teal);
  rim(150, (() => { const c = cross(P2.shape.radial(rnd, { cx: 0, cy: 3, rx: 1.4, ry: 1.9, lobes: 6, depth: 0.12, stalk: { w: 0.4, base: 0 } }), (P) => { P.fill(C.wood); P.layer(P2.shape.radial(rnd, { cx: 0, cy: 3, rx: 1.38, ry: 1.88, lobes: 6, depth: 0.12 }), C.mossD); }); return c; })(), 4.5, C.mossD);
  rim(-10, (() => { const d = dog(0, 0, 0); T.remove(d); townPops.splice(townPops.indexOf(d.userData.pop), 1); d.position.set(0, 0, 0); return d; })(), 2, C.berry);
  rim(195, miniHouse('#6b5a9a'), 4, '#6b5a9a');
  rim(-60, (() => { const c = cross(P2.shape.radial(rnd, { cx: 0, cy: 3, rx: 1.6, ry: 1.6, lobes: 8, depth: 0.12, stalk: { w: 0.4, base: 0 } }), (P) => { P.fill(C.wood); P.layer(P2.shape.radial(rnd, { cx: 0, cy: 3, rx: 1.58, ry: 1.58, lobes: 8, depth: 0.12 }), '#7f9450'); }); return c; })(), 4.5, '#7f9450');
  rim(-120, miniHouse(C.ochreD), 4, C.ochreD);
  rim(240, (() => { const c = card(cloudPts(4.5, 1.8), paintCloud(), { ppu: 40, folds: [] }); c.position.y = 2.2; const g = new THREE.Group(); g.add(c); return g; })(), 3, C.lilac);
  // the "giro" arrows: small, weak, trying to throw things outward
  const outArrows = [];
  for (const deg of [90, 30, 150, -60]) {
    const a = deg * Math.PI / 180;
    const ar = card(P2.fromDrawing((g) => { D.rect(g, -0.25, 0, 0.5, 1.6, 0.2); D.poly(g, [[-0.6, 1.5], [0.6, 1.5], [0, 2.4]]); }, { w: 1.4, h: 2.6 }), plain('#c9b8e0', 0.05), { ppu: 72, folds: [] });
    const pv = new THREE.Group(); pv.position.set(Math.cos(a) * (RC + 9.5), Math.sin(a) * (RC + 9.5), 1.2); pv.rotation.z = a - Math.PI / 2; pv.add(ar); spinG.add(pv);
    outArrows.push(pv);
  }
  // labels
  const gLab = card(P2.fromDrawing((g) => D.rect(g, -5.2, 0, 10.4, 2.6, 0.8), { w: 11, h: 3 }), (P) => { P.fill('#f4ead6'); P.layer([[-5.2, 0], [5.2, 0], [5.2, 0.4], [-5.2, 0.4]], C.orange); text(P, 'GRAVIDADE', 0, 1.45, 1.35, C.ink); P.innerShade('#2a2456', { alpha: 0.3, blurPx: 10 }); }, { ppu: 64 });
  const gPv = new THREE.Group(); gPv.position.set(0, -4.2, 3.2); gPv.add(gLab); cutG.add(gPv);
  const sLab = card(P2.fromDrawing((g) => D.rect(g, -2.6, 0, 5.2, 1.8, 0.6), { w: 6, h: 2 }), (P) => { P.fill('#e8e0f0'); text(P, 'giro', 0, 0.95, 1.1, '#5a4a8a', 'center', 700); }, { ppu: 64 });
  const sPv = new THREE.Group(); sPv.position.set(6.2, RC + 10.5, 2.0); sLab.scale.setScalar(1.4); sPv.add(sLab); cutG.add(sPv);
  onT((t) => {
    spinG.rotation.z = (t - 42) * 0.05;
    threads.forEach((tp, i) => { const p = spring(t, 43.0 + i * 0.09); tp.visible = p > 0.002; tp.rotation.x = -(1 - p) * Math.PI / 2; });
    tugs.forEach((pv, i) => { const base = pv.userData.base || (pv.userData.base = pv.position.clone()); const u = t - (43.25 + i * 0.09); const tug = u > 0 ? Math.exp(-u * 4) * Math.sin(u * 14) * 0.25 : 0; pv.position.copy(base).multiplyScalar(1 - tug / RC); });
    gPv.rotation.x = -(1 - spring(t, 44.0)) * Math.PI / 2; gPv.visible = t > 44.0;
    outArrows.forEach((pv, i) => { const p = spring(t, 46.0 + i * 0.08); pv.visible = p > 0.002; pv.rotation.x = -(1 - p) * Math.PI / 2; pv.children[0].position.y = Math.sin(t * 6 + i) * 0.25; pv.children[0].rotation.z = Math.sin(t * 4 + i * 2) * 0.12; });
    sPv.rotation.x = -(1 - spring(t, 46.5)) * Math.PI / 2; sPv.visible = t > 46.5;
  });
  flap(43.05, 0.5, true, -0.1); flap(43.7, 0.4, true, 0.15); flap(44.05, 0.5, true, 0); flap(46.05, 0.35, true, 0.2); flap(46.55, 0.35, true, -0.1);
  // backdrop stars close behind the cut Earth
}

// ================================================================= SHOT 7 extras: the falling star ===============
const fallStar = card(starPts(0.7, 0.45), paintStar('#e9b44c'), { ppu: 120, folds: [], th: 0.06 });
const fsHold = new THREE.Group(); fsHold.add(fallStar); T.add(fsHold);
onT((t) => {
  const t0 = 52.3, t1 = 53.55;
  if (t < t0 - 0.05 || t > 56) { fsHold.visible = false; return; }
  fsHold.visible = true;
  const u = clamp((t - t0) / (t1 - t0), 0, 1);
  const x = BENCH[0] + 0.55 + Math.sin(u * 7) * 0.5 * (1 - u), y = lerp(9, 0.08, u * u * (0.6 + 0.4 * u)), z = BENCH[1] + 2.6;
  fsHold.position.set(x, y, z);
  if (t < t1) { fsHold.rotation.set(Math.sin(u * 9) * 0.6, u * 4, Math.sin(u * 11) * 0.5); }
  else { const s = 1 - spring(t, t1, 0.75, 9); fsHold.rotation.set(-Math.PI / 2 + s * 0.35, 0.4, 0); }
});
flap(53.56, 0.3, false, -0.2);
flap(51.75, 0.2, true, 0.1);

// ================================================================= hero poses through the film ===================
onT((t) => {
  const u = hero.userData;
  u.legs.forEach((l) => { l.hip.rotation.x = 0; l.knee.rotation.x = 0; });
  u.torso.rotation.x = -0.16 + Math.sin(t * 1.3) * 0.015;   // slouched, breathing
  u.torso.position.y = 0;
  // looking up at the sky (shot 1), then lazily back down; chilling later; shrug at the end
  const up = t < 4.5 ? 0.55 : t < 30 ? 0.2 : 0.1;
  u.neck.rotation.x = -up + Math.sin(t * 0.7) * 0.04;
  u.neck.rotation.z = Math.sin(t * 0.45) * 0.08 + (t < 4 ? 0.12 : 0);
  u.neck.rotation.y = t > 53.6 ? 0.5 * spring(t, 53.6, 0.7, 5) : 0;
  const sh = t > 51.7 ? Math.min(spring(t, 51.7, 0.6, 7), t > 52.9 ? fall(t, 52.9) : 1) : 0;
  u.torso.position.y = sh * 0.1;
  u.arms.forEach((a, i) => { const sd = i ? 1 : -1; a.rotation.x = -0.55 - sh * 0.5; a.rotation.z = sd * (0.1 + sh * 0.55); });
  u.neck.rotation.z += sh * 0.18;
  u.legs.forEach((l, i) => { l.hip.rotation.y = (i ? -1 : 1) * 0.08; l.hip.rotation.x = 0; l.knee.rotation.x = 0; });
  // talking: the head bobs; in shot 1 he lifts an arm at the sky ("por que caralhos..."), one foot taps
  const talk = (t < 4.2 || t > 50.3) ? 1 : 0.3;
  u.neck.rotation.x += Math.sin(t * 6.3) * 0.035 * talk + Math.max(0, Math.sin(t * 2.1)) * 0.03;
  const point = Math.min(spring(t, 1.6), t > 3.4 ? fall(t, 3.4) : 1);
  u.arms[1].rotation.x = -0.55 - point * 1.85; u.arms[1].rotation.z = 0.1 + point * 0.25;
  u.legs[0].knee.rotation.x = Math.max(0, Math.sin(t * 7.5)) * 0.12 * (t > 4 && t < 50 ? 1 : 0.5);
});
flap(1.62, 0.2, true, 0.2);

// ================================================================= town choreography =============================
// each time the film comes back to the town the page opens: the nearest pieces first (flat stack, the wave runs away
// from him), the bench, then him, then the cloud on its stalk. Off screen the town folds flat again (silent).
for (const P of townPops) {
  const d = Math.hypot(P.x - BENCH[0], P.z - BENCH[1]), j = P.jit * 0.035;
  const lag = (k) => (P.lag ?? d * k) + j;
  P.events.push([0.3 + lag(0.15), 1]);
  P.events.push([18.7 + (20 - d) * 0.02, 0, true]);
  P.events.push([30.35 + lag(0.05), 1]);
  P.events.push([42.5 + (20 - d) * 0.02, 0, true]);
  P.events.push([50.3 + lag(0.05), 1]);
}
bakePops();

// ================================================================= camera, light and lens per shot ===============
// globe spin (rotation about world y): still at first, spinning in space, slow in shot 5
const theta = (t) => {
  if (t < 8) return 0;
  if (t < 18.5) { const u = t - 8; return 0.24 * (u - 1.5 * (1 - Math.exp(-u / 1.5))); }
  if (t >= 30 && t < 42) return -0.32 + (t - 30) * 0.02;
  return 0;
};
const townPose = (lp, ll, lu = V(0, 1, 0)) => { T.updateMatrixWorld(true); return { pos: lp.clone().applyMatrix4(T.matrixWorld), look: ll.clone().applyMatrix4(T.matrixWorld), up: lu.clone().transformDirection(T.matrixWorld) }; };
const orbit = (target, dist, pitchDeg, yawDeg) => { const p = pitchDeg * Math.PI / 180, y = yawDeg * Math.PI / 180; return target.clone().add(V(Math.sin(y) * Math.cos(p) * dist, Math.sin(p) * dist, Math.cos(y) * Math.cos(p) * dist)); };
const mixPose = (a, b, k) => ({ pos: a.pos.clone().lerp(b.pos, k), look: a.look.clone().lerp(b.look, k), up: a.up.clone().lerp(b.up, k).normalize(), fov: lerp(a.fov ?? 40, b.fov ?? 40, k) });
const HEROHEAD = V(BENCH[0], 2.9, BENCH[1] + 0.4);
const LOOKS = {
  town: { set: 'town', post: { maxBlur: 14, focusBand: 0.26, ramp: 0.34, farGain: 1.0, ao: 1.1, aoTint: '#2e2550', shadowTint: '#1e2050', haze: '#7f78b0', hazeStart: 30, hazeEnd: 120, hazeAmount: 0.25, exposure: 0.98, saturation: 0.98, vignette: 0.1, vignetteColor: '#161b3e' }, leak: '#5a4a8c' },
  space: { set: 'space', post: { maxBlur: 7, focusBand: 0.5, ramp: 0.5, farGain: 0.35, ao: 0.5, aoTint: '#1e2050', shadowTint: '#161b3e', hazeAmount: 0, exposure: 1.0, saturation: 1.0, vignette: 0.14, vignetteColor: '#0c1030' }, leak: '#41508f' },
  plane: { set: 'plane', post: { maxBlur: 12, focusBand: 0.3, ramp: 0.4, farGain: 1.0, ao: 0.9, aoTint: '#3a2a50', shadowTint: '#2a2050', hazeAmount: 0, exposure: 0.98, saturation: 1.0, vignette: 0.1, vignetteColor: '#1e1a3a' }, leak: '#6a4f7c' },
  cut: { set: 'cut', post: { maxBlur: 10, focusBand: 0.36, ramp: 0.45, farGain: 0.6, ao: 0.9, aoTint: '#2e2550', shadowTint: '#1e2050', hazeAmount: 0, exposure: 0.98, saturation: 1.0, vignette: 0.12, vignetteColor: '#0c1030' }, leak: '#4a3a7c' },
};
function shot(t) {
  // returns { pose, focus, look (LOOKS key), keyDir (world), keyColor }
  const tl = (x, y, z) => V(x, y, z).applyMatrix4(T.matrixWorld);
  const townKey = V(-0.62, 0.5, 0.58).normalize();
  const townKeyW = () => townKey.clone().transformDirection(T.matrixWorld);
  if (t < 4) {        // 1: close on him looking up; the camera drifts round and in
    const k = t / 4;
    const tgt = V(BENCH[0], 2.2, BENCH[1] + 0.4);
    const pose = townPose(orbit(tgt, lerp(13, 11, k), lerp(26, 32, k), lerp(-26, -10, k)), tgt.clone().add(V(0, -1.0, 0.6)));
    return { pose, focus: tl(...HEROHEAD.toArray()), look: 'town', keyDir: townKeyW() };
  }
  if (t < 8) {        // 2: the crane rises and reveals the town on top of the globe
    const k = sstep(4, 8, t);
    const tgt = V(BENCH[0], 2.2, BENCH[1] + 0.4).lerp(V(0, 0, -2), k);
    const pose = townPose(orbit(tgt, lerp(11, 70, k * k), lerp(32, 56, k), lerp(-10, 8, k)), tgt.clone().add(V(0, -1.0, 0.6).multiplyScalar(1 - k)));
    return { pose, focus: tl(...tgt.toArray()), look: 'town', keyDir: townKeyW(), blend: k };
  }
  if (t < 18.4) {     // 3: out into space, the globe spinning; the arrow at the equator
    const k1 = sstep(8, 13, t);
    const tgt = V(0, -2, -2);
    const a = townPose(orbit(tgt, 70 + (t - 8) * 18, 56 + (t - 8) * 1.5, 8), tgt);
    const far = { pos: V(-40 + (t - 8) * 5, 18 - (t - 8) * 1.6, 360 - sstep(12.5, 18.4, t) * 140), look: V(-2, -8 - sstep(12.5, 18.4, t) * 10, 0), up: V(0, 1, 0) };
    const pose = mixPose(a, far, k1);
    const focus = V(0, -10, R).lerp(V(0, -14, R), sstep(12, 16, t));
    return { pose, focus, look: k1 < 0.5 ? 'town' : 'space', keyDir: V(-0.82, 0.32, 0.48).normalize() };
  }
  if (t < 21.6) {     // 4a: the paper airliner in the dusk, clouds racing past
    const k = sstep(18.4, 21.6, t);
    const look = AP.clone().add(V(lerp(-3, 3, k), lerp(0, 2.5, k), 0));
    const pos = AP.clone().add(V(lerp(-26, -6, k), lerp(9, 4, k), lerp(78, 52, k)));
    return { pose: { pos, look, up: V(0, 1, 0) }, focus: look, look: 'plane', keyDir: V(0.5, 0.6, 0.62).normalize(), key: '#ffc890' };
  }
  if (t < 30.2) {     // 4b: inside: the pour, the level surface, then the attendant passes
    const cupW = AC.clone().add(V(1.4, 2.95, 2.75));
    const wide = { pos: AC.clone().add(V(-2.5, 7.5, 31)), look: AC.clone().add(V(-0.5, 3.0, 1.5)), up: V(0, 1, 0) };
    const close = { pos: AC.clone().add(V(2.2, 3.6, 7.0)), look: cupW.clone().add(V(-0.1, 0.1, 0)), up: V(0, 1, 0) };
    const back = { pos: AC.clone().add(V(3.5, 6.5, 26)), look: AC.clone().add(V(1.0, 3.0, 2.5)), up: V(0, 1, 0) };
    let pose = t < 26.8 ? mixPose(wide, close, sstep(21.8, 25.0, t)) : mixPose(close, back, sstep(26.8, 30.2, t));
    pose.pos.add(V(Math.sin(t * 0.7) * 0.15, Math.sin(t * 0.9) * 0.08, 0));
    const focus = t < 26.8 ? cupW : cupW.clone().lerp(AC.clone().add(V(4, 3, 5)), sstep(27, 29, t));
    return { pose, focus, look: 'plane', keyDir: V(0.35, 0.85, 0.4).normalize(), key: '#ffe2b8' };
  }
  if (t < 42.2) {     // 5: back in town, everything slides together with motion lines; then the camera rides along
    T.updateMatrixWorld(true);
    const tgt = V(0.4, 0.2, 1.4);
    const local = { p: orbit(tgt, lerp(38, 30, sstep(30, 42, t)), 48, lerp(-16, 8, sstep(30, 42, t))), l: tgt };
    // a world-fixed camera, posed on the town as it is at the middle of the slide
    const saved = G.rotation.y; G.rotation.y = theta(34.2); G.updateMatrixWorld(true);
    const fixed = townPose(local.p, local.l); G.rotation.y = saved; G.updateMatrixWorld(true);
    const riding = townPose(local.p, local.l);
    const pose = mixPose(fixed, riding, sstep(36.6, 38.6, t));
    return { pose, focus: tl(BENCH[0], 1.5, BENCH[1]), look: 'town', keyDir: townKeyW() };
  }
  if (t < 50.2) {     // 6: the Earth cut in half: threads of gravity pull everything to the core
    const k1 = sstep(42.2, 44.6, t), k2 = sstep(44.4, 48.4, t);
    const top = { pos: XC.clone().add(V(-4, RC + 8, 20)), look: XC.clone().add(V(0, RC + 2.5, 0)), up: V(0, 1, 0) };
    const mid = { pos: XC.clone().add(V(-6, 16, 52)), look: XC.clone().add(V(0, 10, 0)), up: V(0, 1, 0) };
    const wide = { pos: XC.clone().add(V(10, 8, 118)), look: XC.clone().add(V(0, 2, 0)), up: V(0, 1, 0) };
    const pose = k2 > 0 ? mixPose(mixPose(top, mid, k1), wide, k2) : mixPose(top, mid, k1);
    pose.pos.add(V(Math.sin(t * 0.5) * 2, 0, -sstep(48.2, 50.2, t) * 8));
    const focus = XC.clone().add(V(0, lerp(RC, 6, k1) * (1 - k2) + 2 * k2, 1));
    return { pose, focus, look: 'cut', keyDir: V(-0.55, 0.6, 0.6).normalize(), key: '#ffd8a8' };
  }
  // 7: back on the bench: a shrug, a paper star falls beside him
  const k = sstep(50.2, 55, t);
  const tgt = V(BENCH[0] - 0.6, 1.8, BENCH[1] + 0.8);
  const pose = townPose(orbit(tgt, lerp(15, 12, k), lerp(30, 24, k), lerp(16, -6, k)), tgt.clone().add(V(0, -1.2, 0.6)));
  return { pose, focus: tl(BENCH[0] - 0.8, 1.6, BENCH[1] + 1.0), look: 'town', keyDir: townKeyW() };
}
// page-turn flaps at the cuts
flap(18.42, 0.85, true, 0); flap(21.62, 0.7, true, 0.15); flap(30.22, 0.85, true, -0.1); flap(42.22, 0.85, true, 0.1); flap(50.22, 0.8, true, 0);
flap(4.3, 0.3, true, 0.2); flap(14.8, 0.3, true, -0.2); flap(34.5, 0.3, true, 0.15);

let curLook = null;
function frame(t) {
  G.rotation.y = theta(t); applyPops(t); G.updateMatrixWorld(true);
  for (const f of updaters) f(t);
  const s = shot(t);
  camera.position.copy(s.pose.pos); camera.up.copy(s.pose.up); camera.lookAt(s.pose.look);
  camera.fov = s.pose.fov ?? 40; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  // billboards that face the camera were set in updaters using the previous camera: run them again
  for (const f of lateUpdaters) f(t);
  const look = LOOKS[s.look];
  if (curLook !== s.look) { Object.assign(post.o, look.post); post.apply(); PAPER_LIGHT.leak.value.set(look.leak); curLook = s.look; }
  post.focus.copy(s.focus);
  // key light
  L.key.color.set(s.key || (s.look === 'space' ? '#fff1dc' : '#ffcf9c'));
  L.key.intensity = s.look === 'space' ? 3.4 : 3.1;
  L.fill.intensity = s.look === 'space' ? 1.25 : s.look === 'plane' ? 1.1 : 0.9;
  L.sky.intensity = s.look === 'space' ? 0.75 : 0.45;
  L.key.target.position.copy(s.focus); L.key.position.copy(s.focus).addScaledVector(s.keyDir, 70);
  L.fill.target.position.copy(s.focus); L.fill.position.copy(s.focus).addScaledVector(camera.position.clone().sub(s.focus).normalize(), 70);
  L.key.target.updateMatrixWorld(); L.fill.target.updateMatrixWorld();
  fitShadow(L, s.focus);
  post.render(t);
}
const lateUpdaters = [];
// stars / moon / planet / nebula billboards depend on the camera: move those updaters to the late pass
// (they are the ones registered in the SPACE block: identify by flag)
{
  // re-register: simplest is to run all updaters again after the camera is set (they are pure functions of t)
  lateUpdaters.push((t) => { for (const f of updaters) f(t); });
}

// ---- sound fill: his foot taps (town shots) and soft paper rustles wherever the film would go quiet
for (let k = 0; ; k++) { const t = (k * 2 + 1) * Math.PI / 7.5; if (t > 55) break; const town = (t > 4 && t < 18) || (t > 30.3 && t < 42.2) || t > 50.3; if (town && !(t > 8 && t < 18.4)) events.push({ kind: 'step', t, foot: k % 2, surface: 'grass', pan: 0.05 }); }
{
  const ts = events.filter((e) => e.kind !== 'step').map((e) => e.t).sort((a, b) => a - b);
  ts.unshift(0); ts.push(DUR);
  let n = 0;
  for (let i = 0; i < ts.length - 1; i++) {
    for (let t = ts[i] + 0.8; t < ts[i + 1] - 0.5; t += 0.7 + ((n * 37) % 30) / 100) { events.push({ t, size: 0.14 + ((n * 13) % 12) / 100, up: n % 3 !== 2, pan: ((n * 29) % 100) / 100 - 0.5, distance: 2 }); n++; }
  }
}

// ================================================================= hook for the renderer ========================
const buildMs = Math.round(performance.now() - T0);
frame(0);
window.__dbg = { G, T, L, scene, camera, post, frame };
window.__film = {
  ready: true, buildMs, dur: DUR, fps: 30, events,
  frame(t) { frame(t); return t; },
  async grab(t, url) {
    frame(t);
    const gl = renderer.getContext(), px = new Uint8Array(W * HGT * 4);
    gl.readPixels(0, 0, W, HGT, gl.RGBA, gl.UNSIGNED_BYTE, px);
    const r = await fetch(url, { method: 'POST', body: px });
    return r.ok;
  },
  async audio() {
    const buf = await renderOffline(events, DUR, { sampleRate: 48000, spacing: 0.3, spacingJitter: 0.08, volume: 3.4 });
    const bytes = encodeWav16(buf); let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s);
  },
};
console.log('built in', buildMs, 'ms');
