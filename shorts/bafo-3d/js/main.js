// Short 3D "por que a boca acorda podre" — renderFrame(t) determinístico
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import * as A from "./assets.js";

const W = 1080, H = 1920;
const TL = await (await fetch("out/timeline.json")).json();
await Promise.all([document.fonts.load("120px Anton"), document.fonts.load("900 60px Mont")]);
const Wt = TL.W, SH = TL.shots;

// ---------- renderer + pós ----------
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
const ov = document.createElement("canvas"); ov.width = W; ov.height = H; document.body.appendChild(ov);
const g2 = ov.getContext("2d");

const scene = new THREE.Scene();
const pm = new THREE.PMREMGenerator(renderer);
scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.6;
scene.fog = new THREE.Fog(0x000000, 30, 90);
const cam = new THREE.PerspectiveCamera(32, W / H, 0.05, 200);

const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.setPixelRatio(1); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, cam));
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.45, 0.35, 3.5);
composer.addPass(bloom);
composer.addPass(new OutputPass());

// fundo degradê
const skyU = { top: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, glow: { value: new THREE.Color() } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: "varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} ",
  fragmentShader: `uniform vec3 top, bot, glow; varying vec3 vp;
    void main(){ float h = smoothstep(-0.3, 0.7, vp.y); vec3 c = mix(bot, top, h);
      float g = pow(max(0.0, 1.0 - length(vp.xz * vec2(1.0, 0.6) - vec2(0.0, -0.4)) * 0.9), 2.5);
      c += glow * g * 0.5; gl_FragColor = vec4(c, 1.0); }`,
}));
scene.add(sky);
// bokeh ao fundo
const dotT = A.canvasTex(128, 128, (c) => { const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(0.55, "rgba(255,255,255,0.35)"); gr.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); });
const bokeh = [];
for (let i = 0; i < 26; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.18, fog: false })); s.userData.seed = [Math.random(), Math.random(), Math.random()]; scene.add(s); bokeh.push(s); }
// poeira brilhante
const dustN = 220, dustPos = new Float32Array(dustN * 3), dustSeed = [...Array(dustN)].map(() => [Math.random(), Math.random(), Math.random(), Math.random()]);
const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ size: 0.06, map: dotT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xfff0d0, opacity: 0.8 }));
scene.add(dust);

const floorMat = new THREE.MeshStandardMaterial({ color: 0xe8dccb, roughness: 0.5 });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), floorMat); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

const key = new THREE.SpotLight(0xfff0dc, 330, 70, 0.6, 0.6, 1.5);
key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0003; key.shadow.normalBias = 0.03;
scene.add(key, key.target);
const rim = new THREE.DirectionalLight(0x9ab8ff, 2.2); scene.add(rim, rim.target);
const hemi = new THREE.HemisphereLight(0xffffff, 0x402028, 0.6); scene.add(hemi);
const party = [0xff3a9a, 0x3ad0ff, 0xffd63c].map((c) => { const l = new THREE.PointLight(c, 0, 18, 1.2); scene.add(l); return l; });
const accent = new THREE.PointLight(0xa8ff4a, 0, 14, 1.4); scene.add(accent);

// ---------- elementos ----------
const all = [];
const reg = (o) => { scene.add(o); all.push(o); return o; };
const bed = reg(A.bed());
const P1 = A.head(); reg(P1.group);
const P2 = A.head({ skin: 0xc68a62, hair: 0x1a1210, iris: 0x2a1a0a }); reg(P2.group);
const mouth = reg(A.mouthSet());
const bacColors = [0x7ad84a, 0xb06aff, 0xff7ab0, 0x3ad0c8, 0xffb43a, 0x5a9aff, 0xd8e83a, 0xff6a4a];
const shapes = ["rod", "ball", "spiral", "ball", "rod", "ball", "rod", "spiral"];
const bacs = [];
for (let i = 0; i < 16; i++) { const b = A.bacterium(bacColors[i % 8], shapes[i % 8], i + 1); reg(b.group); bacs.push(b); }
const hats = bacs.map((b, i) => { const h = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.7, 24), A.M.gloss([0xff50b4, 0xffd63c, 0x3cd2ff][i % 3], 0.3)); h.position.set(0, 0.75, 0); h.rotation.z = 0.2; b.body.add(h); return h; });
const wave = reg(A.salivaWave());
const fac = reg(A.factory());
const moon = reg(A.moon());
const stars = reg(new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute([...Array(600)].map((_, i) => (i % 3 === 0 ? (Math.random() - 0.5) * 80 : i % 3 === 1 ? 5 + Math.random() * 40 : -30 - Math.random() * 20)), 3)), new THREE.PointsMaterial({ size: 0.25, map: dotT, transparent: true, color: 0xffffff, depthWrite: false, blending: THREE.AdditiveBlending })));
const drops = reg(new THREE.Group()); for (let i = 0; i < 6; i++) drops.add(new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), A.M.gloss(0x8fd8ff, 0.05)));
const disco = reg(A.discoBall());
const confetti = reg(new THREE.Group()); const cc = [0xff50b4, 0xffd63c, 0x3cd2ff, 0x46e682, 0xff7a2a];
for (let i = 0; i < 80; i++) confetti.add(new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.2), new THREE.MeshStandardMaterial({ color: cc[i % 5], side: THREE.DoubleSide, emissive: cc[i % 5], emissiveIntensity: 0.4 })));
const crumbs = [0, 1, 2].map((i) => reg(A.crumb(i + 1)));
const cells = [0, 1].map(() => reg(A.deadCell()));
const cloud = reg(A.gasCloud()); const cloud2 = reg(A.gasCloud(0xb8e04a, 14));
const bubbles = reg(A.bubbleSet(34));
const egg = reg(A.egg());
const h2s = reg(A.molecule("h2s"));
const mms = reg(A.molecule("mm"));
const cab = reg(A.cabbage());
const flies = [0, 1, 2, 3].map(() => reg(A.fly()));
const bot = reg(A.botijao());
const brush = reg(A.toothbrush());
const glassO = reg(A.glass());
const mugO = reg(A.mug());
const toastO = reg(A.toast());
const bottle = reg(A.bottle());
const sparks = reg(new THREE.Group()); for (let i = 0; i < 24; i++) sparks.add(A.sparkle(i % 2 ? 0xbffcff : 0xffffff));
const flame = reg(A.flames(46));
const steam = reg(new THREE.Group()); for (let i = 0; i < 8; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.25, 16, 12), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, depthWrite: false })); steam.add(s); }

