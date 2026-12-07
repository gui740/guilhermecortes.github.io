// Cena 3D completa do Short "baratas". renderFrame(t) desenha o quadro do instante t (determinístico).
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { createRoach } from "./roach.js";
import * as P from "./props.js";

const W = 1080, H = 1920;
const TL = await (await fetch("out/timeline.json")).json();
await Promise.all([document.fonts.load("120px Anton"), document.fonts.load("900 60px Mont")]);
const Wt = TL.W;

// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
const ov = document.createElement("canvas"); ov.width = W; ov.height = H; document.body.appendChild(ov);
const g2 = ov.getContext("2d");

const scene = new THREE.Scene();
const pm = new THREE.PMREMGenerator(renderer);
scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;
scene.fog = new THREE.Fog(0x000000, 25, 70);

// fundo: esfera com degradê + brilho
const skyU = { top: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, glow: { value: new THREE.Color() } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(80, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: "varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} ",
  fragmentShader: `uniform vec3 top, bot, glow; varying vec3 vp;
    void main(){ float h = smoothstep(-0.25, 0.6, vp.y); vec3 c = mix(bot, top, h);
      float g = pow(max(0.0, 1.0 - length(vp.xy - vec2(0.0, 0.15)) * 1.1), 3.0);
      c += glow * g * 0.6; gl_FragColor = vec4(c, 1.0); }`,
}));
scene.add(sky);

const floorMap = P.floorTex();
const floorMat = new THREE.MeshStandardMaterial({ map: floorMap, roughness: 0.32, metalness: 0 });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), floorMat);
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

const key = new THREE.SpotLight(0xfff1dd, 420, 60, 0.55, 0.7, 1.6);
key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
scene.add(key, key.target);
const rim = new THREE.DirectionalLight(0x88aaff, 2.6); scene.add(rim, rim.target);
const fill = new THREE.HemisphereLight(0xffffff, 0x302018, 0.5); scene.add(fill);
const accent = new THREE.PointLight(0xffffff, 0, 12, 1.5); scene.add(accent);

// poeira no ar
const dustN = 260, dustPos = new Float32Array(dustN * 3), dustSeed = [];
for (let i = 0; i < dustN; i++) dustSeed.push([Math.random(), Math.random(), Math.random(), Math.random()]);
const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
const dot = P.canvasTex(64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); });
const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ size: 0.09, map: dot, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffe6b0, opacity: 0.7 }));
scene.add(dust);

// ---------- personagens ----------
const R = createRoach({ kind: "esgoto" }); scene.add(R.group);
const F = createRoach({ kind: "francesinha" }); scene.add(F.group);
const D = createRoach({ kind: "esgoto" }); scene.add(D.group);        // frita
const burnt = new THREE.MeshPhysicalMaterial({ color: 0x111010, roughness: 0.8 });
D.group.traverse((m) => { if (m.isMesh) m.material = burnt; });
const B = createRoach({ kind: "esgoto", baby: true });
const Hd = R.head.clone(true); scene.add(Hd);                          // cabeça voadora
R.update(0, { walk: 0.1 }); F.update(0, { walk: 0.3 }); B.update(0, { walk: 0.2 });
const crowd = [];
for (let i = 0; i < 28; i++) { const src = i % 3 === 1 ? F : R; const c = src.group.clone(true); c.userData.kind = i % 3 === 1 ? "f" : "e"; scene.add(c); crowd.push(c); }
const babies = [], hats = [];
for (let i = 0; i < 40; i++) {
  const c = B.group.clone(true); scene.add(c); babies.push(c);
  const h = P.partyHat(); h.scale.setScalar(0.9); h.position.set(0, 1.25, 1.2); c.add(h); hats.push(h);
}
scene.remove(B.group);

// ---------- objetos ----------
const props = [];
const reg = (o) => { scene.add(o); props.push(o); return o; };
const calendar = reg(P.calendar());
const drop = reg(P.drop());
const trex = reg(P.trex());
const trexMat = trex.children[0].material;
const meteor = reg(P.meteor());
const boomBall = reg(new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), P.MAT.glow(0xff8a30, 2.5)));
boomBall.material.transparent = true;
const rock = reg(new THREE.Mesh(new THREE.IcosahedronGeometry(3, 1), P.MAT.matte(0x6e5a4c, 0.9))); rock.scale.set(1.3, 0.35, 1.1); rock.castShadow = rock.receiveShadow = true;
const volcano = reg(new THREE.Mesh(new THREE.ConeGeometry(9, 9, 7), P.MAT.matte(0x3a2420, 0.95)));
const lava = reg(new THREE.Mesh(new THREE.SphereGeometry(2.2, 24, 12), P.MAT.glow(0xff5a1a, 3)));
const ferns = reg(new THREE.Group());
for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.7 + (i % 3) * 0.3, 3 + (i % 4), 6), P.MAT.glossy(0x2e7a3a, 0.6)); const a = i / 9 * Math.PI * 2; f.position.set(Math.cos(a) * (7 + (i % 2) * 3), 1.5, Math.sin(a) * 5 - 6); ferns.add(f); f.castShadow = true; }
const spir = reg(new THREE.Group());
for (let i = 0; i < 7; i++) for (const sd of [-1, 1]) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), P.MAT.glow(0x5af0ff, 3)); s.position.set(sd * 0.98, 0.45, 0.9 - i * 0.38); spir.add(s); }
const air = reg(new THREE.Group());
for (let i = 0; i < 70; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), P.MAT.glow(0xbffaff, 2)); air.add(s); }
const watch = reg(P.stopwatch());
const bubbles = reg(new THREE.Group());
for (let i = 0; i < 40; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.08 + (i % 5) * 0.04, 16, 10), P.MAT.glossy(0xcff6ff, 0.05)); s.material.transparent = true; s.material.opacity = 0.55; bubbles.add(s); }
const plate = reg(new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.2, 0.15, 48), P.MAT.glossy(0xffffff, 0.2))); plate.receiveShadow = plate.castShadow = true;
const foods = P.foods(); foods.forEach(reg);
const flakes = reg(new THREE.Group());
for (let i = 0; i < 40; i++) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.06 + (i % 4) * 0.03, 6), P.MAT.matte(0xf5dcc0)); f.material.side = THREE.DoubleSide; flakes.add(f); }
const wall = reg(P.brickWall(10, 6));
const weight = reg(P.weight("900x"));
const streaks = reg(new THREE.Group());
for (let i = 0; i < 40; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 3 + (i % 4)), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 })); streaks.add(s); }
const human = reg(P.human());
const rad = reg(P.radiation());
const geiger = reg(new THREE.Group());
for (let i = 0; i < 30; i++) geiger.add(new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), P.MAT.glow(0x7aff5a, 3)));
const mush = reg(P.mushroom());
const smoke = reg(new THREE.Group());
for (let i = 0; i < 16; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 10), P.MAT.matte(0x555555, 1)); s.material.transparent = true; smoke.add(s); }
const rings = reg(new THREE.Group());
for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.08, 12, 48), P.MAT.glow(0xffd63c, 2.5)); r.rotation.x = Math.PI / 2; rings.add(r); }
const drain = reg(P.drain());
const stove = reg(P.stove());
const fridge = reg(P.roundedBox(2.6, 5.4, 2.4, 0.15, P.MAT.glossy(0xf4f6f8, 0.25)));
const sun = reg(P.sun());
const box = reg(P.cardboard());
const bag = reg(P.bag());
const micro = reg(P.microwave());
const ooth = reg(P.ootheca());
const confetti = reg(new THREE.Group());
const confCols = [0xff50b4, 0xffd63c, 0x3cd2ff, 0x46e682, 0xff7a2a];
for (let i = 0; i < 90; i++) { const c = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.24), new THREE.MeshStandardMaterial({ color: confCols[i % 5], side: THREE.DoubleSide, roughness: 0.4 })); confetti.add(c); }
const hole = reg(new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.6, 0.4), new THREE.MeshBasicMaterial({ color: 0x050302 })));
const spray = reg(P.spray());
const mist = reg(new THREE.Group());
for (let i = 0; i < 26; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 10), new THREE.MeshStandardMaterial({ color: 0xe8fff0, transparent: true, opacity: 0.35, roughness: 1 })); mist.add(s); }
const shield = reg(P.shieldBubble());
const slipper = reg(P.slipper());
const bubble = reg(P.bubble3d());

