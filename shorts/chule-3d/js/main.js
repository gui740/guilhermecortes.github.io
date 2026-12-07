// Short 3D "chulé" — renderFrame(t) determinístico
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import * as A from "./assets.js";
import * as F from "./feet.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";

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
// profundidade de campo (macro/miniatura), ajustada por cena
const USE_DOF = new URLSearchParams(location.search).get("dof") !== "0";
const dof = new BokehPass(scene, cam, { focus: 12, aperture: 0.0016, maxblur: 0.006 });
if (USE_DOF) composer.addPass(dof);
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.45, 0.35, 3.5);
composer.addPass(bloom);
composer.addPass(new OutputPass());
// gradação final: curva suave + saturação, aberração cromática, zoom-blur nas transições e grão de filme
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, whip: { value: 0 }, ca: { value: 1 }, grain: { value: 0.035 }, sat: { value: 1.1 }, res: { value: new THREE.Vector2(W, H) } },
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time, whip, ca, grain, sat; uniform vec2 res; varying vec2 vUv;
    float rnd(vec2 c){ return fract(sin(dot(c, vec2(12.9898,78.233))) * 43758.5453); }
    void main(){
      vec2 d = vUv - 0.5; vec3 col = vec3(0.0); float n = 0.0;
      for (int i = 0; i < 14; i++) { float k = float(i) / 13.0 * whip * 0.22; vec2 u = vUv - d * k; float cc = ca * 0.0035 * (1.0 + whip * 6.0);
        col += vec3(texture2D(tDiffuse, u + d * cc).r, texture2D(tDiffuse, u).g, texture2D(tDiffuse, u - d * cc).b); n += 1.0; if (whip < 0.001) break; }
      col /= n;
      float l = dot(col, vec3(0.299, 0.587, 0.114)); col = mix(vec3(l), col, sat);
      col = mix(col, col * col * (3.0 - 2.0 * col), 0.22);
      col += (rnd(vUv * res + fract(time) * 100.0) - 0.5) * grain;
      gl_FragColor = vec4(col, 1.0); }`,
});
composer.addPass(grade);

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


// ---------- utilidades ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eio = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const eout = (x) => 1 - Math.pow(1 - x, 3);
const back = (x) => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const look = new THREE.Vector3();
let zf = 1.5;
function setCam(px, py, pz, lx, ly, lz, fov = 32) { cam.position.set(lx + (px - lx) * zf, ly + (py - ly) * zf, lz + (pz - lz) * zf); look.set(lx, ly, lz); cam.fov = fov; }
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
function puffFrom(c, p, dir, t, k, len = 4, wid = 1.2) {
  show(c); c.position.copy(p); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir.clone().normalize()); c.userData.puff(t, k, len, wid);
}

// ---------- elementos ----------
const all = [];
const reg = (o) => { scene.add(o); all.push(o); return o; };
let rimCol = new THREE.Color(0x9ab8ff), rimI = 3.2, focusDist = null, aperture = 0.0012, inside = false;
const P1 = A.head(); reg(P1.group);
const pimple = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 14), A.M.gloss(0xff5a5a, 0.3)); pimple.position.set(0.85, -0.05, 1.22); P1.group.add(pimple);
const pimTop = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), A.M.gloss(0xfff6e0, 0.2)); pimTop.position.set(0.86, 0.0, 1.33); P1.group.add(pimTop);
const FT = F.foot(); reg(FT.group);
const FT2 = F.foot({ skin: 0xc68a62 }); reg(FT2.group);
const bacColors = [0x7ad84a, 0xb06aff, 0xff7ab0, 0x3ad0c8, 0xffb43a, 0x5a9aff, 0xd8e83a, 0xff6a4a];
const shapes = ["rod", "ball", "spiral", "ball", "rod", "ball", "rod", "spiral"];
const bacs = [], glasses = [], hats = [];
for (let i = 0; i < 16; i++) {
  const b = A.bacterium(bacColors[i % 8], shapes[i % 8], i + 1); reg(b.group); bacs.push(b);
  const gl = F.sunglasses(); gl.position.set(0, 0.2, (shapes[i % 8] === "ball" ? 0.6 : shapes[i % 8] === "spiral" ? 0.42 : 0.52) + 0.05); b.body.add(gl); glasses.push(gl);
}
const floats = [0, 1, 2, 3, 4].map(() => reg(F.floatRing()));
const shoe = reg(F.sneaker()), shoe2 = reg(F.sneaker(0x3a7aff, 0xffd63c));
const limb = reg(F.cheese(true)), chz = reg(F.cheese(false));
const mosq = reg(F.mosquito());
const dropC = reg(F.dropChar());
const drp = reg(F.drops(70));
const shrooms = [0x9a5aff, 0x46e682, 0xff7ab0, 0x3ad0c8, 0xffd63c, 0x9a5aff].map((c, i) => reg(F.shroom(c, i)));
const sockO = reg(F.sock(0xffffff)), sockS = reg(F.sock(0x9a9ab8, true));
const towelO = reg(F.towel()), talcO = reg(F.talc()), powder = reg(F.puffs(36));
const steam = reg(F.puffs(14));
const cloud = reg(A.gasCloud()), cloud2 = reg(A.gasCloud(0xffe03a, 14));
const glassO = reg(A.glass()); Object.assign(glassO.userData.water.material, { opacity: 0.88 }); glassO.userData.water.material.color.set(0xffd23a); glassO.userData.water.material.emissive.set(0x8a5a00); glassO.userData.water.material.emissiveIntensity = 0.6;
const iso = reg(F.ISOVALERIC()), mt = reg(F.METHANETHIOL());
const cal = reg(F.calendarCard()), paperO = reg(F.paper()), sunO = reg(F.sunDisc());
const hexes = reg(new THREE.Group()); for (let i = 0; i < 8; i++) hexes.add(F.hexRing([0xff50b4, 0x3cd2ff, 0xffd63c][i % 3]));
const sparks = reg(new THREE.Group()); for (let i = 0; i < 24; i++) sparks.add(A.sparkle(i % 2 ? 0xbffcff : 0xffffff));
const soap = reg(A.bubbleSet(26, 0xffffff));
const flakes = reg(new THREE.Group()); for (let i = 0; i < 18; i++) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.16 + (i % 4) * 0.05, 7), new THREE.MeshPhysicalMaterial({ color: 0xf8e6d6, roughness: 0.5, transparent: true, opacity: 0.85, side: THREE.DoubleSide })); f.castShadow = true; flakes.add(f); }
const pores = new THREE.Group(); FT.group.add(pores);
F.solePoints(110, 3).forEach((p) => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), A.M.glow(0x5af0ff, 3)); s.position.copy(p); pores.add(s); });
// interior do tênis (resort das bactérias)
const room = reg(new THREE.Group());
{
  const fab = A.canvasTex(512, 512, (c, w, h) => { c.fillStyle = "#c8323e"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) for (let x = (y / 16) % 2 ? 8 : 0; x < w; x += 16) { c.fillStyle = "rgba(60,0,10,0.55)"; c.beginPath(); c.arc(x, y, 4.5, 0, 7); c.fill(); } });
  fab.wrapS = fab.wrapT = THREE.RepeatWrapping; fab.repeat.set(6, 3);
  const wallM = new THREE.MeshPhysicalMaterial({ map: fab, roughness: 0.85, sheen: 1, sheenColor: new THREE.Color(0xff8a8a), side: THREE.BackSide, emissive: 0x3a0a0a, emissiveIntensity: 0.6 });
  const wl = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 12, 48, 1, true), wallM); wl.position.y = 5; room.add(wl);
  const ins = A.canvasTex(512, 512, (c, w, h) => { c.fillStyle = "#e8d2b0"; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(120,80,40,0.35)"; for (let y = 10; y < h; y += 26) for (let x = 10; x < w; x += 26) { c.beginPath(); c.arc(x, y, 3.5, 0, 7); c.fill(); } for (let i = 0; i < 40; i++) { c.fillStyle = "rgba(140,110,40,0.12)"; c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 20 + Math.random() * 60, 0, 7); c.fill(); } });
  ins.wrapS = ins.wrapT = THREE.RepeatWrapping; ins.repeat.set(3, 3);
  const fl = new THREE.Mesh(new THREE.CircleGeometry(9, 64), new THREE.MeshStandardMaterial({ map: ins, roughness: 0.9 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; room.add(fl);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(3.4, 64), new THREE.MeshPhysicalMaterial({ color: 0x5ad0ff, roughness: 0.18, clearcoat: 0.4, transparent: true, opacity: 0.85, emissive: 0x0a4a6a, emissiveIntensity: 0.25 })); pool.rotation.x = -Math.PI / 2; pool.position.y = 0.03; room.add(pool);
  const rimP = new THREE.Mesh(new THREE.TorusGeometry(3.45, 0.18, 12, 64), A.M.gloss(0xfff0e0, 0.3)); rimP.rotation.x = Math.PI / 2; rimP.position.y = 0.05; room.add(rimP);
}

// ---------- cenas ----------
const O_ = (f) => O(f);
function studio(top, bot_, glow, floorCol, rc = 0x9ab8ff, ri = 3.2) { theme(top, bot_, glow, floorCol); if (floorCol !== null) floorMat.color.lerp(new THREE.Color(top), 0.35).multiplyScalar(0.55); rimCol.set(rc); rimI = ri; }
function insideShoe() { inside = true; key.intensity = 190; theme(0xff7a3a, 0x3a0804, 0xffb070, null); show(room); room.position.set(0, 0, 0); room.children[2].visible = room.children[3].visible = true; rimCol.set(0xffb070); rimI = 2.5; }
function standFoot(Fo, x, z, ry, p = {}) { show(Fo.group); Fo.group.position.set(x, 0, z); Fo.group.rotation.set(0, ry, 0); Fo.set(p); }
function bacAt(b, x, y, z, t, p = {}) { show(b.group); b.group.position.set(x, y + Math.abs(Math.sin(t * 5 + x * 3)) * (p.hop ?? 0.12), z); b.group.rotation.set(0, p.ry ?? 0, Math.sin(t * 3 + x) * 0.08); b.group.scale.setScalar(p.s ?? 1); b.update(t, p); }
function check(x, y, k) { if (k <= 0) return; g2.save(); g2.translate(x, y); g2.scale(k, k); g2.lineCap = "round"; g2.lineJoin = "round"; g2.strokeStyle = "#000"; g2.lineWidth = 26; g2.beginPath(); g2.moveTo(-28, 0); g2.lineTo(-8, 22); g2.lineTo(30, -24); g2.stroke(); g2.strokeStyle = "#46e682"; g2.lineWidth = 14; g2.stroke(); g2.restore(); }

const S = {
  hook(t, lt, d) {
    studio(0xff9a5a, 0x3a1a3a, 0xffd0a0, 0xe8d8c4, 0xffc07a, 4);
    show(shoe); shoe.position.set(0, 0, 0); shoe.rotation.set(0, 0.75, Math.sin(t * 22) * 0.025 * (1 + seg(t, 1.8, 3)));
    const q = Wt.queijo0, k = eout(seg(t, q - 0.1, q + 0.45));
    const mp = shoe.userData.mouth.clone().applyEuler(shoe.rotation);
    show(chz); chz.position.copy(mp).add(new THREE.Vector3(0, k * 2.6 - 0.6, 0)); chz.rotation.set(0.3, t * 2, 0.15); chz.scale.setScalar(Math.max(0.0001, 0.55 * k));
    puffFrom(cloud, mp, new THREE.Vector3(-0.4, 1, 0.3), t, eout(seg(t, Wt.dentro - 0.2, Wt.dentro + 1.2)), 3.5, 1.2);
    const p = seg(t, 0, d);
    setCam(lerp(1.5, 0.4, p), lerp(3.6, 3.0, p), lerp(14, 12, p), 0, 1.9, 0);
    O_(() => { head2(t, q - 0.05, "SEU PÉ TÁ", "FAZENDO QUEIJO", YEL, 270, 90, 130); if (t > Wt.tenis0 - 0.3) pill(t, Wt.tenis0 - 0.3, "DENTRO DO SEU TÊNIS", 640, WHITE, 64); });
  },
  marca(t, lt, d) {
    studio(0xff50b4, 0x4a0a3a, 0xffd63c, null, 0xffd63c, 4);
    standFoot(FT, 0, 0, -0.35, { face: true, open: 0.8, lookX: Math.sin(t * 9) * 0.5, green: 0.15 });
    zf = 2.0; setCam(1.2, 3.2, lerp(8.5, 7.6, seg(lt, 0, d)), 0, 1.5, 0.4);
    O_(() => { text("PERA,", 540, 360, 220, { k: popK(t, SH[1].t0, 0.3), fill: YEL, rot: -0.06 + 0.02 * Math.sin(t * 20), sw: 0.13 }); text("OI?", 540, 570, 270, { k: popK(t, SH[1].t0 + 0.12, 0.3), rot: 0.05, sw: 0.13 }); });
  },
  glandulas(t, lt, d) {
    studio(0x1a4a7a, 0x04101e, 0x3ab0ff, null, 0x5af0ff, 4);
    show(FT.group, pores, drp); FT.group.position.set(0, 2.2, 0); FT.group.rotation.set(-Math.PI / 2, 0, Math.sin(t * 0.7) * 0.15); FT.set({});
    pores.children.forEach((s, i) => s.scale.setScalar(popS(t, SH[2].t0 + 0.2 + hash(i) * 1.0, 0.3) * (0.8 + 0.6 * Math.max(0, Math.sin(t * 5 + i)))));
    FT.group.updateMatrixWorld(true);
    drp.children.forEach((dp, i) => { if (i > 40) { dp.visible = false; return; } const pr = pores.children[i % pores.children.length]; const ph = (t * 0.8 + hash(i)) % 1; const wp = pr.getWorldPosition(tmpV); dp.position.set(wp.x, wp.y - ph * ph * 1.2, wp.z + 0.1 + ph * 1.6); dp.scale.setScalar(t > Wt.duz ? (0.6 + ph) : 0.0001); });
    zf = 1.05; setCam(0, 2.4, 13.5, 0, 2.3, 0);
    O_(() => { counter(t, Wt.duz - 0.1, Wt.gland, 250000, (v) => v.toLocaleString("pt-BR"), 300, 170); text("GLÂNDULAS DE SUOR", 540, 450, 86, { k: popK(t, Wt.gland), fill: CY }); });
  },
  copo(t, lt, d) {
    studio(0x2a6aff, 0x061a4a, 0x9ad0ff, 0x8aa8e0, 0xffe07a, 4.5);
    show(glassO, drp); glassO.position.set(0, 1.25, 0); glassO.scale.setScalar(1.25);
    const k = eio(seg(t, SH[3].t0 + 0.1, SH[4].t0 - 0.2)); const w = glassO.userData.water; w.scale.y = Math.max(0.02, k); w.position.y = -1.18 + 0.85 * k;
    drp.children.forEach((dp, i) => { if (i > 18) { dp.visible = false; return; } const ph = (t * 1.4 + hash(i)) % 1; dp.position.set((hash(i + 3) - 0.5) * 0.8, 6 - ph * 4.5, (hash(i + 5) - 0.5) * 0.6); dp.scale.setScalar(1.6); });
    zf = 1.1; setCam(0, 3.2, 11, 0, 1.6, 0);
    O_(() => { head2(t, Wt.copo - 0.1, "QUASE 1 COPO", "DE SUOR POR DIA", YEL, 270, 110, 110); });
  },
  suor(t, lt, d) {
    studio(0x6ad0ff, 0x0a3a6a, 0xd0f4ff, 0xd8ecf4, 0xffffff, 3);
    const f = Wt.fede, k = seg(t, f, f + 0.4);
    show(dropC); dropC.position.set(0, 1.5 + Math.sin(t * 3) * 0.1, 0); dropC.rotation.set(0, Math.sin(t * 1.5) * 0.3, 0); dropC.scale.setScalar(1.3 * (1 - 0.15 * k));
    dropC.userData.smile.rotation.z = t > f ? 0 : Math.PI; dropC.userData.smile.position.y = t > f ? -0.36 : -0.28;
    if (t < f) { show(sparks); sparks.children.forEach((s, i) => { const a = t + i / 24 * Math.PI * 2; s.position.set(Math.cos(a) * 2, 1.6 + Math.sin(a * 2) * 1.2, Math.sin(a) * 1.2); s.scale.setScalar(0.3 * popS(t, Wt.cheiro, 0.3)); s.rotation.z = t * 3; }); }
    [[-1.6, 0.4], [1.6, 0.3], [0, -1.4]].forEach(([x, z], i) => { if (t < f) return; const j = eout(seg(t, f + i * 0.1, f + 0.4 + i * 0.1)); bacAt(bacs[i], lerp(x * 2.5, x, j), 0.65 + (1 - j) * 2, z, t, { s: 0.85, ry: Math.atan2(-x, -z), chomp: Math.abs(Math.sin(t * 14 + i)), evil: true }); });
    setCam(0, 2.6, 10, 0, 1.6, 0);
    O_(() => { head2(t, SH[4].t0 + 0.1, "SUOR NÃO TEM", "CHEIRO", CY, 270, 90, 150); if (t > f) stamp(t, f, "QUEM FEDE É QUEM COME", RED, 1210, 72); });
  },
  resort(t, lt, d) {
    insideShoe();
    show(steam); steam.children.forEach((s, i) => { const ph = (t * 0.35 + hash(i)) % 1; s.position.set((hash(i + 1) - 0.5) * 7, 0.3 + ph * 6, (hash(i + 2) - 0.5) * 6); s.scale.setScalar(0.5 + ph * 1.4); }); steam.userData.mat.opacity = 0.18;
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * Math.PI * 2 + t * 0.25, x = Math.cos(a) * 1.9, z = Math.sin(a) * 1.6;
      show(floats[i]); floats[i].position.set(x, 0.12 + Math.sin(t * 2 + i) * 0.05, z); floats[i].rotation.set(Math.PI / 2 + Math.sin(t * 2 + i) * 0.08, 0, 0);
      bacAt(bacs[i + 3], x, 0.42 + Math.sin(t * 2 + i) * 0.05, z, t, { hop: 0, s: 0.75, ry: -a * 0.3 + Math.PI * 0.05, happy: true, open: 0.5 }); glasses[i + 3].visible = true;
    }
    [[-4.6, -2.5], [4.4, -2]].forEach(([x, z], j) => bacAt(bacs[j + 9], x, 0.62, z, t, { s: 0.9, ry: -x * 0.15, happy: true, hop: 0.3 }));
    glasses[9].visible = glasses[10].visible = true;
    zf = 1; setCam(0, 7.5, 7.5, 0, 0.3, -0.6, 52);
    O_(() => {
      head2(t, SH[5].t0 + 0.05, "SAPATO FECHADO,", "QUENTE E ÚMIDO", YEL, 270, 84, 110);
      const th = clamp(seg(t, Wt.quente - 0.2, Wt.quente + 0.8)); g2.fillStyle = "rgba(255,255,255,0.9)"; roundRect(895, 600, 40, 300, 20); g2.fill(); g2.beginPath(); g2.arc(915, 920, 40, 0, 7); g2.fill();
      g2.fillStyle = RED; roundRect(903, 600 + 280 * (1 - th), 24, 290 * th + 10, 12); g2.fill(); g2.beginPath(); g2.arc(915, 920, 30, 0, 7); g2.fill();
      if (t > Wt.festa) stamp(t, Wt.festa, "RESORT DAS BACTÉRIAS", PINK, 1220, 76);
    });
  },
  come(t, lt, d) {
    insideShoe(); room.children[2].visible = room.children[3].visible = false;
    const tf = [SH[6].t0 + 0.2, Wt.pele];
    show(flakes, drp);
    flakes.children.forEach((f, i) => { const x = (hash(i) - 0.5) * 5, z = (hash(i + 4) - 0.5) * 3.4 + 0.5; const eat = seg(t, Wt.pele + 0.1 + hash(i) * 0.9, Wt.pele + 0.5 + hash(i) * 0.9); f.position.set(x, 0.06, z); f.rotation.set(-Math.PI / 2 + 0.1, 0, i); f.scale.setScalar(Math.max(0.0001, (1 - eat) * popS(t, Wt.pele - 0.2 + hash(i) * 0.3))); });
    drp.children.forEach((dp, i) => { if (i > 14) { dp.visible = false; return; } const eat = seg(t, tf[0] + hash(i) * 0.8, tf[0] + 0.3 + hash(i) * 0.8); dp.position.set((hash(i + 9) - 0.5) * 5, 0.12, (hash(i + 2) - 0.5) * 3 + 0.5); dp.scale.setScalar(Math.max(0.0001, 2.2 * (1 - eat))); });
    [[-1.6, 0.6], [0.2, -0.4], [1.8, 0.9], [-0.4, 1.8]].forEach(([x, z], i) => bacAt(bacs[i], x, 0.62, z, t, { s: 0.85, ry: (hash(i) - 0.5) * 1.2, chomp: Math.abs(Math.sin(t * 13 + i)), hop: 0.05 }));
    zf = 1; setCam(0.5, 4.6, 7.4, 0, 0.5, 0.4, 50);
    O_(() => { pill(t, tf[0], "COMEM SUOR", 300, CY, 76); if (t > Wt.pele) pill(t, Wt.pele, "E PELE MORTA", 420, PINK, 76); });
  },
  molec(t, lt, d) {
    const m2 = t > Wt.metano - 0.1;
    studio(m2 ? 0xd8c81a : 0xffb43a, m2 ? 0x2a2a04 : 0x4a1a04, m2 ? 0xffe03a : 0xffd090, m2 ? 0x5a5a2a : 0x8a5a2a, 0xfff0a0, 3.5);
    const M_ = m2 ? mt : iso; show(M_); M_.position.set(0, 4.0, 0.5); M_.rotation.set(0.3, t * 1.2, 0.15); M_.scale.setScalar((m2 ? 1.0 : 0.62) * popS(t, m2 ? Wt.metano - 0.1 : SH[7].t0 + 0.05, 0.4));
    if (!m2) { show(chz); chz.position.set(0, 0.0, -0.5); chz.rotation.set(0, t * 0.4, 0); chz.scale.setScalar(0.85 * popS(t, Wt.qv - 0.2)); }
    else puffFrom(cloud2, new THREE.Vector3(-2.2, 0.5, -1.5), new THREE.Vector3(0.6, 1, 0), t, eout(seg(t, Wt.metano, Wt.metano + 1)), 2.6, 0.6); show(chz); chz.position.set(-2.4, 0, -1.5); chz.rotation.set(0, 0.6, 0); chz.scale.setScalar(0.6);
    zf = 1.15; setCam(0, 3.4, 12, 0, 2.5, 0);
    O_(() => {
      if (!m2) { text("ÁCIDO ISOVALÉRICO", 540, 280, 100, { k: popK(t, Wt.iso - 0.1), fill: YEL }); if (t > Wt.qv) pill(t, Wt.qv, "CHEIRO DE QUEIJO VELHO", 420, WHITE, 64); }
      else { text("METANOTIOL", 540, 280, 130, { k: popK(t, Wt.metano - 0.05), fill: GRN }); if (t > Wt.enx) { pill(t, Wt.enx, "CHEIRO DE ENXOFRE", 430, YEL, 70); } }
    });
  },
  queijo(t, lt, d) {
    studio(0xffc05a, 0x5a2a0a, 0xfff0c0, 0xe8d0a8, 0xffe0a0, 3.5);
    show(limb); limb.position.set(0.2, 0, -0.4); limb.rotation.set(0, 0.5 + Math.sin(t * 0.8) * 0.2, 0); limb.scale.setScalar(1.15);
    bacAt(bacs[0], -1.3, 1.95, 0.6, t, { s: 0.9, ry: 0.5, happy: true, hop: 0.1 });
    bacAt(bacs[4], 1.2, 1.95, 0.6, t, { s: 0.9, ry: -0.5, happy: true, hop: 0.1 });
    setCam(0, 3.4, 11, 0, 1.6, 0);
    O_(() => {
      head2(t, SH[8].t0 + 0.1, "PARENTE DA BACTÉRIA", "DO QUEIJO", YEL, 270, 76, 130);
      if (t > Wt.limb) stamp(t, Wt.limb, "LIMBURGER", "#ff8a2a", 640, 100);
      const hk = popK(t, Wt.limb + 0.3); if (hk) text("♥", 540, 880 + Math.sin(t * 6) * 10, 120, { k: hk * (1 + 0.1 * Math.sin(t * 10)), fill: RED, font: "Mont", weight: 900 });
    });
  },
  mosq(t, lt, d) {
    studio(0x9ad0ff, 0x1a3a5a, 0xffffff, 0xdce8ec, 0xffffff, 3);
    standFoot(FT, -2.3, 0, 0.9, { face: true, sly: true, lookX: 1 });
    show(limb); limb.position.set(2.6, 0, 0); limb.rotation.set(0, -2.4, 0); limb.scale.setScalar(0.85);
    show(mosq); const sw = Math.sin(t * 2.2);
    mosq.position.set(sw * 1.4, 3.8 + Math.sin(t * 5) * 0.25, 1); mosq.rotation.set(0.1, Math.PI / 2 * Math.sign(Math.cos(t * 2.2)) * 0.9, 0); mosq.scale.setScalar(1.5); mosq.userData.update(t);
    zf = 1.2; setCam(0, 4.2, 21, 0, 2.2, 0);
    O_(() => { head2(t, SH[9].t0 + 0.05, "O MOSQUITO", "DA MALÁRIA", RED, 270, 90, 130); if (t > Wt.dois - 0.1) stamp(t, Wt.dois - 0.1, "É ATRAÍDO PELOS DOIS", YEL, 1210, 74);
      const hk = popK(t, Wt.mosq + 0.3); if (hk) [-1, 1].forEach((s) => text("♥", 540 + s * 260, 760 + Math.sin(t * 6 + s) * 12, 90, { k: hk, fill: PINK, font: "Mont", weight: 900 })); });
  },
  porque(t, lt, d) {
    studio(0x8a5aff, 0x1a0a3a, 0xd0a0ff, 0xd8d0e8, 0xd0a0ff, 3.5);
    standFoot(FT, -1.55, 0, 0.12, { face: true, open: 0.5 }); standFoot(FT2, 1.55, 0, -0.12, { face: true, open: 0.6, green: 0.3, sly: true });
    show(sparks); sparks.children.forEach((s, i) => { if (i > 10) { s.visible = false; return; } const a = t * 1.5 + i; s.position.set(-1.6 + Math.cos(a) * 1.4, 1.5 + Math.sin(a * 1.3) * 1.3, Math.sin(a) * 1); s.scale.setScalar(0.3 * Math.max(0, Math.sin(t * 4 + i))); s.rotation.z = t * 3; });
    puffFrom(cloud, new THREE.Vector3(1.6, 1.2, 1.2), new THREE.Vector3(0.2, 1, 0.2), t, 0.85, 3, 1.1);
    setCam(0, 3.6, 16.5, 0, 1.8, 0);
    O_(() => { head2(t, SH[10].t0 + 0.05, "POR QUE UNS TÊM", "MAIS CHULÉ?", YEL, 270, 90, 140); text("?", 540, 820, 220, { k: popK(t, Wt.chule) * (1 + 0.08 * Math.sin(t * 8)), fill: WHITE, rot: Math.sin(t * 3) * 0.1 }); });
  },
  hiper(t, lt, d) {
    studio(0x3ab0ff, 0x062a4a, 0xbff0ff, 0xd0e4ec, 0xbff0ff, 3.5);
    standFoot(FT, 0, 0, -0.25, { face: true, wide: true, open: 0.7, wiggle: 1, t });
    show(drp); drp.children.forEach((dp, i) => { const ph = (t * 0.9 + hash(i)) % 1, a = hash(i + 2) * Math.PI * 2, sp = 1 + hash(i + 3) * 2.2; dp.position.set(Math.cos(a) * (0.6 + ph * sp), 1.4 + ph * 4.5 - ph * ph * 5.5, Math.sin(a) * (0.6 + ph * sp) + 0.3); dp.scale.setScalar(1.4); });
    zf = 1.8; setCam(0, 3.4, 13, 0, 1.8, 0);
    O_(() => { head2(t, SH[11].t0 + 0.05, "TEM QUEM JÁ NASCE", "SUANDO DEMAIS", CY, 270, 80, 120); if (t > Wt.hiper) stamp(t, Wt.hiper, "HIPERIDROSE", RED, 1210, 96); });
  },
  estresse(t, lt, d) {
    studio(0xff6a5a, 0x3a0a10, 0xffb0a0, null, 0xffd0a0, 3.5);
    show(P1.group); P1.group.position.set(0.4, -0.2, 0); P1.group.rotation.set(0.05, -0.25 + Math.sin(t * 25) * 0.02, 0);
    P1.set({ open: 0.35, wide: true, sad: true, lookX: -0.7 });
    show(paperO); paperO.position.set(-1.9, 1.6 + Math.sin(t * 2) * 0.1, 1.5); paperO.rotation.set(0, 0.5, 0.1 * Math.sin(t * 3));
    show(drp); drp.children.forEach((dp, i) => { if (i > 24) { dp.visible = false; return; } const ph = (t * 1.1 + hash(i)) % 1, s = hash(i) > 0.5 ? 1 : -1; dp.position.set(0.4 + s * (1.1 + ph * 1.8), 1.3 + ph * 1.6 - ph * ph * 3.5, 0.6 + hash(i + 4) * 0.6); dp.scale.setScalar(1.6); });
    zf = 1.3; setCam(0, 0.4, 12.5, 0, 0.3, 0);
    O_(() => { head2(t, SH[12].t0 + 0.05, null, "ESTRESSE", RED, 300, 0, 170); text("TAMBÉM LIGA O SUOR", 540, 460, 76, { k: popK(t, SH[12].t0 + 0.3) }); const hb = Math.max(0, Math.sin(t * 9)) ** 4; g2.fillStyle = `rgba(255,40,60,${0.18 * hb})`; g2.fillRect(0, 0, W, H); });
  },
  horm(t, lt, d) {
    studio(0x3ad0c8, 0x06302e, 0xb0fff0, null, 0xff8ad0, 3.5);
    show(P1.group, hexes); P1.group.position.set(0, -0.2, 0); P1.group.rotation.set(0.05, 0.25, 0); pimple.visible = pimTop.visible = true; pimple.scale.setScalar(1 + 0.15 * Math.sin(t * 6));
    P1.set({ open: 0.3, smile: 0, lookX: 0.4, lookY: 0.3 });
    hexes.children.forEach((h, i) => { const a = t * 1.2 + i / 8 * Math.PI * 2; h.position.set(Math.cos(a) * 2.6, 0.5 + Math.sin(a * 2) * 1.2, Math.sin(a) * 1.4); h.rotation.set(t + i, t * 0.7, 0); h.scale.setScalar(popS(t, SH[13].t0 + i * 0.08)); });
    zf = 1.3; setCam(0, 0.4, 12.5, 0, 0.2, 0);
    O_(() => { head2(t, Wt.adol - 0.1, "ADOLESCENTE", "SUA MAIS", YEL, 270, 100, 140); if (t > Wt.horm) stamp(t, Wt.horm, "HORMÔNIOS", PINK, 1210, 100); });
  },
  tenis(t, lt, d) {
    studio(0xffa34a, 0x3a1a08, 0xffe0a0, 0xe8dcc8, 0xffd090, 3.5);
    show(shoe, cal); shoe.position.set(0, 0, 0); shoe.rotation.set(0, 0.75, 0);
    const days = ["SEG", "TER", "QUA", "QUI", "SEX", "SÁB", "DOM"]; cal.userData.set(days[Math.min(6, Math.floor(seg(t, SH[14].t0 + 0.2, Wt.secar) * 7))]);
    cal.position.set(0, 4.4, -1.5); cal.rotation.set(0, Math.sin(t * 2) * 0.15, 0); cal.scale.setScalar(0.85);
    const n = Math.floor(lerp(0, 14, seg(t, Wt.colonia - 0.2, Wt.cresce + 0.4)));
    for (let i = 0; i < 14; i++) { if (i >= n) break; const a = i * 2.4, r = 2.2 + (i % 3) * 0.5; bacAt(bacs[i], Math.cos(a) * r, 0.55 + (i % 4) * 0.7, Math.sin(a) * r * 0.7, t, { s: 0.55 * popS(t, Wt.colonia - 0.2 + i * 0.1, 0.25), ry: -a, happy: true, hop: 0.2 }); }
    puffFrom(cloud, shoe.userData.mouth.clone().applyEuler(shoe.rotation), new THREE.Vector3(-0.2, 1, 0.2), t, 0.5, 2.5, 0.9);
    setCam(0, 4.0, 14.5, 0, 2.3, 0);
    O_(() => { head2(t, Wt.mesmo - 0.15, "O MESMO TÊNIS", "TODO DIA?", YEL, 240, 84, 120); if (t > Wt.secar && t < Wt.colonia) pill(t, Wt.secar, "NÃO DÁ TEMPO DE SECAR", 1210, CY, 64); if (t > Wt.colonia) stamp(t, Wt.colonia, "A COLÔNIA SÓ CRESCE", RED, 1210, 80); });
  },
  meia(t, lt, d) {
    studio(0x8a8aa8, 0x1a1a2a, 0xd0d0ff, 0xc8c8d8, 0xd0d0ff, 3.5);
    show(sockS); sockS.position.set(0, 0, 0); sockS.rotation.set(0, 0.8 + Math.sin(t) * 0.2, 0); sockS.scale.setScalar(1.05);
    puffFrom(cloud, new THREE.Vector3(0, 2.4, -0.4), new THREE.Vector3(0, 1, 0.3), t, 0.4 + 0.6 * eout(seg(t, Wt.abafa - 0.2, Wt.abafa + 0.6)), 3, 1.2);
    setCam(1.5, 3.4, 13, 0, 1.8, 0);
    O_(() => { head2(t, SH[15].t0 + 0.05, "MEIA", "SINTÉTICA", "#b0b8ff", 270, 90, 150); if (t > Wt.abafa) stamp(t, Wt.abafa, "ABAFA TUDO", RED, 1210, 100); });
  },
  fungo(t, lt, d) {
    studio(0x6a3a9a, 0x14081e, 0xc090ff, 0xd8cce4, 0x9aff6a, 3.5);
    standFoot(FT, 0, 0, -0.3, { face: true, sly: false, wide: t > Wt.fungo, open: 0.5, lookX: 0.5, lookY: -0.6 });
    FT.group.updateMatrixWorld(true);
    shrooms.forEach((s, i) => { const a = FT.toes[Math.min(4, i)].getWorldPosition(new THREE.Vector3()), b = FT.toes[Math.min(4, i + 1)].getWorldPosition(new THREE.Vector3()); show(s); s.position.copy(a).lerp(b, i < 4 ? 0.5 : 0).add(new THREE.Vector3(0, i < 4 ? 0.15 : 0.3, i < 4 ? -0.05 : 0.3)); s.scale.setScalar(1.35 * popS(t, Wt.fungo - 0.3 + i * 0.12, 0.35)); s.rotation.set(0, -0.3, Math.sin(t * 3 + i) * 0.1); });
    zf = 1.9; setCam(1.6, 3.4, 8.5, 0.1, 0.9, 1.0);
    O_(() => { head2(t, SH[16].t0 + 0.05, "ÀS VEZES", "É FUNGO", GRN, 270, 90, 150); if (t > Wt.atleta) stamp(t, Wt.atleta, "PÉ DE ATLETA", PINK, 1210, 100); });
  },
  dica(t, lt, d) {
    const steps = [Wt.lava, Wt.seca, Wt.troca, Wt.reveza, Wt.talco];
    let st = 0; steps.forEach((s, i) => { if (t >= s - 0.12) st = i; });
    studio(0x46d6a0, 0x063a2a, 0xc0ffe8, 0xdcefe6, 0xffffff, 3.5);
    if (st <= 1) {
      standFoot(FT, 0, 0, -0.3, { face: true, open: 0.6, lookY: 0.3, wiggle: st === 1 ? 1 : 0, t });
      if (st === 0) { show(soap, drp); soap.children.forEach((b, i) => { const ph = (t * 0.4 + hash(i)) % 1; b.position.set((hash(i + 1) - 0.5) * 3, 0.5 + ph * 4, (hash(i + 2) - 0.5) * 3 + 0.8); b.scale.setScalar(0.4 + ph * 0.6); }); drp.children.forEach((dp, i) => { if (i > 30) { dp.visible = false; return; } const ph = (t * 1.6 + hash(i)) % 1; dp.position.set((hash(i + 3) - 0.5) * 3, 7 - ph * 6.5, (hash(i + 5) - 0.5) * 3); dp.scale.setScalar(1.3); }); }
      else { show(towelO); towelO.position.set(Math.sin(t * 9) * 0.8, 0.9, 2.1); towelO.rotation.set(0.25, Math.sin(t * 9) * 0.2, 0); towelO.scale.setScalar(0.55); }
      zf = 2.0; setCam(1.2, 3.6, 10, 0, 1.4, 0.8);
    } else if (st === 2) {
      const k = seg(t, Wt.troca - 0.1, Wt.troca + 0.5);
      show(sockS, sockO); sockS.position.set(lerp(0, -6, eio(k)), lerp(0, 3, eio(k)), 0); sockS.rotation.set(0, 0.8, -k * 2); sockO.position.set(0, 0, 0); sockO.rotation.set(0, 0.8, 0); sockO.scale.setScalar(popS(t, Wt.troca + 0.25, 0.35));
      show(sparks); sparks.children.forEach((s, i) => { const a = t + i / 24 * Math.PI * 2; s.position.set(Math.cos(a) * 2.2, 1.6 + Math.sin(a * 2) * 1.6, Math.sin(a) * 1.4); s.scale.setScalar(0.3 * popS(t, Wt.troca + 0.4)); s.rotation.z = t * 3; });
      setCam(1.5, 3.4, 13, 0, 1.8, 0);
    } else if (st === 3) {
      const k = eio(seg(t, Wt.reveza, Wt.reveza + 0.7));
      show(shoe, shoe2, sunO); shoe.position.set(lerp(-1.6, 1.6, k), 0, lerp(0, -1.5, Math.sin(k * Math.PI))); shoe.rotation.set(0, 0.6, 0); shoe.scale.setScalar(0.75);
      shoe2.position.set(lerp(1.6, -1.6, k), 0, lerp(0, 1.5, Math.sin(k * Math.PI))); shoe2.rotation.set(0, 0.6, 0); shoe2.scale.setScalar(0.75);
      sunO.position.set(lerp(1.6, -1.6, k) * 0 + 1.6, 5.2, -1); sunO.rotation.z = t; sunO.scale.setScalar(0.8);
      setCam(0, 4, 15, 0, 2.2, 0);
    } else {
      standFoot(FT, -0.2, 0, -0.3, { face: true, open: 0.4, blink: 0.6 });
      show(talcO, powder); talcO.position.set(1.6, 4.0, 1.2); talcO.rotation.set(0, 0, 2.3 + Math.sin(t * 14) * 0.08); talcO.scale.setScalar(0.6);
      powder.children.forEach((p, i) => { const ph = (t * 0.9 + hash(i)) % 1; p.position.set(lerp(1.0, (hash(i) - 0.5) * 2.5, ph), lerp(3.4, 0.6, ph), lerp(1.2, (hash(i + 3) - 0.5) * 2 + 0.6, ph)); p.scale.setScalar(0.15 + ph * 0.5); }); powder.userData.mat.opacity = 0.55;
      zf = 1.8; setCam(1.2, 3.8, 11, 0.2, 1.8, 0.6);
    }
    O_(() => {
      text("PRA PREVENIR:", 540, 250, 96, { k: popK(t, SH[17].t0 + 0.05), fill: YEL });
      const lab = ["LAVA BEM O PÉ", "SECA ENTRE OS DEDOS", "TROCA DE MEIA TODO DIA", "REVEZA O TÊNIS", "TALCO OU ANTITRANSPIRANTE"];
      const k = popK(t, steps[st] - 0.1);
      text(`DICA ${st + 1}/5`, 540, 375, 62, { k, fill: "#06301f", box: WHITE, stroke: false });
      text(lab[st], 540, 490, 92, { k, fill: WHITE, maxW: 880, rot: -0.02 });
      for (let i = 0; i < 5; i++) { const x = 540 + (i - 2) * 70, on = i <= st; g2.beginPath(); g2.arc(x, 585, 22, 0, 7); g2.fillStyle = on ? "#46e682" : "rgba(0,0,0,0.35)"; g2.fill(); g2.lineWidth = 5; g2.strokeStyle = "#fff"; g2.stroke(); if (i < st || (i === st && t > steps[i] + 0.3)) check(x, 585, 0.55); }
    });
  },
  cta(t, lt, d) {
    studio(0xff4048, 0x2a0a2a, 0xffb040, 0xe8c8c0, 0xffd63c, 4);
    standFoot(FT, 0, 0, -0.25 + Math.sin(t * 2) * 0.1, { face: true, sly: true, open: 0.45, lookX: Math.sin(t * 1.5) * 0.5, wiggle: 1, t });
    puffFrom(cloud, new THREE.Vector3(0.4, 1.0, 1.6), new THREE.Vector3(0.6, 1, 0.3), t, 0.5 + 0.2 * Math.sin(t * 2), 2.4, 0.8);
    zf = 1.9; setCam(0.8, 3.6, 10.5, 0, 1.6, 0.4);
    O_(() => {
      head2(t, Wt.voce - 0.3, "E AÍ, VOCÊ TEM", "CHULÉ OU NÃO?", YEL, 270, 84, 130);
      if (t > Wt.comenta - 0.2) { text("SIM", 330, 1200, 90, { k: popK(t, Wt.comenta - 0.2), box: "#46e682", fill: "#0a2a14", stroke: false }); text("NÃO", 750, 1200, 90, { k: popK(t, Wt.comenta - 0.05), box: RED, fill: WHITE, stroke: false }); stamp(t, Wt.comenta + 0.1, "COMENTA", PINK, 720, 110); }
    });
  },
};

// ---------- loop ----------
let overlay = []; const O = (f) => overlay.push(f);
const shotEnd = (i) => (i + 1 < SH.length ? SH[i + 1].t0 : TL.DUR);
const shakeEv = [...TL.sfx.booms, ...TL.sfx.hits];
const shake = (t) => shakeEv.reduce((a, e) => a + (t >= e ? 0.12 * Math.exp(-(t - e) * 7) : 0), 0);
function reset() {
  all.forEach((o) => { o.visible = false; });
  accent.visible = false;
  hats.forEach((h) => { h.visible = false; }); glasses.forEach((g) => { g.visible = false; });
  bacs.forEach((b) => { b.group.rotation.set(0, 0, 0); b.group.scale.setScalar(1); });
  hemi.intensity = 0.6; key.intensity = 330; cloud.userData.mat.emissiveIntensity = 0.3; rimCol.set(0x9ab8ff); rimI = 3.2; focusDist = null; aperture = 0.0012;
  [P1, FT, FT2].forEach((p) => { p.group.rotation.set(0, 0, 0); p.group.scale.setScalar(1); p.group.position.set(0, 0, 0); });
  FT.set({}); FT2.set({}); inside = false; zf = 1.5; pimple.visible = pimTop.visible = false; pores.visible = false; drp.children.forEach((d) => { d.visible = true; }); sparks.children.forEach((s) => { s.visible = true; });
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
  // contraluz colorida atrás do assunto (lição do Wing It!: sempre separar o personagem do fundo)
  const back_ = look.clone().sub(cam.position).setY(0).normalize();
  rim.position.copy(look).addScaledVector(back_, 8).add(new THREE.Vector3(0, 5, 0)); rim.target.position.copy(look); rim.color.copy(rimCol); rim.intensity = rimI;
  dof.uniforms.focus.value = focusDist ?? cam.position.distanceTo(look); dof.uniforms.aperture.value = aperture;
  grade.uniforms.time.value = t;
  // zoom-blur de transição: cresce até o corte e some logo depois
  let wv = 0; SH.forEach((s, j) => { if (j) { const dt = t - s.t0; if (dt > -0.12 && dt < 0.14) wv = Math.max(wv, dt < 0 ? 1 + dt / 0.12 : 1 - dt / 0.14); } });
  grade.uniforms.whip.value = wv * wv;
  // bokeh e poeira ao redor do olhar
  const fwd = look.clone().sub(cam.position).normalize(), right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize(), up = new THREE.Vector3().crossVectors(right, fwd);
  bokeh.forEach((s, j) => { const [a, b, c] = s.userData.seed; s.position.copy(cam.position).addScaledVector(fwd, 24 + c * 10).addScaledVector(right, (a - 0.5) * 12 + Math.sin(t * 0.3 + j) * 0.5).addScaledVector(up, (b - 0.5) * 22 + Math.cos(t * 0.25 + j) * 0.5); s.scale.setScalar(2 + c * 3); s.material.color.copy(skyU.glow.value); s.visible = !inside; });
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