// ---------- utilidades ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eio = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const eout = (x) => 1 - Math.pow(1 - x, 3);
const back = (x) => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const look = new THREE.Vector3();
function setCam(px, py, pz, lx, ly, lz, fov = 32) { cam.position.set(px, py, pz); look.set(lx, ly, lz); cam.fov = fov; }
function theme(top, bot_, glow, floorCol = null, fog = null) {
  skyU.top.value.set(top); skyU.bot.value.set(bot_); skyU.glow.value.set(glow);
  floor.visible = floorCol !== null; if (floorCol !== null) floorMat.color.set(floorCol);
  scene.fog.color.set(fog ?? bot_);
}
const show = (...os) => os.forEach((o) => { o.visible = true; });
const popS = (t, t0, d = 0.35) => (t < t0 ? 0.0001 : Math.max(0.0001, back(seg(t, t0, t0 + d))));
const tmpV = new THREE.Vector3();
function worldOf(o) { o.updateWorldMatrix(true, false); return o.getWorldPosition(new THREE.Vector3()); }

// ---------- texto 2D ----------
const YEL = "#ffd63c", RED = "#ff4048", CY = "#3cd2ff", GRN = "#a8ff4a", PINK = "#ff50b4", WHITE = "#fff";
function popK(t, t0, d = 0.28) { if (t < t0) return 0; return back(seg(t, t0, t0 + d)); }
function roundRect(x, y, w, h, r) { g2.beginPath(); g2.moveTo(x + r, y); g2.arcTo(x + w, y, x + w, y + h, r); g2.arcTo(x + w, y + h, x, y + h, r); g2.arcTo(x, y + h, x, y, r); g2.arcTo(x, y, x + w, y, r); g2.closePath(); }
function text(str, x, y, size, o = {}) {
  const k = o.k ?? 1; if (k <= 0.001) return;
  g2.save(); g2.translate(x, y); g2.rotate(o.rot ?? 0); g2.scale(k, k);
  g2.font = `${o.weight ?? ""} ${size}px ${o.font ?? "Anton"}`.trim();
  g2.textAlign = "center"; g2.textBaseline = "middle"; g2.globalAlpha = o.alpha ?? 1;
  const w = g2.measureText(str).width, maxW = o.maxW ?? 820;
  if (w > maxW) { const s = maxW / w; g2.scale(s, s); }
  if (o.box) { const bw = w + size * 0.6, bh = size * 1.25; g2.fillStyle = o.box; roundRect(-bw / 2, -bh / 2, bw, bh, size * 0.24); g2.fill(); if (o.boxStroke) { g2.lineWidth = 8; g2.strokeStyle = o.boxStroke; g2.stroke(); } }
  g2.lineJoin = "round";
  if (o.stroke !== false) { g2.shadowColor = "rgba(0,0,0,0.5)"; g2.shadowOffsetY = size * 0.07; g2.lineWidth = size * (o.sw ?? 0.16); g2.strokeStyle = "#000"; g2.strokeText(str, 0, 0); g2.shadowColor = "transparent"; }
  if (o.glow) { g2.shadowColor = o.glow; g2.shadowBlur = size * 0.35; }
  g2.fillStyle = o.fill ?? WHITE; g2.fillText(str, 0, 0);
  g2.restore();
}
function head2(t, t0, l1, l2, c2 = YEL, y = 290, s1 = 84, s2 = 140) {
  if (l1) text(l1, 540, y, s1, { k: popK(t, t0) });
  if (l2) text(l2, 540, y + (l1 ? s1 * 0.6 + s2 * 0.62 : 0), s2, { k: popK(t, t0 + 0.08), fill: c2 });
}
function stamp(t, t0, str, col = RED, y = 760, size = 100) {
  if (t < t0) return;
  const kk = t - t0 < 0.22 ? lerp(2.0, 1, eout(seg(t, t0, t0 + 0.22))) : 1;
  text(str, 540, y, size, { k: kk, rot: -0.07, fill: WHITE, box: col, boxStroke: WHITE, stroke: false, alpha: clamp((t - t0) / 0.08), maxW: 760 });
}
function pill(t, t0, str, y, col = YEL, size = 64, fill = "#111") { const k = popK(t, t0); if (k) text(str, 540, y, size, { k, fill, box: col, stroke: false, maxW: 760 }); }
function counter(t, t0, t1, to, fmt, y, size, col = YEL) {
  if (t < t0) return; const v = Math.round(to * eout(seg(t, t0, t1)));
  const bump = t > t1 ? 1 + 0.12 * Math.exp(-(t - t1) * 8) : 1;
  text(fmt(v), 540, y, size, { k: popK(t, t0) * bump, fill: col, glow: col });
}
function zzz(t, x, y) { for (let i = 0; i < 3; i++) { const ph = (t * 0.6 + i / 3) % 1; text("Z", x + ph * 120 + i * 10, y - ph * 220, 60 + ph * 50, { fill: CY, alpha: Math.sin(Math.PI * ph), rot: 0.2 }); } }
function flashW(t, t0, a = 0.8, d = 0.35) { if (t >= t0 && t < t0 + d) { g2.fillStyle = `rgba(255,255,255,${a * (1 - (t - t0) / d)})`; g2.fillRect(0, 0, W, H); } }