// ---------- utilidades ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eio = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const eout = (x) => 1 - Math.pow(1 - x, 3);
const back = (x) => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const cam = new THREE.PerspectiveCamera(30, W / H, 0.1, 200);
const look = new THREE.Vector3();
function setCam(px, py, pz, lx, ly, lz, fov = 30) { cam.position.set(px, py, pz); look.set(lx, ly, lz); cam.fov = fov; }
function theme(top, bot, glow, floorCol = null, fog = null) {
  skyU.top.value.set(top); skyU.bot.value.set(bot); skyU.glow.value.set(glow);
  floor.visible = floorCol !== null; if (floorCol !== null) floorMat.color.set(floorCol);
  scene.fog.color.set(fog ?? bot);
}
function show(...os) { os.forEach((o) => { o.visible = true; }); }
function project(x, y, z) { const v = new THREE.Vector3(x, y, z).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }

// ---------- texto 2D ----------
const YEL = "#ffd63c", RED = "#ff4048", CY = "#3cd2ff", GRN = "#5aff7a", PINK = "#ff50b4";
function popK(t, t0, d = 0.28) { if (t < t0) return 0; const x = seg(t, t0, t0 + d); return back(x); }
function text(str, x, y, size, o = {}) {
  const k = o.k ?? 1; if (k <= 0.001) return;
  g2.save(); g2.translate(x, y); g2.rotate(o.rot ?? 0); g2.scale(k, k);
  g2.font = `${o.weight ?? ""} ${size}px ${o.font ?? "Anton"}`.trim();
  g2.textAlign = o.align ?? "center"; g2.textBaseline = "middle";
  g2.globalAlpha = o.alpha ?? 1;
  let w = g2.measureText(str).width; const maxW = o.maxW ?? 840;
  if (w > maxW) { const s = maxW / w; g2.scale(s, s); }
  if (o.box) { const bw = w + size * 0.6, bh = size * 1.25; g2.fillStyle = o.box; roundRect(-bw / 2, -bh / 2, bw, bh, size * 0.22); g2.fill(); if (o.boxStroke) { g2.lineWidth = 8; g2.strokeStyle = o.boxStroke; g2.stroke(); } }
  g2.lineJoin = "round";
  if (o.stroke !== false) {
    g2.shadowColor = "rgba(0,0,0,0.55)"; g2.shadowBlur = 0; g2.shadowOffsetY = size * 0.07;
    g2.lineWidth = size * (o.sw ?? 0.16); g2.strokeStyle = o.strokeCol ?? "#000"; g2.strokeText(str, 0, 0);
    g2.shadowColor = "transparent";
  }
  if (o.glow) { g2.shadowColor = o.glow; g2.shadowBlur = size * 0.4; }
  g2.fillStyle = o.fill ?? "#fff"; g2.fillText(str, 0, 0);
  g2.restore();
}
function roundRect(x, y, w, h, r) { g2.beginPath(); g2.moveTo(x + r, y); g2.arcTo(x + w, y, x + w, y + h, r); g2.arcTo(x + w, y + h, x, y + h, r); g2.arcTo(x, y + h, x, y, r); g2.arcTo(x, y, x + w, y, r); g2.closePath(); }
// título em duas linhas com pop
function head(t, t0, l1, l2, c2 = YEL, y = 300, s1 = 92, s2 = 150) {
  const k = popK(t, t0);
  if (l1) text(l1, 540, y, s1, { k });
  if (l2) text(l2, 540, y + (l1 ? s1 * 0.6 + s2 * 0.62 : 0), s2, { k: popK(t, t0 + 0.08), fill: c2 });
}
function stamp(t, t0, str, col = RED, y = 760, size = 110) {
  const k = popK(t, t0, 0.22); if (!k) return;
  const kk = t - t0 < 0.22 ? lerp(2.2, 1, eout(seg(t, t0, t0 + 0.22))) : 1;
  text(str, 540, y, size, { k: kk, rot: -0.08, fill: "#fff", box: col, boxStroke: "#fff", stroke: false, alpha: clamp((t - t0) / 0.08) });
}
function pill(t, t0, str, x, y, col = YEL, size = 58) {
  const k = popK(t, t0); if (!k) return;
  text(str, x, y, size, { k, fill: "#111", box: col, stroke: false });
}
function counter(t, t0, t1, to, fmt, x, y, size, col = YEL) {
  if (t < t0) return; const v = Math.round(to * eout(seg(t, t0, t1)));
  const bump = t > t1 ? 1 + 0.12 * Math.exp(-(t - t1) * 8) : 1;
  text(fmt(v), x, y, size, { k: popK(t, t0) * bump, fill: col, glow: col });
}
const nf = (v) => v.toLocaleString("pt-BR");

// legendas palavra a palavra (blocos de até 3 palavras)
const chunks = [];
{
  let cur = [];
  TL.words.forEach((w, i) => {
    const prev = TL.words[i - 1];
    if (cur.length && (cur.length >= 3 || prev.line !== w.line || w.t - (prev.t + prev.d) > 0.35 || /[.?!…,:]$/.test(prev.w))) { chunks.push(cur); cur = []; }
    cur.push(w);
  });
  if (cur.length) chunks.push(cur);
}
function captions(t) {
  let ci = -1;
  for (let i = 0; i < chunks.length; i++) if (chunks[i][0].t <= t + 0.02) ci = i;
  if (ci < 0) return;
  const ch = chunks[ci], last = ch[ch.length - 1];
  if (t > last.t + last.d + 0.6) return;
  const size = 72; g2.font = `900 ${size}px Mont`;
  const words = ch.map((w) => w.w.toUpperCase());
  const sp = size * 0.5; const ws = words.map((w) => g2.measureText(w).width);
  let total = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
  const sc = Math.min(1, 820 / total);
  let x = 540 - total * sc / 2; const y = 1460;
  const k0 = 0.85 + 0.15 * popK(t, ch[0].t, 0.18);
  ch.forEach((w, i) => {
    const active = t >= w.t && (i === ch.length - 1 || t < ch[i + 1].t);
    const cx = x + ws[i] * sc / 2;
    text(words[i], cx, y, size * sc, { font: "Mont", weight: 900, fill: active ? YEL : "#fff", sw: 0.22, k: k0 * (active ? 1.1 : 1), maxW: 2000 });
    x += (ws[i] + sp) * sc;
  });
}