// legendas
const chunks = [];
{ let cur = []; TL.words.forEach((w, i) => { const pv = TL.words[i - 1]; if (cur.length && (cur.length >= 3 || pv.line !== w.line || w.t - (pv.t + pv.d) > 0.35 || /[.?!…,:]$/.test(pv.w))) { chunks.push(cur); cur = []; } cur.push(w); }); if (cur.length) chunks.push(cur); }
function captions(t) {
  let ci = -1; for (let i = 0; i < chunks.length; i++) if (chunks[i][0].t <= t + 0.02) ci = i;
  if (ci < 0) return; const ch = chunks[ci], last = ch[ch.length - 1]; if (t > last.t + last.d + 0.6) return;
  const size = 70; g2.font = `900 ${size}px Mont`;
  const words = ch.map((w) => w.w.toUpperCase()), sp = size * 0.45, ws = words.map((w) => g2.measureText(w).width);
  const total = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1), sc = Math.min(1, 820 / total);
  let x = 540 - total * sc / 2; const k0 = 0.85 + 0.15 * popK(t, ch[0].t, 0.18);
  ch.forEach((w, i) => { const act = t >= w.t && (i === ch.length - 1 || t < ch[i + 1].t); text(words[i], x + ws[i] * sc / 2, 1460, size * sc, { font: "Mont", weight: 900, fill: act ? YEL : WHITE, sw: 0.22, k: k0 * (act ? 1.1 : 1), maxW: 2000 }); x += (ws[i] + sp) * sc; });
}

// ---------- montagens reutilizáveis ----------
function bedroom(night) {
  if (night) theme(0x1a2a6a, 0x05081a, 0x3a5ac8, 0x2a2a3a); else theme(0xffb070, 0x5a2a3a, 0xffe0b0, 0xc8a888);
  show(bed); bed.position.set(0, 0, 0);
}
function lying(Hh, x, z = -3.7) { Hh.group.position.set(x, 2.7, z); Hh.group.rotation.set(-1.25, 0, 0); Hh.group.scale.setScalar(1); show(Hh.group); }
function mouthAt(Hh) { return worldOf(Hh.mouth); }
function puffFrom(c, p, dir, t, k, len = 4, wid = 1.2) {
  show(c); c.position.copy(p); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir.clone().normalize()); c.userData.puff(t, k, len, wid);
}
function inMouth(top = 0x4a0a1a, bot_ = 0x12020a, glow = 0xff6a8a) { const c = (x, k) => new THREE.Color(x).lerp(new THREE.Color(0xb8304e), k); theme(c(top, 0.55), c(bot_, 0.35), glow, null); show(mouth); mouth.position.set(0, 0, 0); mouth.scale.setScalar(1); }
function bacOnTongue(b, x, z, t, lift = 0.62, p = {}) { show(b.group); b.group.position.set(x, A.tongueY(x, z) + lift + Math.abs(Math.sin(t * 5 + x * 3)) * (p.hop ?? 0.15), z); b.group.rotation.set(0, (p.ry ?? 0) + Math.sin(t * 2 + z) * 0.25, Math.sin(t * 3 + x) * 0.1); b.group.scale.setScalar(p.s ?? 1); b.update(t, p); }

// ---------- cenas ----------
const S = {
  hook(t, lt, d) {
    bedroom(false);
    lying(P1, 0);
    const yawn = seg(t, 0.9, 1.4) * (1 - seg(t, 2.6, 3.0));
    P1.set({ open: 0.08 + 0.92 * eio(yawn), closed: t < 0.55 ? 1 : 0, sleepy: t >= 0.55, green: 0.15 * yawn });
    const mp = mouthAt(P1);
    puffFrom(cloud, mp, new THREE.Vector3(1, 0.6, 0.1), t, eout(seg(t, 1.15, 2.6)), 3.4, 1.1);
    flies.slice(0, 1).forEach((f, i) => { show(f); const k = seg(t, Wt.lit, Wt.lit + 0.8); f.position.set(1.6 + Math.sin(t * 5) * 0.3 * (1 - k), lerp(5.2 + Math.sin(t * 7) * 0.2, 1.9, eio(k)), -2.2); f.rotation.set(k * 3, t * 2, k * 3); f.userData.wings.forEach((w, j) => { w.rotation.y = (k < 1 ? Math.sin(t * 80) * 0.6 : 0.2) * (j ? 1 : -1); }); });
    const p = seg(t, 0, d);
    setCam(lerp(0.8, 0.2, p), lerp(15, 13.2, p), lerp(4.2, 3.0, p), 0, 2.7, -3.0, 34);
    O(() => { head2(t, Wt.bafo - 0.05, "ESSE BAFO", "DE MANHÃ", GRN, 280); });
  },
  egg(t, lt, d) {
    theme(0x3a5a1a, 0x081204, 0xa8e04a, 0x4a5a3a);
    show(egg); egg.position.set(0, 1.7, 0); egg.rotation.set(0, t * 0.4, 0.05 * Math.sin(t * 9) * (1 - seg(t, Wt.ovo0 + 0.1, Wt.ovo0 + 0.3)));
    const op = eout(seg(t, Wt.ovo0 + 0.05, Wt.ovo0 + 0.4));
    egg.userData.topG.position.set(op * 1.4, egg.userData.cutY + op * 1.6, op * 0.3); egg.userData.topG.rotation.set(0, 0, -op * 1.2);
    egg.userData.topG.children[0].position.y = -egg.userData.cutY;
    accent.visible = true; accent.intensity = 60 * op; accent.position.set(0, 3.5, 1.5);
    puffFrom(cloud, new THREE.Vector3(0, 1.7 + egg.userData.cutY, 0), new THREE.Vector3(0, 1, 0.25), t, eout(seg(t, Wt.ovo0 + 0.1, Wt.ovo0 + 1.4)), 6, 1.6);
    flies.forEach((f, i) => { show(f); const a = t * (2 + i * 0.4) + i * 1.6; f.position.set(Math.cos(a) * 2.2, 3.4 + Math.sin(a * 1.3) * 0.8, Math.sin(a) * 1.6); f.rotation.y = -a; f.userData.wings.forEach((w, j) => { w.rotation.y = Math.sin(t * 80 + i) * 0.6 * (j ? 1 : -1); }); });
    setCam(0, 3.2, 10.5, 0, 2.6, 0);
    O(() => { head2(t, Wt.ovo0, "GÁS DE", "OVO PODRE", GRN, 270, 84, 160); if (t > Wt.saindo) pill(t, Wt.saindo, "SAINDO DA SUA BOCA", 640, WHITE, 64); });
  },
  marca(t, lt, d) {
    theme(0xff50b4, 0x4a0a3a, 0xffd63c, null);
    show(P1.group); P1.group.position.set(0, 0, 0); P1.group.rotation.set(0.05, Math.sin(t * 30) * 0.03, 0);
    P1.set({ open: 0.75, wide: true, green: 0.35, lookX: Math.sin(t * 22) * 0.6 });
    setCam(0, 0.1, lerp(12.5, 11, seg(lt, 0, d)), 0, -0.3, 0);
    O(() => { text("PERA,", 540, 360, 220, { k: popK(t, SH[2].t0, 0.3), fill: YEL, rot: -0.06 + 0.02 * Math.sin(t * 20), sw: 0.13 }); text("OI?", 540, 570, 270, { k: popK(t, SH[2].t0 + 0.12, 0.3), rot: 0.05, sw: 0.13 }); });
  },
  boca(t, lt, d) {
    inMouth();
    for (let i = 0; i < 12; i++) { const x = (hash(i) - 0.5) * 4.2, z = -6 + hash(i + 9) * 6.5; const k = popS(t, SH[3].t0 + 0.6 + i * 0.12); bacOnTongue(bacs[i], x, z, t, 0.62, { s: k * 0.9, ry: (hash(i + 3) - 0.5) * 1.2, happy: true, open: 0.6 }); }
    const p = eio(seg(lt, 0, d));
    setCam(0, lerp(3.4, 3.0, p), lerp(9.5, 3.8, p), 0, lerp(2.6, 1.0, p), -4.5, 34);
    O(() => { counter(t, Wt.bilh - 0.1, Wt.bilh + 0.6, 1, () => "BILHÕES", 300, 170, YEL); text("DE BACTÉRIAS", 540, 450, 80, { k: popK(t, Wt.bilh + 0.2) }); if (t > Wt.t700) { counter(t, Wt.t700 - 0.05, Wt.t700 + 0.6, 700, (v) => `${v} ESPÉCIES`, 620, 110, GRN); } });
  },
  dia(t, lt, d) {
    inMouth(0x5a1a3a, 0x16040e, 0xff8ab0);
    const front = lerp(6, -11, eio(seg(t, Wt.lava - 0.4, Wt.afoga + 1.0)));
    show(wave); wave.position.set(0, 0, -2.5); wave.userData.update(t, front + 2.5);
    for (let i = 0; i < 10; i++) {
      const x0 = (hash(i) - 0.5) * 4, z0 = -5.5 + hash(i + 9) * 5.5;
      const hitd = front < z0 + 0.3 ? clamp((z0 + 0.3 - front) / 4) : 0;
      const z = hitd > 0 ? Math.min(z0, front - 0.3) : z0;
      bacOnTongue(bacs[i], x0 + Math.sin(t * 3 + i) * hitd, z, t, 0.62 + hitd * 1.4, { s: 0.85 * (1 - seg(hitd, 0.7, 1)), ry: hitd * 6 + i, open: 0.4 + hitd, look: hitd ? 1 : 0, happy: !hitd });
      if (hitd) bacs[i].group.rotation.x = t * 6;
    }
    setCam(0, 3.4, 4.6, 0, 1.2, -4.5, 36);
    O(() => {
      head2(t, Wt.faxi - 0.2, "A SALIVA É A", "FAXINEIRA", CY, 270);
      [[Wt.lava, "LAVA TUDO"], [Wt.afoga, "AFOGA AS BACTÉRIAS"], [Wt.anti, "ANTIBACTERIANO"]].forEach(([ti, s], i, arr) => { if (t >= ti && t < (arr[i + 1]?.[0] ?? 99)) pill(t, ti, s, 640, i === 2 ? GRN : WHITE, 66); });
    });
  },
  noite(t, lt, d) {
    theme(0x1a2a6a, 0x04061a, 0x3a5ac8, 0x1a2030); show(fac, moon, stars, drops);
    fac.position.set(0, 0, 0); fac.rotation.y = -0.35;
    moon.position.set(-3, 9.5, -10); moon.scale.setScalar(1.4);
    const off = eio(seg(t, Wt.dorme, Wt.desl));
    fac.userData.winM.emissiveIntensity = 5 * (1 - off) + 0.05; fac.userData.valve.rotation.z = off * 4;
    const sp = worldOf(fac).add(fac.userData.spoutPos.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.35));
    drops.children.forEach((dr, i) => { const rate = lerp(1.6, 0.25, off); const ph = (t * rate + i / 6) % 1; dr.visible = off < 0.95 || i === 0; dr.position.set(sp.x, sp.y - ph * 2.5, sp.z); dr.scale.setScalar(off > 0.9 ? 0.6 : 1); });
    setCam(4, 4.5, 18, 0.4, 2.8, 0);
    O(() => { head2(t, SH[5].t0 + 0.1, "QUANDO VOCÊ", "DORME", CY, 280); if (t > Wt.desl - 0.2) stamp(t, Wt.desl - 0.2, "A FÁBRICA DE SALIVA QUASE DESLIGA", RED, 1210, 58); zzz(t, 780, 640);
      const v = 1 - off * 0.92; g2.fillStyle = "rgba(0,0,0,0.45)"; roundRect(240, 600, 600, 46, 23); g2.fill(); g2.fillStyle = v > 0.3 ? CY : RED; roundRect(246, 606, 588 * v, 34, 17); g2.fill(); text(`SALIVA ${Math.round(v * 100)}%`, 540, 700, 54, {}); });
  },
  festa(t, lt, d) {
    inMouth(0x2a0a3a, 0x080210, 0x8a3aff);
    hemi.intensity = 0.25; key.intensity = 200;
    show(disco, confetti); disco.position.set(0, 4.3, -3); disco.rotation.y = t * 1.5;
    party.forEach((l, i) => { l.visible = true; l.intensity = 90; const a = t * 2 + i * 2.1; l.position.set(Math.cos(a) * 3, 3, -3 + Math.sin(a) * 3); });
    for (let i = 0; i < 12; i++) { const x = (hash(i) - 0.5) * 4.2, z = -6 + hash(i + 9) * 6; bacOnTongue(bacs[i], x, z, t, 0.62, { hop: 0.55, s: 0.85, ry: Math.sin(t * 4 + i) * 0.6, happy: true, open: 0.9, speed: 4 }); hats[i].visible = true; }
    confetti.children.forEach((c, i) => { const ph = (t * 0.4 + hash(i)) % 1; c.position.set((hash(i + 1) - 0.5) * 7, 5 - ph * 5, -6 + hash(i + 2) * 7); c.rotation.set(t * 5 + i, t * 3 + i, 0); });
    setCam(Math.sin(t) * 0.5, 3.2, 5.2, 0, 1.5, -4, 36);
    O(() => { head2(t, Wt.seca - 0.1, "BOCA SECA,", "SEM FAXINA...", WHITE, 270, 84, 110); stamp(t, Wt.festa, "FESTA DAS BACTÉRIAS", PINK, 680, 86); });
  },
  lingua(t, lt, d) {
    inMouth(0x4a0a1a, 0x12020a, 0xff6a8a);
    for (let i = 0; i < 7; i++) {
      const x = (hash(i + 20) - 0.5) * 2.6, z = -5.2 + hash(i + 30) * 3.2;
      const peek = 0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.7);
      bacOnTongue(bacs[i], x, z, t, lerp(0.05, 0.42, peek), { hop: 0, s: 0.55, ry: (hash(i) - 0.5), look: Math.sin(t * 3 + i), evil: true, open: 0.2 });
    }
    const p = seg(lt, 0, d);
    setCam(lerp(1.2, -0.6, p), lerp(2.2, 1.7, p), lerp(-0.4, -1.8, p), 0, 0.9, -5.5, 36);
    O(() => { head2(t, Wt.fundo - 0.1, "NO FUNDO", "DA LÍNGUA", PINK, 270); if (t > Wt.carp) stamp(t, Wt.carp, "TIPO UM CARPETE", YEL, 680, 86); });
  },
  comem(t, lt, d) {
    inMouth(0x4a0a1a, 0x12020a, 0xffa06a);
    const ts = [Wt.resto, Wt.celula, Wt.propria];
    const items = [crumbs[0], cells[0], cells[1]];
    [[-1.4, -3.2], [0.4, -2.6], [1.6, -4.2]].forEach(([x, z], i) => {
      const it = items[i]; const eat = seg(t, ts[i] + 0.2, ts[i] + 1.4);
      const ch = eat > 0 && eat < 1 ? Math.abs(Math.sin(eat * Math.PI * 7)) : 0;
      bacOnTongue(bacs[i + 2], x, z, t, 0.62, { hop: 0.05, s: 0.95, ry: 0, chomp: ch, happy: eat >= 1 });
      show(it); it.position.set(x + 0.05, A.tongueY(x, z + 1.1) + 0.25, z + 1.15); it.scale.setScalar(lerp(1.4, 0.0001, eat) * popS(t, ts[i] - 0.25)); it.rotation.y = t;
    });
    crumbs[1].visible = crumbs[2].visible = true; crumbs[1].position.set(-0.6, A.tongueY(-0.6, -1.0) + 0.2, -1.0); crumbs[2].position.set(1.0, A.tongueY(1, -0.6) + 0.2, -0.6); crumbs[1].scale.setScalar(0.7); crumbs[2].scale.setScalar(0.6);
    setCam(0.3, 3.0, 3.6, 0.1, 1.0, -3.5, 34);
    O(() => { const lab = [["RESTO DE COMIDA", YEL], ["CÉLULA MORTA", PINK], ["DA SUA PRÓPRIA BOCA", WHITE]]; ts.forEach((ti, i) => { if (t >= ti && t < (ts[i + 1] ?? 99)) pill(t, ti, lab[i][0], 300, lab[i][1], 74); }); });
  },
  gas(t, lt, d) {
    inMouth(0x3a3a0a, 0x0a0a02, 0xd8e83a);
    const enx = Wt.enx, yk = seg(t, enx, enx + 0.3);
    for (let i = 0; i < 5; i++) { const x = -2 + i, z = -3.6 + (i % 2) * 1.2; const burp = Math.max(0, Math.sin(t * 3 + i * 1.3)); bacOnTongue(bacs[i], x, z, t, 0.62, { hop: 0.05, s: 0.8, open: burp, happy: true }); }
    show(bubbles); bubbles.children.forEach((b, i) => { const ph = (t * 0.45 + hash(i)) % 1; const x = -2 + (i % 5); b.position.set(x + Math.sin(t * 2 + i) * 0.4, 1.6 + ph * 4.5, -3.6 + (i % 2) * 1.2 + (hash(i + 4) - 0.5)); b.scale.setScalar((0.6 + ph) * popS(t, Wt.gera + hash(i) * 0.5, 0.3)); b.material.color.set(0xd8f03a).lerp(new THREE.Color(0xffd63c), yk); b.material.emissive.copy(b.material.color); });
    accent.visible = true; accent.color.set(0xffe03a); accent.intensity = 40 * yk; accent.position.set(0, 4, -1);
    setCam(0, 3.2, 4.6, 0, 2.0, -4, 36);
    O(() => { head2(t, Wt.gera - 0.1, "COMER", "GERA GÁS", GRN, 270); if (t > enx) { flashW(t, enx, 0.6); text("S", 540, 760, 300, { k: popK(t, enx, 0.3), fill: YEL, glow: YEL }); text("ENXOFRE", 540, 960, 110, { k: popK(t, enx + 0.1) }); } });
  },
  ovo(t, lt, d) {
    theme(0x5a5a10, 0x0e0e02, 0xffe03a, 0x4a4a2a);
    show(h2s, egg); h2s.position.set(0, 3.9, 0.8); h2s.rotation.set(0.3, t * 1.2, 0.1); h2s.scale.setScalar(popS(t, SH[10].t0 + 0.1, 0.4) * 0.95);
    egg.position.set(0, 0.95, -1.2); egg.scale.setScalar(0.62); egg.rotation.set(0, t * 0.3, 0);
    egg.userData.topG.position.set(0.9, egg.userData.cutY + 0.9, 0); egg.userData.topG.rotation.set(0, 0, -1.2); egg.userData.topG.children[0].position.y = -egg.userData.cutY;
    puffFrom(cloud, new THREE.Vector3(0, 0.95 + egg.userData.cutY * 0.62, -1.2), new THREE.Vector3(-0.6, 1, -0.4), t, 0.6 + 0.4 * eout(seg(t, Wt.ovop, Wt.ovop + 0.8)), 3, 0.9);
    setCam(0, 3.6, 12, 0, 2.6, 0);
    O(() => { text("SULFETO DE HIDROGÊNIO", 540, 260, 78, { k: popK(t, Wt.sulf) }); text("H2S", 540, 400, 140, { k: popK(t, Wt.sulf + 0.15), fill: YEL, glow: YEL }); if (t > Wt.ovop) pill(t, Wt.ovop, "CHEIRO DE OVO PODRE", 560, GRN, 66); if (t > Wt.pum) { stamp(t, Wt.pum, "O MESMO GÁS DO PUM", RED, 1200, 80); } });
  },
  repolho(t, lt, d) {
    theme(0x2a5a2a, 0x061206, 0x7ad84a, 0x3a4a30);
    show(mms, cab); mms.position.set(0, 4.0, 0.8); mms.rotation.set(0.2, t * 1.1, 0.15); mms.scale.setScalar(popS(t, SH[11].t0 + 0.05, 0.4) * 0.85);
    cab.position.set(0, 1.25, -0.8); cab.rotation.y = t * 0.3; cab.userData.rot(seg(t, Wt.repo, Wt.repo + 0.8)); cab.scale.setScalar(0.85 * popS(t, Wt.repo - 0.3));
    flies.forEach((f, i) => { show(f); const a = t * (2.4 + i * 0.3) + i * 1.6; f.position.set(Math.cos(a) * 1.9, 1.8 + Math.sin(a * 1.4) * 0.6, -0.8 + Math.sin(a) * 1.5); f.rotation.y = -a; f.userData.wings.forEach((w, j) => { w.rotation.y = Math.sin(t * 80 + i) * 0.6 * (j ? 1 : -1); }); f.visible = t > Wt.repo; });
    puffFrom(cloud2, new THREE.Vector3(0, 2.0, -0.8), new THREE.Vector3(-0.5, 1, -0.6), t, t > Wt.repo ? 0.8 : 0, 2.5, 1.0);
    setCam(0, 3.6, 12, 0, 2.6, 0);
    O(() => { text("METILMERCAPTANA", 540, 290, 110, { k: popK(t, Wt.metil), fill: GRN }); if (t > Wt.repo) pill(t, Wt.repo, "REPOLHO ESTRAGADO", 450, YEL, 70); });
  },
  botijao(t, lt, d) {
    theme(0xff8a3a, 0x2a0e04, 0xffc07a, 0xd8c8b0);
    show(bot); bot.position.set(0, 1.9, 0); bot.rotation.set(0, -0.4 + t * 0.25, Math.sin(t * 3) * 0.03); bot.scale.setScalar(1.05 * popS(t, SH[12].t0, 0.35));
    puffFrom(cloud2, new THREE.Vector3(0, 4.1, 0), new THREE.Vector3(0.4, 1, 0.3), t, 0.4 + 0.5 * seg(lt, 0, d), 3, 0.9);
    setCam(0, 3.6, 12.5, 0, 2.7, 0);
    O(() => { head2(t, SH[12].t0 + 0.05, "PARENTE DO CHEIRO", "DO GÁS DE COZINHA", YEL, 270, 74, 100); });
  },
  ronco(t, lt, d) {
    bedroom(true);
    lying(P1, 0);
    const snore = 0.5 + 0.5 * Math.sin(t * 3.2);
    const tb = seg(t, Wt.turbo, Wt.turbo + 0.3);
    P1.set({ open: 0.55 + 0.45 * snore, closed: 1, green: 0.2 + 0.3 * tb });
    const mp = mouthAt(P1);
    puffFrom(cloud, mp, new THREE.Vector3(1, 0.6, 0.1), t, 0.3 + 0.5 * snore + 0.4 * tb, 3 + 2 * tb, 1.0 + 0.6 * tb);
    cloud.userData.mat.emissiveIntensity = 0.3 + 0.8 * tb;
    moon.visible = true; moon.position.set(-4, 12, -12);
    setCam(1.0, 14.5, 4.0, 0, 2.7, -3.0, 34);
    O(() => {
      zzz(t, 700, 700);
      head2(t, Wt.aberta - 0.3, "DORME DE", "BOCA ABERTA", CY, 270);
      if (t > Wt.ronca && t < Wt.turbo) pill(t, Wt.ronca, "OU RONCA", 600, WHITE, 70);
      if (t > Wt.seca2 && t < Wt.turbo) pill(t, Wt.seca2, "SECA AINDA MAIS", 700, RED, 62, WHITE);
      if (t > Wt.turbo) { flashW(t, Wt.turbo, 0.6); stamp(t, Wt.turbo, "BAFO TURBINADO", GRN, 680, 100); }
    });
  },
  nariz(t, lt, d) {
    theme(0xffc07a, 0x6a3a2a, 0xfff0d0, null);
    show(P1.group); P1.group.position.set(0, 0, 0); P1.group.rotation.set(0.1, Math.sin(t * 0.8) * 0.15, 0);
    const sn = Math.max(0, Math.sin(t * 6));
    P1.set({ open: 0.25, smile: 1, nose: 1 + 0.12 * sn * (t > Wt.sente ? 1 : 0), lookY: t > Wt.acost ? 0 : 0.6, closed: t > Wt.acost ? 0.6 : 0 });
    const mp = mouthAt(P1);
    puffFrom(cloud, mp.clone().add(new THREE.Vector3(0.3, 0, 0.5)), new THREE.Vector3(1, 0.9, 0.3), t, 0.7, 2.6, 0.7);
    setCam(0, 0.4, 12.5, 0, -0.1, 0);
    O(() => { head2(t, Wt.sente - 0.2, "VOCÊ QUASE", "NÃO SENTE", WHITE, 270); if (t > Wt.acost) stamp(t, Wt.acost, "O NARIZ SE ACOSTUMA", CY, 1200, 76); });
  },
  lado(t, lt, d) {
    bedroom(false);
    lying(P1, -1.3); lying(P2, 1.3);
    P1.group.rotation.z = 0.25; P2.group.rotation.z = -0.25;
    const ko = seg(t, Wt.lado, Wt.lado + 0.35);
    P1.set({ open: 0.6 + 0.3 * Math.sin(t * 3.2), closed: 1 });
    P2.set({ open: 0.3 + 0.5 * ko, wide: ko < 0.5 && t > Wt.lado - 0.6, closed: ko > 0.6 ? 1 : 0, green: 0.6 * seg(t, SH[15].t0, Wt.lado), lookX: -0.8 });
    P2.group.rotation.z = -0.25 - ko * 0.5;
    const mp = mouthAt(P1);
    puffFrom(cloud, mp, new THREE.Vector3(1, 0.5, 0.1), t, 0.4 + 0.6 * seg(lt, 0, 1.2), 2.6, 0.8);
    setCam(0, 17, 4.5, 0, 2.4, -3.0, 36);
    O(() => { head2(t, SH[15].t0 + 0.1, "QUEM SENTE É QUEM", "DORME DO SEU LADO", YEL, 280, 74, 96); if (t > Wt.lado) text("K.O.", 760, 760, 120, { k: popK(t, Wt.lado + 0.15), fill: RED, rot: 0.1 }); });
  },
  solucao(t, lt, d) {
    if (t < Wt.agua - 0.15) {
      inMouth(0x3a6a8a, 0x061a2a, 0x8ad8ff);
      show(brush); const sc = Math.sin(t * 16);
      brush.position.set(0.2 + sc * 0.5, A.tongueY(0, -3) + 0.65, 0.6 + sc * 0.3); brush.rotation.set(0, 0, Math.PI); brush.scale.setScalar(popS(t, Wt.escova - 0.25, 0.3));
      brush.position.y = A.tongueY(0, -3) + 1.0;
      for (let i = 0; i < 8; i++) { const fl = seg(t, Wt.escova + i * 0.12, Wt.escova + 0.9 + i * 0.12); const x = (hash(i) - 0.5) * 3.6, z = -4.5 + hash(i + 7) * 3; bacOnTongue(bacs[i], x + Math.sign(x) * fl * 4, z, t, 0.62 + fl * 3 - fl * fl * 1.2, { s: 0.7, ry: fl * 8, open: 0.4 + fl, look: fl }); if (fl > 0) bacs[i].group.rotation.x = fl * 9; }
      show(sparks); sparks.children.forEach((s, i) => { s.position.set((hash(i) - 0.5) * 3, A.tongueY(0, -3) + 0.8 + hash(i + 2) * 1.5, -4 + hash(i + 3) * 3); s.scale.setScalar(0.4 * Math.max(0, Math.sin(t * 6 + i))); s.rotation.z = t * 3; });
      setCam(0, 3.4, 4.2, 0, 1.4, -3.2, 36);
    } else {
      theme(0xffb060, 0xc8503a, 0xffe0b0, 0xe8c8a0);
      show(glassO, mugO, toastO, steam);
      glassO.position.set(-1.9, 1.2, 0); glassO.scale.setScalar(popS(t, Wt.agua - 0.1));
      mugO.position.set(0.3, 0.75, 0.6); mugO.rotation.y = -0.6; mugO.scale.setScalar(popS(t, Wt.cafe - 0.1));
      toastO.position.set(2.1, 1.0, 0.2); toastO.rotation.set(-0.15, -0.4, 0.1); toastO.scale.setScalar(popS(t, Wt.cafe + 0.15));
      steam.children.forEach((s, i) => { const ph = (t * 0.5 + i / 8) % 1; s.position.set(0.3 + Math.sin(t * 2 + i) * 0.2, 1.6 + ph * 2, 0.6); s.scale.setScalar((0.5 + ph) * (t > Wt.cafe ? 1 : 0)); s.material.opacity = 0.35 * (1 - ph); });
      if (false) { show(fac); fac.position.set(0, 0, -6); fac.scale.setScalar(0.8); fac.rotation.y = 0.2; fac.userData.winM.emissiveIntensity = 2.6; fac.userData.valve.rotation.z = 0; }
      setCam(0, 4.6, 16.5, 0, 1.8, -1.5);
    }
    O(() => {
      head2(t, Wt.escova - 0.15, "A SOLUÇÃO?", "ESCOVA A LÍNGUA", CY, 270, 84, 110);
      if (t > Wt.agua) pill(t, Wt.agua, "BEBE ÁGUA", 610, CY, 70);
      if (t > Wt.cafe) pill(t, Wt.cafe, "TOMA CAFÉ DA MANHÃ", 720, YEL, 66);
      if (t > Wt.mast) stamp(t, Wt.mast, "MASTIGAR LIGA A SALIVA", GRN, 1230, 70);
    });
  },
  enxag(t, lt, d) {
    theme(0x2ad0a8, 0x04261e, 0xbffcff, 0xcfe8e0);
    show(bottle, sparks); bottle.position.set(0, 2.0, 0); bottle.rotation.set(0, t * 0.6, 0.05 * Math.sin(t * 4)); bottle.scale.setScalar(popS(t, SH[17].t0, 0.35));
    const back_ = seg(t, Wt.horas, Wt.horas + 0.8);
    sparks.children.forEach((s, i) => { const a = t * 1.2 + i / 24 * Math.PI * 2; s.position.set(Math.cos(a) * 2.4, 2 + Math.sin(a * 2 + i) * 1.4, Math.sin(a) * 1.4); s.scale.setScalar(0.45 * (1 - back_)); s.rotation.z = t * 4; });
    puffFrom(cloud, new THREE.Vector3(-1.5, 0.3, 1.0), new THREE.Vector3(0.5, 1, 0.3), t, back_, 5, 1.4);
    setCam(0, 3.4, 16, 0, 2.4, 0);
    O(() => { head2(t, SH[17].t0 + 0.05, "ENXAGUANTE?", "SÓ DISFARÇA", GRN, 270, 90, 140); if (t > Wt.horas - 0.1) { pill(t, Wt.horas - 0.1, "POR ALGUMAS HORAS", 640, WHITE, 66); const cx = 540, cy = 1180, r = 90; g2.lineWidth = 12; g2.strokeStyle = WHITE; g2.beginPath(); g2.arc(cx, cy, r, 0, 7); g2.stroke(); const a = (t - Wt.horas) * 12; g2.beginPath(); g2.moveTo(cx, cy); g2.lineTo(cx + Math.sin(a) * 70, cy - Math.cos(a) * 70); g2.stroke(); } });
  },
  cta(t, lt, d) {
    theme(0xff4048, 0x2a0a2a, 0xffb040, null);
    show(P1.group); P1.group.position.set(-0.5, -0.8, 0); P1.group.rotation.set(0.1, 0.4, 0);
    const fire = seg(t, Wt.dragao - 0.15, Wt.dragao + 0.2);
    P1.set({ open: 0.25 + 0.75 * fire, angry: fire > 0, green: 0.25, wide: fire > 0 });
    show(flame); const mp = mouthAt(P1); const dir = new THREE.Vector3(0.6, 0.55, 0.6).normalize();
    flame.children.forEach((f, i) => { const [a, b, c] = f.userData.seed; const ph = (t * 1.6 + a) % 1; const len = ph * 4 * fire; f.position.copy(mp).addScaledVector(dir, 0.3 + len); f.position.x += (b - 0.5) * ph * 1.8; f.position.y += (c - 0.5) * ph * 1.8 + ph * ph * 0.8; f.scale.setScalar((0.1 + ph * 0.55) * fire); });
    accent.visible = true; accent.color.set(0xffa03a); accent.intensity = 120 * fire; accent.position.copy(mp).addScaledVector(dir, 2);
    setCam(0, 0.6, 16, 0.4, 1.0, 0);
    O(() => { head2(t, Wt.marca2 - 0.05, "MARCA AQUELA", "PESSOA", YEL, 270, 90, 130); if (t > Wt.dragao) stamp(t, Wt.dragao, "BAFO DE DRAGÃO", RED, 1200, 100); });
  },
};