// ---------- cenas ----------
const SH = TL.shots;
const shotEnd = (i) => (i + 1 < SH.length ? SH[i + 1].t0 : TL.DUR);
let overlay = [];         // funções de desenho 2D da cena atual
const O = (f) => overlay.push(f);
const flyHead = (t, t0, x0, y0, z0, vx = 1.6, vy = 7, vz = 1.4) => {
  const k = t - t0; if (k < 0) return;
  Hd.visible = true;
  const g = 11; const tl = (vy + Math.sqrt(vy * vy + 2 * g * (y0 - 0.32))) / g;
  const kk = Math.min(k, tl);
  Hd.position.set(x0 + vx * kk, Math.max(0.32, y0 + vy * kk - 0.5 * g * kk * kk), z0 + vz * kk);
  Hd.rotation.set(kk * 9, kk * 3, kk * 5);
  if (k > tl) { const b = k - tl; Hd.position.y = 0.32 + Math.abs(Math.sin(b * 9)) * 0.5 * Math.exp(-b * 5); Hd.rotation.z = tl * 5 + b * 1.5 * Math.exp(-b); }
};
function placeR(o, x, y, z, ry = 0) { o.group.position.set(x, y, z); o.group.rotation.set(0, ry, 0); }

const S = {
  hook(t, lt, d) {
    theme(0x3a1a10, 0x0b0504, 0x7a3a18, 0xd8c8b0);
    const z = -3.2 + t * 0.9;
    placeR(R, 0, 0, z, 0); show(R.group);
    const off = t > Wt.cab;
    R.update(t, { walk: t * 4.2, head: !off, look: Math.sin(t * 3) * 0.5 });
    if (off) { R.group.rotation.y = Math.sin((t - Wt.cab) * 9) * 0.12 * Math.exp(-(t - Wt.cab)); flyHead(t, Wt.cab, 0, 0.9, z + 1.25); }
    const p = seg(t, 0, d);
    setCam(lerp(1.5, 3.2, p), lerp(2.6, 3.4, p), lerp(9.5, 8.8, p), 0, 0.7, z + 0.6);
    O(() => { head(t, Wt.cab + 0.15, "ARRANCARAM A", "CABEÇA", RED); counter(t, Wt.cont, Wt.sem, 7, (v) => `VIVA POR ${v} DIA${v > 1 ? "S" : ""}`, 540, 640, 90, YEL); });
  },
  semana(t, lt, d) {
    theme(0x22183a, 0x07060f, 0x4a3a8a, 0xc8bca8);
    show(calendar, R.group); calendar.position.set(0, 2.6, 1.5); calendar.rotation.set(-0.1, Math.sin(t * 4) * 0.15, 0); calendar.scale.setScalar(1.25);
    calendar.userData.set(1 + Math.min(6, Math.floor(seg(t, SH[1].t0, SH[2].t0 - 0.05) * 7)));
    placeR(R, 2.2, 0, -2 + lt, -0.4); R.update(t, { walk: t * 4, head: false });
    setCam(0, 3.5, 11, 0, 2.2, 0);
    O(() => head(t, SH[1].t0, null, "1 SEMANA", YEL, 330, 0, 170));
  },
  sede(t, lt, d) {
    theme(0x3a1a10, 0x0b0504, 0x2a6aa0, 0xd8c8b0);
    show(R.group, drop);
    const tf = Wt.sede, k = seg(t, tf - 0.1, tf + 0.25);
    const walk = Math.min(t, tf) * 3.2 - Math.max(0, Math.min(t, tf) - (tf - 1.2)) * 1.5;
    placeR(R, -0.6, 0, -2.2 + Math.min(lt, tf - SH[2].t0) * 0.45, 0.25);
    R.group.rotation.z = Math.PI * eio(k); R.group.position.y = 0.9 * Math.sin(Math.PI * k * 0.5) ** 0.7 * (k > 0 ? 1 : 0);
    R.update(t, { walk: k > 0 ? t * 9 : walk, stride: k > 0 ? 0.5 : 1, head: false });
    drop.position.set(1.4, 1.15 + 0.08 * Math.sin(t * 4), 2.6); drop.scale.setScalar(0.55 + 0.15 * popK(t, tf, 0.3));
    setCam(5.5, 4.2, 9, 0.2, 0.6, 0.3);
    O(() => { head(t, SH[2].t0 + 0.1, "SABE DO QUE", "ELA MORREU?", "#fff"); stamp(t, tf, "DE SEDE", CY, 760, 150); });
  },
  marca(t, lt, d) {
    theme(0xff50b4, 0x5a0a3a, 0xffd63c, null);
    placeR(R, 0, 0, 0, 0); show(R.group);
    R.update(t, { walk: 0, scared: true, look: Math.sin(t * 25) * 0.6, blink: 0 });
    const z = 1.2; setCam(Math.sin(t * 2) * 0.3, 1.25, lerp(4.6, 3.9, seg(lt, 0, d)), 0, 0.92, z, 30);
    O(() => {
      const k = popK(t, SH[3].t0, 0.3);
      text("PERA,", 540, 380, 230, { k, fill: YEL, rot: -0.06 + 0.02 * Math.sin(t * 20), sw: 0.13 });
      text("OI?", 540, 590, 280, { k: popK(t, SH[3].t0 + 0.12, 0.3), fill: "#fff", rot: 0.05, sw: 0.13 });
    });
  },
  t300(t, lt, d) {
    theme(0xff8a3a, 0x3a0a28, 0xffc070, null, 0x5a1a30);
    show(R.group, rock, volcano, lava, ferns);
    rock.position.set(0, -0.6, 0); volcano.position.set(-9, 2, -26); lava.position.set(-9, 6.8, -26); lava.scale.setScalar(1 + 0.08 * Math.sin(t * 6));
    placeR(R, 0, 0.42, 0, 0.3); R.update(t, { walk: 0, antenna: 1.5 });
    const a = lerp(-0.7, 0.7, eio(seg(lt, 0, d)));
    setCam(Math.sin(a) * 12, 5, Math.cos(a) * 12, 0, 1.2, 0);
    O(() => {
      text("HÁ MAIS DE", 540, 260, 80, { k: popK(t, SH[4].t0) });
      counter(t, SH[4].t0, Wt.t300, 300, (v) => `${v}`, 540, 430, 250);
      text("MILHÕES DE ANOS", 540, 600, 96, { k: popK(t, SH[4].t0 + 0.15) });
    });
  },
  dino(t, lt, d) {
    theme(0xff7a3a, 0x3a0a28, 0xffb060, null, 0x5a1a30);
    show(R.group, trex, volcano, lava);
    volcano.position.set(-9, 2, -26); lava.position.set(-9, 6.8, -26);
    const imp = Wt.mor, ki = seg(t, imp, imp + 0.6);
    trex.position.set(lerp(-3.5, -0.3, seg(t, SH[5].t0, imp)), 0.6 + (ki ? 0 : Math.abs(Math.sin(t * 6)) * 0.25), -9); trex.rotation.set(0, 0, -Math.PI / 2 * eio(ki)); trex.scale.setScalar(0.65);
    trexMat.color.set(0x5aa84a).lerp(new THREE.Color(0x555555), ki);
    if (t > imp - 0.55 && t < imp) { show(meteor); const k = seg(t, imp - 0.55, imp); meteor.position.set(lerp(14, 3, k), lerp(22, 0.5, k), lerp(-12, -16, k)); meteor.scale.setScalar(1.3); }
    if (t >= imp) { show(boomBall); const k = t - imp; boomBall.position.set(3, 0, -16); boomBall.scale.setScalar(2 + k * 22); boomBall.material.opacity = Math.max(0, 1 - k * 1.1); }
    placeR(R, 0.6, 0, 2.5, -0.35); R.update(t, { walk: 0, antenna: 1.2, look: -0.5, blink: t > imp + 0.4 && t < imp + 0.55 ? 1 : 0 });
    setCam(0.5, 4, 22, -0.3, 1.8, -2);
    O(() => { head(t, SH[5].t0, "VIRAM OS DINOS", "NASCER...", "#fff"); if (t > imp) { g2.fillStyle = `rgba(255,240,200,${Math.max(0, 1 - (t - imp) * 3)})`; g2.fillRect(0, 0, W, H); stamp(t, imp + 0.05, "...E MORRER", RED, 700, 120); } });
  },
  esp(t, lt, d) {
    theme(0x0a3a4a, 0x020a12, 0x1a8aa0, 0x2a3a40);
    show(R.group, spir, air);
    placeR(R, 0, 0, 0, 0); const off = t > Wt.opc;
    R.update(t, { walk: t * 1.2, stride: 0.5, head: !off, scared: off });
    spir.position.copy(R.group.position);
    spir.children.forEach((s, i) => s.scale.setScalar(1 + 0.6 * Math.max(0, Math.sin(t * 7 - i * 0.5))));
    air.children.forEach((s, i) => {
      const j = i % 14, sp = spir.children[j], ph = ((t * 0.9 + hash(i)) % 1);
      s.position.set(sp.position.x + Math.sign(sp.position.x) * (1 - ph) * 2.2, sp.position.y + (hash(i + 3) - 0.5) * (1 - ph) * 1.6, sp.position.z + (hash(i + 7) - 0.5) * (1 - ph) * 1.4);
      s.scale.setScalar(ph < 0.95 ? 1 : 0);
    });
    if (off) flyHead(t, Wt.opc, 0, 0.9, 1.2, 1.8, 6, 1.0);
    const p = seg(lt, 0, d);
    setCam(lerp(8.5, 7.2, p), lerp(4.5, 3.6, p), lerp(3.5, 5.5, p), 0, 0.5, -0.3);
    O(() => {
      head(t, Wt.fur - 0.1, "RESPIRAM POR", "FURINHOS", CY);
      text("NO CORPO TODO", 540, 590, 80, { k: popK(t, Wt.fur + 0.3) });
      if (off) stamp(t, Wt.opc, "CABEÇA = OPCIONAL", RED, 800, 96);
    });
  },
  min40(t, lt, d) {
    theme(0x0a7ab0, 0x021630, 0x3ab0e0, 0xc9b58a, 0x0a3a60);
    show(R.group, bubbles, watch);
    placeR(R, 0, 0, 0, 0.2); R.update(t, { walk: 0, antenna: 0.4, blink: 1, curl: 0.1 });
    R.body.scale.set(1.04 + 0.03 * Math.sin(t * 3), 1.06, 1);
    bubbles.children.forEach((b, i) => { const ph = (t * 0.35 + hash(i)) % 1; b.position.set((hash(i + 1) - 0.5) * 9, ph * 12 - 1, (hash(i + 2) - 0.5) * 8); });
    watch.position.set(1.8, 2.2, -2); watch.rotation.set(0.1, Math.sin(t * 2) * 0.3, 0); watch.scale.setScalar(0.8);
    watch.userData.hand.rotation.z = -t * 9;
    setCam(0, 5, 12, 0, 2.2, 0);
    O(() => { head(t, SH[7].t0, "SEGURAM A", "RESPIRAÇÃO", "#fff", 240); counter(t, SH[7].t0, Wt.t40, 40, (v) => `${v} MIN`, 540, 640, 180, CY); });
  },
  mes(t, lt, d) {
    theme(0x8a3a10, 0x1a0804, 0xffa040, 0xd8c8b0);
    show(R.group, calendar, plate);
    calendar.position.set(-1.0, 1.7, -3.5); calendar.scale.setScalar(1.0); calendar.rotation.set(-0.1, 0, 0);
    calendar.userData.set(1 + Math.min(29, Math.floor(seg(lt, 0, d * 0.8) * 30)));
    plate.position.set(0, 0.08, 3.2);
    placeR(R, 0, 0, -0.5, 0); R.update(t, { walk: 0, scared: true, antenna: 0.3, curl: 0.8 }); R.body.scale.x = 0.85;
    setCam(0, 6, 12, 0, 1.8, 0.5);
    O(() => head(t, SH[8].t0, "1 MÊS", "SEM COMER", YEL, 280, 150, 120));
  },
  comida(t, lt, d) {
    theme(0xffc83c, 0xff5a1e, 0xffffff, 0xf2e6d0, 0xff7a3a);
    show(R.group, plate);
    plate.position.set(0, 0.08, 3.0);
    const ts = [Wt.cola, Wt.sabao, Wt.papel, Wt.cabelo, Wt.pele];
    let chomp = 0;
    foods.forEach((f, i) => {
      const t0 = ts[i] - 0.2, t1 = (ts[i + 1] ?? ts[i] + 1.2) - 0.25;
      if (t < t0 || t > t1 + 0.25) return; show(f);
      const fall = eout(seg(t, t0, t0 + 0.3)), eat = seg(t, t1, t1 + 0.25);
      f.position.set(0, lerp(7, 0.85, fall) + 0.1 * Math.sin(t * 5), lerp(3.0, 2.0, eat));
      f.rotation.set(0.3, t * 1.5, 0.2); f.scale.setScalar(1.1 * (1 - eat));
      if (eat > 0 && eat < 1) chomp = Math.sin(eat * Math.PI * 6);
    });
    if (t > Wt.pele - 0.2) { show(flakes); flakes.children.forEach((f, i) => { const ph = (t * 0.5 + hash(i)) % 1; f.position.set((hash(i + 4) - 0.5) * 6, 7 - ph * 7, 1 + (hash(i + 9) - 0.5) * 4); f.rotation.set(t * 2 + i, t + i, 0); }); }
    placeR(R, 0, 0, -0.6, 0); R.update(t, { walk: 0, antenna: 1.2, look: 0 });
    R.head.rotation.x = 0.1 + Math.abs(chomp) * 0.35;
    setCam(0, 5.2, 11.5, 0, 1.3, 0.8);
    O(() => {
      head(t, Wt.vale - 0.1, "QUANDO COMEM,", "VALE TUDO", "#fff", 250, 80, 150);
      const lab = ["COLA", "SABÃO", "PAPEL", "CABELO", "PELE MORTA"];
      ts.forEach((ti, i) => { const t1 = (ts[i + 1] ?? ti + 2); if (t >= ti && t < t1) pill(t, ti, lab[i], 540, 640, i === 4 ? PINK : YEL, 80); });
    });
  },
  fresta(t, lt, d) {
    theme(0x5a2a1a, 0x140806, 0xd08050, 0xcfc2ac);
    show(R.group, wall);
    wall.position.set(-3.5, 0.28 + 3, 0); wall.scale.set(1, 1, 1);
    const p = -2.35 + 1.6 * (t - (Wt.ach - 0.3));
    placeR(R, 0, 0, p, 0);
    const front = p + 1.75, backZ = p - 2.45, under = front > -0.75 && backZ < 0.75;
    const sq = clamp(Math.min(front + 1.0, 1.25 - backZ) / 0.45);
    R.update(t, { walk: t * 3.4, stride: under ? 0.6 : 1, head: true, scared: under });
    R.body.scale.y = lerp(1, 0.27, sq);
    setCam(6.8, 2.0, 3.6, -0.3, 0.6, 0.4, 32);
    O(() => {
      head(t, Wt.tres - 0.1, "FRESTA DE", "3 MILÍMETROS", YEL, 260);
      const [x1, y1] = project(0.9, 0.28, 0.7), [, y0] = project(0.9, 0, 0.7);
      g2.strokeStyle = YEL; g2.lineWidth = 6; g2.beginPath(); g2.moveTo(x1 + 30, y0); g2.lineTo(x1 + 30, y1); g2.stroke();
      text("3 mm", x1 + 100, (y0 + y1) / 2, 54, { align: "left", fill: YEL, k: popK(t, Wt.tres) });
      if (t > Wt.ach) stamp(t, Wt.ach, "ACHATA ATÉ 1/4", RED, 700, 100);
    });
  },
  peso(t, lt, d) {
    theme(0x3a3a5a, 0x08080f, 0x6a6aa0, 0xbab4a8);
    show(R.group, weight);
    const tl = TL.sfx.booms[2], k = seg(t, tl - 0.35, tl);
    const imp = t > tl ? Math.exp(-(t - tl) * 6) * Math.sin((t - tl) * 30) : 0;
    placeR(R, 0, 0, 0, 0.5); R.update(t, { walk: 0, stride: 1.4, angry: t > Wt.mach, look: 0, scared: t > tl && t < Wt.mach });
    R.body.scale.y = t > tl ? 1 - 0.3 * Math.abs(imp) : 1;
    weight.position.set(0, lerp(14, 1.55 + 0.85 * (R.body.scale.y - 1), eio(k) ** 2), -0.3); weight.rotation.set(0, 0.4, 0); weight.scale.setScalar(0.6);
    setCam(5, 6.5, 13, 0, 1.0, 0);
    O(() => { counter(t, Wt.t900 - 0.1, tl, 900, (v) => `${v}X`, 540, 330, 200, YEL); text("O PRÓPRIO PESO", 540, 500, 90, { k: popK(t, Wt.t900) }); if (t > Wt.mach) stamp(t, Wt.mach, "E NEM SE MACHUCA", GRN, 760, 92); });
  },
  corre(t, lt, d) {
    theme(0xffd23c, 0xff4a1e, 0xffffff, 0xf0e2c8, 0xff8a3a);
    show(R.group, streaks);
    floorMap.offset.y = t * 3.2;
    placeR(R, 0, 0, 0, 0); R.update(t, { walk: t * 13, antenna: 0.4, curl: 0.05, angry: true });
    R.group.position.y = 0.05 * Math.abs(Math.sin(t * 40));
    streaks.children.forEach((s, i) => { const ph = (t * 2.2 + hash(i)) % 1; s.position.set((hash(i + 1) - 0.5) * 8, 0.2 + hash(i + 2) * 3, 10 - ph * 30); });
    setCam(4.5 + Math.sin(t * 9) * 0.1, 2.2, 8.5, 0, 0.8, 0.6, 34);
    O(() => { counter(t, Wt.t50 - 0.1, Wt.t50 + 0.4, 50, (v) => `${v}X`, 540, 300, 210); text("O TAMANHO DO CORPO", 540, 460, 76, { k: popK(t, Wt.t50 + 0.1) }); text("POR SEGUNDO", 540, 550, 76, { k: popK(t, Wt.t50 + 0.25), fill: YEL }); });
  },
  kmh(t, lt, d) {
    theme(0x2a6aff, 0x0a1440, 0x9ad0ff, 0xd8d0c0);
    show(R.group, human, streaks);
    floorMap.offset.y = t * 6;
    human.position.set(-1.1, 0, -1.5); human.rotation.y = 0.3; human.scale.setScalar(1);
    R.group.scale.setScalar(1.0); placeR(R, 1.5, 0, 0.3, -0.2); R.update(t, { walk: t * 13, angry: true, antenna: 0.3, curl: 0 });
    streaks.children.forEach((s, i) => { const ph = (t * 3 + hash(i)) % 1; s.position.set((hash(i + 1) - 0.5) * 10, 0.2 + hash(i + 2) * 5, 10 - ph * 30); });
    setCam(0, 4.5, 21, 0, 2.6, 0);
    O(() => {
      head(t, Wt.tam - 0.1, "SE FOSSE DO", "SEU TAMANHO", "#fff", 250, 84, 110);
      const v = 300 * eout(seg(t, Wt.t300k - 0.4, Wt.t300k + 0.3));
      const cx = 540, cy = 690, r = 130;
      g2.lineWidth = 22; g2.strokeStyle = "rgba(255,255,255,0.25)"; g2.beginPath(); g2.arc(cx, cy, r, Math.PI * 0.8, Math.PI * 2.2); g2.stroke();
      g2.strokeStyle = RED; g2.beginPath(); g2.arc(cx, cy, r, Math.PI * 0.8, Math.PI * (0.8 + 1.4 * v / 300)); g2.stroke();
      text(`${Math.round(v)} KM/H`, cx, cy + 20, 92, { fill: YEL, k: popK(t, Wt.tam) });
    });
  },
  rad(t, lt, d) {
    theme(0x2a7a1a, 0x041204, 0x7aff5a, 0x3a4a30, 0x0a2a0a);
    show(R.group, rad, geiger);
    rad.position.set(0, 4.6, -3); rad.rotation.set(0, 0, t * 0.8); rad.scale.setScalar(2.2 * popK(t, Wt.bomba, 0.4) || 0.001);
    placeR(R, 0, 0, 0.5, 0); R.update(t, { walk: 0, antenna: 1.3, look: Math.sin(t * 2) * 0.4 });
    accent.visible = true; accent.color.set(0x5aff3a); accent.intensity = 40; accent.position.set(0, 2.5, 3);
    geiger.children.forEach((s, i) => { const a = t * (0.6 + hash(i)) + i; s.position.set(Math.cos(a) * (2.4 + hash(i + 1) * 2), 0.5 + hash(i + 2) * 4, Math.sin(a) * (2 + hash(i + 3) * 2)); });
    setCam(0, 4.5, 13, 0, 2.2, 0);
    O(() => { head(t, Wt.bomba - 0.1, "E A BOMBA", "ATÔMICA?", GRN, 250); counter(t, Wt.t10 - 0.2, Wt.t10 + 0.2, 10, (v) => `${v}X MAIS`, 540, 640, 150, GRN); text("RADIAÇÃO QUE A GENTE", 540, 760, 70, { k: popK(t, Wt.t10 + 0.3) }); });
  },
  frita(t, lt, d) {
    const ex = Wt.exp, k = seg(t, ex, ex + 1.2);
    theme(0xff8a3a, 0x2a0804, 0xffd070, 0x5a4030);
    show(mush, smoke);
    mush.position.set(2.5, -3 + 3 * eout(k), -14); mush.scale.setScalar(0.4 + 1.0 * eout(k));
    const fried = t > ex + 0.12;
    if (fried) { show(D.group); placeR(D, 0, 0.75, 0.5, 0.3); D.group.rotation.z = Math.PI; D.update(t, { walk: t * 6, stride: 0.3, blink: 1 }); }
    else { show(R.group); placeR(R, 0, 0, 0.5, 0.3); R.update(t, { walk: 0, scared: true }); }
    smoke.children.forEach((s, i) => { const ph = (t * 0.6 + hash(i)) % 1; s.position.set((hash(i + 1) - 0.5) * 1.5 + ph * 0.6, 0.8 + ph * 4, 0.5 + (hash(i + 2) - 0.5) * 2); s.scale.setScalar(0.4 + ph * 1.6); s.material.opacity = fried ? 0.6 * (1 - ph) : 0; });
    setCam(0, 4.5, 17, 0, 2.2, -2);
    O(() => {
      if (t > ex) { g2.fillStyle = `rgba(255,250,230,${Math.max(0, 1 - (t - ex) * 2.5)})`; g2.fillRect(0, 0, W, H); }
      head(t, ex + 0.1, "MAS A EXPLOSÃO", "FRITA ELAS", YEL, 250, 84, 150);
      stamp(t, Wt.mito, "MITO PELA METADE", RED, 760, 100);
    });
  },
  especies(t, lt, d) {
    theme(0x2a2a3a, 0x0a0a12, 0x6a6a9a, 0xe4dccc);
    const cut = Wt.t30;
    crowd.forEach((c, i) => {
      if (i >= 24) return; show(c);
      const col = i % 4, row = Math.floor(i / 4);
      const keep = i === 5 || i === 10 || i === 17;
      const out = keep ? 0 : eio(seg(t, cut + hash(i) * 0.3, cut + 0.5 + hash(i) * 0.3));
      const k = popK(t, SH[16].t0 + i * 0.04, 0.3);
      c.position.set((col - 1.5) * 2.15 + (hash(i) - 0.5) * 0.3, -3 * out, (row - 2.5) * 2.9 + (hash(i + 5) - 0.5) * 0.3);
      c.rotation.set(0, (hash(i + 2) - 0.5) * 0.8 + Math.sin(t * 2 + i) * 0.1, 0);
      c.scale.setScalar(0.5 * k * (1 - out));
      if (keep && t > cut) { const r = rings.children[[5, 10, 17].indexOf(i)]; show(rings); r.visible = true; r.position.set(c.position.x, 0.05, c.position.z + 0.2); r.scale.setScalar(popK(t, cut + 0.3)); }
    });
    rings.children.forEach((r, j) => { if (j > 2) r.visible = false; });
    setCam(0, 26, 7.5, 0, 0, 0.6);
    O(() => {
      text("MAIS DE", 540, 240, 76, { k: popK(t, SH[16].t0) });
      counter(t, SH[16].t0, Wt.t4m, 4000, (v) => nf(v), 540, 380, 200);
      text("ESPÉCIES", 540, 520, 100, { k: popK(t, SH[16].t0 + 0.2), fill: YEL });
      if (t > cut) stamp(t, cut + 0.2, "SÓ 30 MORAM COM A GENTE", RED, 1260, 58);
    });
  },
  esgoto(t, lt, d) {
    theme(0x2a4a6a, 0x060e18, 0x6aa0d0, 0xdfe8f0);
    floorMat.color.set(0xdfe8f0);
    show(drain, R.group); drain.position.set(0, 0.01, 0);
    const up = eio(seg(t, Wt.sobe - 0.2, Wt.sobe + 0.5));
    placeR(R, 0, lerp(-0.75, 0, up), lerp(-0.6, 0.8, up) + Math.max(0, t - Wt.sobe - 0.5) * 1.2, 0);
    R.group.rotation.x = lerp(-0.5, 0, up);
    R.update(t, { walk: up > 0 ? t * 4 : t * 0.5, antenna: 1.6, look: Math.sin(t * 3) * 0.6 });
    setCam(0, 8.5, 8.5, 0, 0.3, 0.8);
    O(() => { pill(t, SH[17].t0 + 0.1, "BARATA DE ESGOTO", 540, 300, YEL, 76); head(t, Wt.sobe - 0.2, null, "SOBE PELO RALO", "#fff", 470, 0, 110); });
  },
  franc(t, lt, d) {
    theme(0xffa34a, 0x3a1a08, 0xffe0a0, 0xe8dcc8);
    show(stove, fridge, F.group);
    stove.position.set(-1.65, 1.5, -1); fridge.position.set(1.65, 2.7, -1);
    const out = eio(seg(t, SH[18].t0 + 0.3, Wt.gel));
    F.group.scale.setScalar(0.55); placeR(F, 0.05, 0, lerp(-2.2, 1.0, out), 0);
    F.update(t, { walk: out > 0 && out < 1 ? t * 5 : 0, look: Math.sin(t * 4) * 0.7, antenna: 1.5 });
    setCam(0, 3.2, 14.5, 0, 1.0, 0);
    O(() => { pill(t, SH[18].t0 + 0.05, "FRANCESINHA", 540, 300, PINK, 80); head(t, SH[18].t0 + 0.4, "MORA NA SUA", "COZINHA", YEL, 450, 76, 120); if (t > Wt.gel) text("atrás da geladeira e do fogão", 540, 680, 52, { font: "Mont", weight: 900, k: popK(t, Wt.gel) }); });
  },
  voa(t, lt, d) {
    theme(0xff8a1a, 0xffe08a, 0xffffff, 0xf0d8a8, 0xffc070);
    show(R.group, sun);
    sun.position.set(2.5, 9.5, -8); sun.rotation.z = t * 0.5; sun.scale.setScalar(2.2);
    const dive = seg(t, Wt.cara - 0.45, Wt.cara);
    const x = Math.sin(t * 1.3) * 1.2, y = 2.6 + Math.sin(t * 2.2) * 0.4;
    placeR(R, lerp(x, 0, dive), lerp(y, 3.2, dive), lerp(-1, 10.5, dive * dive), Math.sin(t * 1.3) * 0.3);
    R.group.rotation.x = -0.25;
    R.update(t, { walk: t * 2, wings: 1, angry: t > Wt.esc, antenna: 1.5 });
    setCam(0, 3.4, 13, 0, 3.0, 0);
    O(() => {
      head(t, Wt.voa - 0.1, "ELA", "VOA", YEL, 250, 90, 170);
      if (t > Wt.cal) pill(t, Wt.cal, "QUANDO FAZ CALOR  40°C", 540, 600, RED, 60);
      if (t > Wt.cara) {
        g2.strokeStyle = "rgba(255,255,255,0.9)"; g2.lineWidth = 5;
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + 0.2; g2.beginPath(); g2.moveTo(540, 900); let px = 540, py = 900; for (let s = 1; s < 5; s++) { px += Math.cos(a + (hash(i * 5 + s) - 0.5)) * 110; py += Math.sin(a + (hash(i * 5 + s) - 0.5)) * 110; g2.lineTo(px, py); } g2.stroke(); }
        g2.fillStyle = `rgba(255,255,255,${Math.max(0, 0.8 - (t - Wt.cara) * 3)})`; g2.fillRect(0, 0, W, H);
        stamp(t, Wt.cara + 0.05, "NA SUA CARA", RED, 900, 120);
      }
    });
  },
  carona(t, lt, d) {
    theme(0x3a6a5a, 0x0a1612, 0x8ad0b0, 0xd8ccb4);
    show(box, bag, micro, R.group);
    box.position.set(-5, 0.7, 0); bag.position.set(0, 0.9, 0); micro.position.set(5, 0.65, 0);
    const ts = [Wt.caixa, Wt.sacola, Wt.eletro];
    let idx = 0; ts.forEach((ti, i) => { if (t >= ti - 0.35) idx = i; });
    const tops = [1.4, 1.8, 1.3], xs = [-5, 0, 5];
    const k = eout(seg(t, ts[idx] - 0.35, ts[idx] + 0.05));
    const camX = lerp(idx > 0 ? xs[idx - 1] : -5, xs[idx], eio(seg(t, ts[idx] - 0.5, ts[idx])));
    R.group.scale.setScalar(0.55); placeR(R, xs[idx] + 0.2, lerp(tops[idx] - 0.9, tops[idx] - 0.25, k), -0.9, 0); R.group.rotation.x = 0.45;
    R.update(t, { walk: 0, antenna: 1.5, look: Math.sin(t * 5) * 0.8 });
    setCam(camX * 0.85, 4.6, 11, camX * 0.85, 1.4, 0);
    O(() => {
      head(t, Wt.carona - 0.1, "CHEGAM DE", "CARONA", YEL, 260);
      const lab = ["CAIXA DE PAPELÃO", "SACOLA DO MERCADO", "ELETRODOMÉSTICO"];
      pill(t, ts[idx], lab[idx], 540, 1190, "#fff", 66);
    });
  },
  ovos(t, lt, d) {
    theme(0x6a3a8a, 0x12081e, 0xd090ff, 0xe0d4c4);
    show(ooth);
    const op = seg(t, Wt.t40o - 0.15, Wt.t40o + 0.35);
    ooth.position.set(0, 0.75, 0); ooth.rotation.set(0, 0.6 + t * 0.2, 0); ooth.scale.setScalar(1.2 * (1 + 0.04 * Math.sin(t * 12) * (1 - op)));
    ooth.userData.halves.forEach((h, i) => { h.rotation.z = (i ? -1 : 1) * 0.9 * eout(op); h.position.y = 0.2 * op; });
    ooth.userData.rings.forEach((r) => { r.visible = op < 0.05; });
    if (op > 0) babies.forEach((b, i) => {
      show(b); const a = i / 40 * Math.PI * 2 + hash(i) * 0.3, dist = 0.4 + (2 + hash(i + 1) * 3.2) * eout(seg(t, Wt.t40o + hash(i) * 0.4, Wt.t40o + 1.6 + hash(i) * 0.6));
      b.position.set(Math.cos(a) * dist, 0, Math.sin(a) * dist * 1.1); b.rotation.set(0, Math.PI / 2 - a, 0); b.scale.setScalar(0.3 * popK(t, Wt.t40o + hash(i) * 0.3, 0.25));
      b.position.y = Math.abs(Math.sin(t * 9 + i)) * 0.06;
    });
    hats.forEach((h) => { h.visible = t > Wt.festa; });
    if (t > Wt.festa) { show(confetti); confetti.children.forEach((c, i) => { const ph = ((t - Wt.festa) * 0.45 + hash(i) * 0.3); c.position.set((hash(i + 1) - 0.5) * 9, 8 - ph * 9, (hash(i + 2) - 0.5) * 6); c.rotation.set(t * 5 + i, t * 3 + i, 0); }); }
    setCam(0, 11, 13, 0, 0.6, 0.5);
    O(() => { pill(t, Wt.caps, "CÁPSULA DE OVOS", 540, 300, PINK, 70); counter(t, Wt.t40o - 0.1, Wt.t40o + 0.6, 40, (v) => `${v} OVOS`, 540, 470, 150); if (t > Wt.festa) stamp(t, Wt.festa, "A FESTA TÁ MONTADA", YEL, 1240, 82); });
  },
  dia(t, lt, d) {
    theme(0x8ad0ff, 0xf0f6ff, 0xffffff, 0xd8ccb4, 0xcfe6ff);
    show(wall, hole); wall.position.set(0, 3, -1.2); hole.position.set(0, 1.9, -0.75);
    crowd.forEach((c, i) => {
      if (i >= 14) return; show(c);
      const col = i % 5, row = Math.floor(i / 5);
      c.scale.setScalar(0.32); c.position.set((col - 2) * 0.48 + (row % 2) * 0.2, 1.35 + row * 0.42, -0.95 + Math.sin(t * 6 + i) * 0.04); c.rotation.set(-0.3, (hash(i) - 0.5) * 0.6, 0);
    });
    const pop = Wt.cabe;
    show(R.group);
    if (t < pop) { R.group.scale.setScalar(0.32); placeR(R, 0.15, 1.9, -0.6 + Math.sin(t * 20) * 0.05, 0); R.update(t, { walk: t * 2, scared: true }); }
    else { const k = t - pop; R.group.scale.setScalar(lerp(0.32, 0.7, seg(k, 0, 0.3))); placeR(R, 0.15, Math.max(0, 1.9 + 3 * k - 9 * k * k), -0.6 + k * 4, 0); R.group.rotation.x = Math.min(k * 8, Math.PI * 2) ; R.update(t, { walk: t * 6, scared: true }); if (k > 0.75) { R.group.rotation.x = 0; R.group.position.z = -0.6 + 3 + (k - 0.75) * 2; } }
    setCam(0, 3, 9.5, 0, 1.9, 0);
    O(() => { head(t, Wt.dia - 0.15, "VIU BARATA", "DE DIA?", RED, 260); if (t > pop) stamp(t, pop, "O ESCONDERIJO LOTOU", RED, 1190, 80); });
  },
  veneno(t, lt, d) {
    theme(0x6a2a9a, 0x12051e, 0xb070ff, 0x40384a, 0x2a0a40);
    show(spray, mist, R.group);
    const sp = TL.sfx.spray;
    spray.scale.setScalar(0.65); spray.position.set(-1.0, 3.7, 0.5); spray.rotation.set(0, 0, -2.74 + 0.08 * popK(t, sp));
    mist.children.forEach((m, i) => { const ph = ((t - sp) * 1.2 + hash(i) * 0.6); m.visible = t > sp && ph < 1.4; m.position.set(-0.3 + ph * 0.9 + (hash(i + 3) - 0.5) * ph, 2.6 - ph * 1.7 + (hash(i + 1) - 0.5) * ph * 0.8, 0.5 + (hash(i + 2) - 0.5) * ph * 1.5); m.scale.setScalar(0.3 + ph * 1.2); m.material.opacity = 0.4 * (1 - ph / 1.4); });
    placeR(R, 0.6, 0, 0, -0.3); R.update(t, { walk: 0, angry: t > Wt.res, antenna: 1, look: -0.8 });
    if (t > Wt.res - 0.3) { show(shield); shield.position.set(0.6, 0.9, -0.3); shield.material.opacity = 0.18; shield.scale.set(2.6, 1.6, 3.2).multiplyScalar(popK(t, Wt.res - 0.3, 0.3)); }
    setCam(0, 4.2, 12, 0, 1.5, 0);
    O(() => { head(t, SH[23].t0, null, "VENENO?", GRN, 300, 0, 170); if (t > Wt.res) { text("RESISTENTES EM", 540, 560, 80, { k: popK(t, Wt.res) }); text("1 GERAÇÃO", 540, 680, 130, { k: popK(t, Wt.res + 0.1), fill: YEL }); } });
  },
  cta(t, lt, d) {
    theme(0xff4048, 0x2a0a40, 0xffd63c, 0xe0d4c4);
    show(R.group, slipper);
    const run = t > Wt.com + 0.6;
    placeR(R, 0, 0, 0.5, Math.sin(t * 3) * 0.3); R.update(t, { walk: t * (run ? 10 : 1), scared: true, look: Math.sin(t * 8) });
    slipper.position.set(0.2, 4.0 + Math.sin(t * 4) * 0.4, 0.5); slipper.rotation.set(0.3, 0.4, Math.sin(t * 4) * 0.25); slipper.scale.setScalar(1.3);
    bubble.position.set(0, 7.4, -1); bubble.rotation.y = Math.sin(t * 1.5) * 0.3; bubble.scale.setScalar(1.1 * popK(t, Wt.com - 0.2, 0.35));
    setCam(0, 5, 17, 0, 3.4, 0);
    O(() => {
      head(t, Wt.tampa - 0.1, "FECHA O RALO,", "TAMPA O LIXO", YEL, 220, 80, 100);
      if (t > Wt.com) {
        text("TIME", 290, 1170, 70, { k: popK(t, Wt.com + 0.4) }); text("MATA", 290, 1260, 120, { k: popK(t, Wt.com + 0.45), fill: RED });
        text("VS", 540, 1230, 70, { k: popK(t, Wt.com + 0.6), fill: YEL });
        text("TIME", 790, 1170, 70, { k: popK(t, Wt.com + 0.7) }); text("CORRE", 790, 1260, 120, { k: popK(t, Wt.com + 0.75), fill: CY });
      }
    });
  },
};