// ---------- loop ----------
let overlay = []; const O = (f) => overlay.push(f);
const shotEnd = (i) => (i + 1 < SH.length ? SH[i + 1].t0 : TL.DUR);
const shakeEv = [...TL.sfx.booms, ...TL.sfx.hits];
const shake = (t) => shakeEv.reduce((a, e) => a + (t >= e ? 0.12 * Math.exp(-(t - e) * 7) : 0), 0);
function reset() {
  all.forEach((o) => { o.visible = false; });
  party.forEach((l) => { l.visible = false; }); accent.visible = false;
  hats.forEach((h) => { h.visible = false; });
  bacs.forEach((b) => { b.group.rotation.set(0, 0, 0); b.group.scale.setScalar(1); });
  hemi.intensity = 0.6; key.intensity = 330; cloud.userData.mat.emissiveIntensity = 0.3;
  [P1, P2].forEach((p) => { p.group.rotation.set(0, 0, 0); p.group.scale.setScalar(1); });
  fac.scale.setScalar(1); egg.scale.setScalar(1);
}
function renderFrame(t) {
  let i = 0; while (i + 1 < SH.length && SH[i + 1].t0 <= t) i++;
  const sh = SH[i], d = shotEnd(i) - sh.t0, lt = t - sh.t0;
  reset(); overlay = [];
  S[sh.id](t, lt, d);
  const sk = shake(t);
  cam.position.x += Math.sin(t * 1.1) * 0.06 + Math.sin(t * 47) * sk; cam.position.y += Math.sin(t * 1.6) * 0.04 + Math.cos(t * 53) * sk;
  cam.updateProjectionMatrix(); cam.lookAt(look);
  key.position.set(look.x + 4, look.y + 10, look.z + 7); key.target.position.copy(look);
  rim.position.set(look.x - 6, look.y + 5, look.z - 6); rim.target.position.copy(look);
  // bokeh e poeira ao redor do olhar
  const fwd = look.clone().sub(cam.position).normalize(), right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize(), up = new THREE.Vector3().crossVectors(right, fwd);
  bokeh.forEach((s, j) => { const [a, b, c] = s.userData.seed; s.position.copy(cam.position).addScaledVector(fwd, 24 + c * 10).addScaledVector(right, (a - 0.5) * 12 + Math.sin(t * 0.3 + j) * 0.5).addScaledVector(up, (b - 0.5) * 22 + Math.cos(t * 0.25 + j) * 0.5); s.scale.setScalar(2 + c * 3); s.material.color.copy(skyU.glow.value); s.visible = !mouth.visible; });
  for (let j = 0; j < dustN; j++) { const s = dustSeed[j]; dustPos[j * 3] = look.x + (s[0] - 0.5) * 10 + Math.sin(t * 0.3 + j) * 0.3; dustPos[j * 3 + 1] = look.y - 3 + ((s[1] * 8 + t * 0.2 * (0.5 + s[3])) % 8); dustPos[j * 3 + 2] = look.z + (s[2] - 0.5) * 10; }
  dustGeo.attributes.position.needsUpdate = true;
  composer.render();
  g2.clearRect(0, 0, W, H);
  const vg = g2.createRadialGradient(540, 900, 520, 540, 960, 1280); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.5)");
  g2.fillStyle = vg; g2.fillRect(0, 0, W, H);
  if (sh.flash && lt < 0.12) { g2.fillStyle = `rgba(255,255,255,${0.65 * (1 - lt / 0.12)})`; g2.fillRect(0, 0, W, H); }
  overlay.forEach((f) => f());
  captions(t);
}
window.renderFrame = renderFrame;
window.ready = true;