// tremida de câmera em pancadas
const shakeEv = [...TL.sfx.booms, ...TL.sfx.hits, TL.sfx.squash];
function shake(t) { let a = 0; shakeEv.forEach((e) => { if (t >= e) a += 0.22 * Math.exp(-(t - e) * 7); }); return a; }

function resetAll() {
  props.forEach((o) => { o.visible = false; });
  [R, F, D].forEach((r) => { r.group.visible = false; r.group.scale.setScalar(1); r.group.rotation.set(0, 0, 0); r.head.rotation.x = 0.1; r.body.scale.set(1, 1, 1); });
  crowd.forEach((c) => { c.visible = false; c.scale.setScalar(1); });
  babies.forEach((b) => { b.visible = false; });
  rings.children.forEach((r) => { r.visible = true; });
  Hd.visible = false; accent.visible = false; floorMap.offset.set(0, 0);
}

function renderFrame(t) {
  let i = 0; while (i + 1 < SH.length && SH[i + 1].t0 <= t) i++;
  const sh = SH[i], d = shotEnd(i) - sh.t0, lt = t - sh.t0;
  resetAll(); overlay = [];
  S[sh.id](t, lt, d);
  // câmera: leve respiração + tremida
  const sk = shake(t);
  cam.position.x += Math.sin(t * 1.3) * 0.08 + Math.sin(t * 47) * sk; cam.position.y += Math.sin(t * 1.7) * 0.05 + Math.cos(t * 53) * sk;
  cam.updateProjectionMatrix(); cam.lookAt(look);
  // luzes acompanham o alvo
  key.position.set(look.x + 4, look.y + 10, look.z + 6); key.target.position.copy(look);
  rim.position.set(look.x - 6, look.y + 4, look.z - 6); rim.target.position.copy(look);
  // poeira
  for (let j = 0; j < dustN; j++) { const s = dustSeed[j]; dustPos[j * 3] = look.x + (s[0] - 0.5) * 14 + Math.sin(t * 0.3 + j) * 0.3; dustPos[j * 3 + 1] = ((s[1] * 8 + t * 0.15 * (0.5 + s[3])) % 8); dustPos[j * 3 + 2] = look.z + (s[2] - 0.5) * 14; }
  dustGeo.attributes.position.needsUpdate = true;
  renderer.render(scene, cam);
  // camada 2D
  g2.clearRect(0, 0, W, H);
  const vg = g2.createRadialGradient(540, 900, 500, 540, 960, 1250); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.55)");
  g2.fillStyle = vg; g2.fillRect(0, 0, W, H);
  if (sh.flash && lt < 0.12) { g2.fillStyle = `rgba(255,255,255,${0.7 * (1 - lt / 0.12)})`; g2.fillRect(0, 0, W, H); }
  overlay.forEach((f) => f());
  captions(t);
}
window.renderFrame = renderFrame;
window.DUR = TL.DUR; window.NFRAMES = TL.NFRAMES;
window.ready = true;
