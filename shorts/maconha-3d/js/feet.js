// Modelos do Short do chulé: pé, tênis, queijo, mosquito, gota de suor, fungos, meia, toalha, talco...
import * as THREE from "three";
import { M, rbox, canvasTex, shadows } from "./assets.js";

const SPH = new THREE.SphereGeometry(1, 48, 32);
const mk = (geo, mat, parent, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// largura da sola (meia-largura) ao longo do comprimento s: 0 calcanhar ... 1 ponta
export const soleW = (s) => 0.62 + 0.16 * smooth(0.0, 0.18, s) - 0.12 * Math.exp(-((s - 0.45) ** 2) / 0.02) + 0.32 * smooth(0.45, 0.75, s) - 0.25 * smooth(0.85, 1.0, s);
export const FOOT_L = 4.4, FOOT_Z0 = -2.1;
function soleShape(scale = 1, len = FOOT_L) {
  const pts = [], N = 40;
  for (let i = 0; i <= N; i++) { const s = i / N; pts.push(new THREE.Vector2(soleW(s) * scale * (1 + 0.08 * s), FOOT_Z0 * scale + s * len * scale)); }
  for (let i = N; i >= 0; i--) { const s = i / N; pts.push(new THREE.Vector2(-soleW(s) * scale * (1 - 0.04 * s), FOOT_Z0 * scale + s * len * scale)); }
  // arredonda as pontas
  const sh = new THREE.Shape(); sh.moveTo(pts[0].x, pts[0].y);
  const c = new THREE.SplineCurve([...pts, pts[0]]); sh.setFromPoints(c.getPoints(160));
  return sh;
}
function flatExtrude(shape, h, bevel, mat) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(0.01, h - 2 * bevel), bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 8, curveSegments: 64 });
  g.rotateX(Math.PI / 2); g.translate(0, h - bevel, 0);   // plano XY -> chão XZ (y para cima); a forma usa y como z
  // após rotateX(+90°): (x, y, z) -> (x, -z, y). A forma tem z = y_original... corrige o sinal de z
  g.scale(1, 1, 1);
  return new THREE.Mesh(g, mat);
}

// ---------- pé cartoon ----------
export function foot(o = {}) {
  const g = new THREE.Group(), skin = M.skin(o.skin ?? 0xf0b088);
  const base = flatExtrude(soleShape(), 0.5, 0.26, skin); g.add(base);
  base.geometry.scale(1, 1, 1);
  mk(SPH, skin, g, 0.05, 0.62, 0.15, 0.82, 0.52, 1.75);             // dorso
  mk(SPH, skin, g, 0, 0.8, -1.25, 0.66, 0.66, 0.72);                  // calcanhar
  const leg = mk(new THREE.CylinderGeometry(0.58, 0.66, 3.2, 40), skin, g, 0, 2.2, -1.05);
  [-1, 1].forEach((s) => mk(SPH, skin, g, s * 0.6, 1.25, -1.05, 0.16, 0.2, 0.2));   // tornozelos
  // dedos (z da ponta ~ +2.2): dedão no lado -x
  const nailM = M.gloss(0xffe6dc, 0.15);
  const toes = [];
  const T = [[-0.62, 1.72, 0.34], [-0.18, 1.82, 0.26], [0.17, 1.74, 0.24], [0.48, 1.6, 0.22], [0.74, 1.4, 0.2]];
  T.forEach(([x, z, r], i) => {
    r *= 1.3; const tg = new THREE.Group(); tg.position.set(x * 1.05, 0.45 + r * 0.55, z + 0.32); g.add(tg);
    mk(SPH, skin, tg, 0, 0, 0, r, r * 0.92, r * 1.12);
    const n = mk(SPH, nailM, tg, 0, r * 0.55, r * 0.5, r * 0.62, r * 0.25, r * 0.55); n.rotation.x = 0.35;
    toes.push(tg);
  });
  // rosto opcional (olhos no peito do pé)
  const face = new THREE.Group(); face.position.set(0.05, 1.05, 0.65); face.rotation.x = -0.75; face.scale.setScalar(o.faceScale ?? 1.55); g.add(face);
  const white = M.gloss(0xffffff, 0.1), pupM = M.gloss(0x161210, 0.05);
  const eyes = [-1, 1].map((s) => {
    const e = new THREE.Group(); e.position.set(s * 0.32, 0, 0); face.add(e);
    mk(SPH, white, e, 0, 0, 0, 0.26, 0.3, 0.2);
    const ir = new THREE.Group(); e.add(ir);
    mk(SPH, M.gloss(0x3a6a2a, 0.1), ir, 0, 0, 0.13, 0.14, 0.16, 0.1); mk(SPH, pupM, ir, 0, 0, 0.19, 0.08, 0.09, 0.06); mk(SPH, white, ir, 0.04, 0.05, 0.24, 0.03, 0.03, 0.02);
    const lid = mk(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), skin, e, 0, 0, 0, 0.275, 0.315, 0.215);
    return { ir, lid, s };
  });
  const mouth = new THREE.Group(); mouth.position.set(0, -0.48, 0.12); face.add(mouth);
  const mIn = mk(SPH, M.gloss(0x4a0a14, 0.4), mouth, 0, 0, 0, 0.26, 0.12, 0.1);
  const mT = mk(SPH, M.wet(0xe0606e), mouth, 0, -0.05, 0.03, 0.16, 0.06, 0.08);
  function set(p = {}) {
    face.visible = !!p.face;
    const bl = p.blink ?? 0;
    eyes.forEach((E) => { E.lid.rotation.x = -1.35 + bl * 1.3 + (p.wide ? -0.3 : 0) + (p.sly ? 0.55 : 0); E.ir.position.x = (p.lookX ?? 0) * 0.07; E.ir.position.y = (p.lookY ?? 0) * 0.06; E.ir.scale.setScalar(p.wide ? 0.75 : 1); });
    const op = p.open ?? 0.3; mIn.scale.set(0.26 + 0.05 * op, 0.03 + 0.17 * op, 0.1); mT.visible = op > 0.3;
    skin.color.set(o.skin ?? 0xf0b088).lerp(new THREE.Color(0x9ad070), p.green ?? 0).lerp(new THREE.Color(0xff8a7a), p.red ?? 0);
    toes.forEach((t, i) => { t.rotation.x = (p.wiggle ?? 0) * Math.sin((p.t ?? 0) * 12 + i) * 0.25; });
  }
  set({});
  g.userData = { toes, leg };
  return { group: shadows(g), set, toes, skin };
}
// pontos na sola (coordenadas locais do pé)
export function solePoints(n, seed = 1) {
  let r = seed * 99.1; const rnd = () => { r = (r * 16807) % 2147483647; return (r % 100000) / 100000; };
  const out = [];
  while (out.length < n) { const s = rnd(), u = rnd() * 2 - 1; out.push(new THREE.Vector3(u * soleW(s) * 0.9, -0.02, FOOT_Z0 + s * FOOT_L * 0.98)); }
  return out;
}

// ---------- tênis ----------
export function sneaker(color = 0xff3a4a, accent = 0xffffff) {
  const g = new THREE.Group();
  const rubber = M.gloss(0xf6f4ee, 0.4, { clearcoat: 0.3 }), up = new THREE.MeshPhysicalMaterial({ color, roughness: 0.55, sheen: 1, sheenColor: new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.4), clearcoat: 0.2 });
  const sole = flatExtrude(soleShape(1.14), 0.42, 0.12, rubber); g.add(sole);
  const stripe = flatExtrude(soleShape(1.145), 0.12, 0.04, M.gloss(accent === 0xffffff ? 0x2a2a3a : accent, 0.4)); stripe.position.y = 0.3; g.add(stripe);
  const upper = flatExtrude(soleShape(1.06), 1.3, 0.5, up); upper.position.y = 0.35; g.add(upper);
  mk(SPH, up, g, 0, 1.15, 0.6, 0.95, 0.75, 1.8);                  // peito do pé
  mk(SPH, up, g, 0, 1.4, -1.35, 0.85, 0.95, 0.9);                  // calcanhar alto
  const collar = mk(new THREE.TorusGeometry(0.62, 0.17, 16, 40), M.gloss(0xf6f4ee, 0.5), g, 0, 2.18, -1.05, 1, 1.25, 1); collar.rotation.x = Math.PI / 2 + 0.15;
  const hole = mk(new THREE.CircleGeometry(0.6, 40), M.matte(0x1a0d08, 1), g, 0, 2.2, -1.05, 1, 1.25, 1); hole.rotation.x = -Math.PI / 2 + 0.15;
  const tongue = rbox(0.8, 0.12, 1.4, 0.06, M.gloss(accent, 0.5)); tongue.position.set(0, 2.05, -0.35); tongue.rotation.x = -0.6; g.add(tongue);
  for (let i = 0; i < 5; i++) { const l = mk(new THREE.CapsuleGeometry(0.05, 0.75, 4, 10), M.gloss(0xffffff, 0.4), g, 0, 1.92 - i * 0.13, 0.05 + i * 0.34); l.rotation.z = Math.PI / 2; }
  const logo = mk(new THREE.CircleGeometry(0.32, 32), M.gloss(accent, 0.3), g, 1.08, 1.05, -0.2); logo.rotation.y = Math.PI / 2 + 0.1;
  const logo2 = mk(new THREE.CircleGeometry(0.32, 32), M.gloss(accent, 0.3), g, -1.08, 1.05, -0.2); logo2.rotation.y = -Math.PI / 2 - 0.1;
  g.userData.mouth = new THREE.Vector3(0, 2.25, -1.05);
  return shadows(g);
}

// ---------- queijo ----------
export function cheese(limburger = false) {
  const g = new THREE.Group();
  const holes = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = limburger ? "#f3dc9a" : "#ffd24a"; c.fillRect(0, 0, w, h);
    let r = 7; const rnd = () => { r = (r * 16807) % 2147483647; return (r % 10000) / 10000; };
    for (let i = 0; i < (limburger ? 26 : 18); i++) { const x = rnd() * w, y = rnd() * h, rr = 10 + rnd() * 34; const gr = c.createRadialGradient(x - rr * 0.3, y - rr * 0.3, rr * 0.1, x, y, rr); gr.addColorStop(0, limburger ? "#b8963a" : "#d89a1a"); gr.addColorStop(1, limburger ? "#e8cc80" : "#f7c43a"); c.fillStyle = gr; c.beginPath(); c.arc(x, y, rr, 0, 7); c.fill(); }
  });
  holes.wrapS = holes.wrapT = THREE.RepeatWrapping; holes.repeat.set(0.35, 0.35);
  const R = 2.3, A = 0.42;
  const s = new THREE.Shape(); s.moveTo(0, 0); s.absarc(0, 0, R, -A, A, false); s.lineTo(0, 0);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 1.1, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 4, curveSegments: 32 });
  const body = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: holes, roughness: 0.45, clearcoat: 0.4, sheen: 0.5, sheenColor: new THREE.Color(0xfff0b0) }));
  body.rotation.x = -Math.PI / 2; body.position.x = -R * 0.55; g.add(body);
  const rs = new THREE.Shape(); rs.absarc(0, 0, R + 0.09, -A - 0.02, A + 0.02, false); rs.absarc(0, 0, R - 0.08, A + 0.02, -A - 0.02, true);
  const rind = new THREE.Mesh(new THREE.ExtrudeGeometry(rs, { depth: 1.12, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.06, bevelSegments: 3, curveSegments: 32 }), M.gloss(limburger ? 0xc8783a : 0xf0b02a, 0.5, { clearcoat: 0.5 }));
  rind.rotation.x = -Math.PI / 2; rind.position.x = -R * 0.55; rind.position.y = -0.01; g.add(rind);
  return shadows(g);
}

// ---------- mosquito ----------
export function mosquito() {
  const g = new THREE.Group();
  const stripes = canvasTex(256, 64, (c, w, h) => { c.fillStyle = "#2a2a30"; c.fillRect(0, 0, w, h); c.fillStyle = "#e8e8f0"; for (let i = 0; i < 8; i++) c.fillRect(i * 32, 0, 10, h); });
  const abd = mk(new THREE.CapsuleGeometry(0.16, 0.9, 8, 20), new THREE.MeshPhysicalMaterial({ map: stripes, roughness: 0.35, clearcoat: 1 }), g, 0, 0.1, -0.7); abd.rotation.x = Math.PI / 2 - 0.25;
  const dark = M.gloss(0x2a2a32, 0.3);
  mk(SPH, dark, g, 0, 0.15, 0, 0.26, 0.24, 0.32);
  const hd = new THREE.Group(); hd.position.set(0, 0.22, 0.38); g.add(hd);
  mk(SPH, dark, hd, 0, 0, 0, 0.2);
  const white = M.gloss(0xffffff, 0.1), pupM = M.gloss(0x111111, 0.05);
  [-1, 1].forEach((s) => { mk(SPH, white, hd, s * 0.12, 0.08, 0.12, 0.11, 0.13, 0.09); mk(SPH, pupM, hd, s * 0.12, 0.08, 0.2, 0.05, 0.06, 0.03); });
  const nose = mk(new THREE.CylinderGeometry(0.018, 0.008, 0.9, 6), dark, hd, 0, -0.18, 0.45); nose.rotation.x = Math.PI / 2 + 0.5;
  const legs = [];
  for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, k = Math.floor(i / 2); const l = mk(new THREE.CylinderGeometry(0.012, 0.008, 1.5, 5), dark, g, s * 0.5, -0.35, 0.15 - k * 0.2); l.rotation.z = s * 0.9; l.rotation.x = (k - 1) * 0.5; legs.push(l); }
  const wm = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, roughness: 0.1, side: THREE.DoubleSide, iridescence: 1 });
  const wings = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 0.12, 0.35, -0.05); g.add(p); const w = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), wm); w.scale.set(0.35, 1, 1); w.rotation.x = -Math.PI / 2; w.position.set(s * 0.15, 0, -0.45); p.add(w); return { p, s }; });
  g.userData = { hd, wings };
  g.userData.update = (t) => wings.forEach((w) => { w.p.rotation.z = w.s * (0.3 + 0.6 * Math.sin(t * 90)); });
  return shadows(g);
}

// ---------- gotinha de suor ----------
export function dropChar() {
  const g = new THREE.Group();
  const prof = []; for (let i = 0; i <= 40; i++) { const u = i / 40, a = u * Math.PI; const y = -Math.cos(a); let r = Math.sin(a); if (y > 0.2) r *= Math.max(0.001, 1 - (y - 0.2) / 1.6); prof.push(new THREE.Vector2(Math.max(0.001, r), y + (y > 0.2 ? (y - 0.2) * 0.9 : 0))); }
  prof.push(new THREE.Vector2(0.001, prof[prof.length - 1].y + 0.05));
  const mat = new THREE.MeshPhysicalMaterial({ color: 0x9ae4ff, roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.82, emissive: 0x1a5a80, emissiveIntensity: 0.25, iridescence: 0.4 });
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 64), mat); g.add(body);
  const white = M.gloss(0xffffff, 0.1), pupM = M.gloss(0x10202a, 0.05);
  [-1, 1].forEach((s) => { mk(SPH, white, g, s * 0.3, 0.05, 0.82, 0.17, 0.21, 0.1); mk(SPH, pupM, g, s * 0.3, 0.03, 0.9, 0.09, 0.11, 0.05); mk(SPH, white, g, s * 0.3 + 0.04, 0.08, 0.95, 0.03, 0.03, 0.02); });
  const sm = mk(new THREE.TorusGeometry(0.16, 0.035, 8, 24, Math.PI), M.gloss(0x10202a, 0.2), g, 0, -0.28, 0.9); sm.rotation.z = Math.PI;
  g.userData.mat = mat; g.userData.smile = sm;
  return shadows(g);
}
export function drops(n = 40) {
  const g = new THREE.Group(); const geo = new THREE.SphereGeometry(0.09, 16, 12);
  const mat = new THREE.MeshPhysicalMaterial({ color: 0xaeeaff, roughness: 0.02, clearcoat: 1, transparent: true, opacity: 0.85, emissive: 0x1a5a80, emissiveIntensity: 0.3 });
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geo, mat); m.scale.set(1, 1.3, 1); g.add(m); }
  return g;
}

// ---------- fungos (cogumelinhos fofos) ----------
export function shroom(color = 0x9a5aff, seed = 1) {
  const g = new THREE.Group();
  const stem = mk(new THREE.CylinderGeometry(0.16, 0.22, 0.55, 20), M.gloss(0xf6f0e4, 0.5), g, 0, 0.27, 0);
  const cap = mk(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), M.gloss(color, 0.3, { sheen: 1, sheenColor: new THREE.Color(0xffffff) }), g, 0, 0.5, 0, 0.45, 0.35, 0.45);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + seed; mk(SPH, M.gloss(0xffffff, 0.3), g, Math.cos(a) * 0.26, 0.72, Math.sin(a) * 0.26, 0.07, 0.03, 0.07); }
  const white = M.gloss(0xffffff, 0.1), pupM = M.gloss(0x111111, 0.05);
  [-1, 1].forEach((s) => { mk(SPH, white, g, s * 0.08, 0.32, 0.17, 0.05, 0.065, 0.03); mk(SPH, pupM, g, s * 0.08, 0.31, 0.195, 0.025, 0.035, 0.015); });
  return shadows(g);
}

// ---------- meia ----------
export function sock(color = 0xffffff, synthetic = false) {
  const pts = [new THREE.Vector3(0, 3.2, -1.2), new THREE.Vector3(0, 1.6, -1.2), new THREE.Vector3(0, 0.7, -0.8), new THREE.Vector3(0, 0.55, 0.6), new THREE.Vector3(0, 0.55, 1.8)];
  const tex = canvasTex(256, 512, (c, w, h) => { c.fillStyle = "#" + new THREE.Color(color).getHexString(); c.fillRect(0, 0, w, h); c.fillStyle = synthetic ? "rgba(255,255,255,0.25)" : "rgba(0,0,0,0.12)"; for (let i = 0; i < 64; i++) c.fillRect(i * 4, 0, 1.5, h); c.fillStyle = synthetic ? "#3a6aff" : "#ff4a5a"; c.fillRect(0, 0, w, 30); c.fillRect(0, 44, w, 14); });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  const mat = synthetic ? new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, iridescence: 0.6 }) : new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.9, sheen: 1, sheenColor: new THREE.Color(0xffffff) });
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.62, 40), mat));
  mk(SPH, mat, g, 0, 0.55, 1.8, 0.62, 0.62, 0.7);
  return shadows(g);
}

export function towel() {
  const tex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#3cd2ff"; c.fillRect(0, 0, w, h); c.fillStyle = "#ffffff"; c.fillRect(0, 40, w, 22); c.fillRect(0, 190, w, 22); for (let i = 0; i < 2000; i++) { c.fillStyle = `rgba(255,255,255,${Math.random() * 0.15})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
  return shadows(rbox(3.2, 0.5, 2.2, 0.22, new THREE.MeshPhysicalMaterial({ map: tex, roughness: 1, sheen: 1, sheenColor: new THREE.Color(0xffffff) })));
}
export function talc() {
  const g = new THREE.Group();
  const prof = [[0.001, -1.4], [0.85, -1.4], [0.95, -1.2], [0.95, 0.8], [0.7, 1.25], [0.45, 1.45], [0.001, 1.5]].map(([x, y]) => new THREE.Vector2(x, y));
  g.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 64), M.gloss(0xffffff, 0.25)));
  const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.96, 1.1, 48, 1, true, -1, 2), new THREE.MeshStandardMaterial({ map: canvasTex(512, 200, (c, w, h) => { c.fillStyle = "#ff8ac0"; c.fillRect(0, 0, w, h); c.font = "120px Anton"; c.textAlign = "center"; c.fillStyle = "#fff"; c.fillText("TALCO", w / 2, 145); }) }));
  lab.rotation.y = Math.PI / 2; lab.position.y = -0.2; g.add(lab);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.45, 0.3, 32), M.gloss(0xff8ac0, 0.3)); cap.position.y = 1.55; g.add(cap);
  return shadows(g);
}
export function puffs(n = 30, color = 0xffffff) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 1, transparent: true, opacity: 0.5, depthWrite: false });
  for (let i = 0; i < n; i++) g.add(new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), mat));
  g.userData.mat = mat; return g;
}
export function sunglasses() {
  const g = new THREE.Group(), lens = M.gloss(0x111118, 0.05, { iridescence: 1 }), fr = M.gloss(0xff3a8a, 0.3);
  [-1, 1].forEach((s) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.04, 24), lens); l.rotation.x = Math.PI / 2; l.position.x = s * 0.17; g.add(l); });
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.03), fr); g.add(b);
  return g;
}
export function floatRing() {
  const tex = canvasTex(256, 32, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#ffffff" : "#ff4a7a"; c.fillRect(i * 32, 0, 32, h); } });
  return shadows(new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.28, 20, 48), new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.2, clearcoat: 1 })));
}
export function calendarCard() {
  const g = new THREE.Group();
  g.add(rbox(2.4, 2.6, 0.3, 0.12, M.matte(0xffffff, 0.6)));
  const top = rbox(2.4, 0.7, 0.34, 0.12, M.gloss(0xff4048)); top.position.y = 1.0; g.add(top);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.7), new THREE.MeshBasicMaterial({ transparent: true })); face.position.set(0, -0.3, 0.17); g.add(face);
  const cache = {};
  g.userData.set = (s) => { if (!cache[s]) cache[s] = canvasTex(420, 340, (c, w, h) => { c.clearRect(0, 0, w, h); c.font = "190px Anton"; c.fillStyle = "#111"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(s, w / 2, h / 2 + 15); }); face.material.map = cache[s]; face.material.needsUpdate = true; };
  g.userData.set("SEG");
  return shadows(g);
}
export function paper() {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.4, 0.03), new THREE.MeshStandardMaterial({ map: canvasTex(360, 480, (c, w, h) => { c.fillStyle = "#fbfbf4"; c.fillRect(0, 0, w, h); c.font = "70px Anton"; c.fillStyle = "#222"; c.textAlign = "center"; c.fillText("PROVA", w / 2, 80); c.fillStyle = "#9aa"; for (let i = 0; i < 9; i++) c.fillRect(30, 120 + i * 36, w - 60 - (i % 3) * 40, 8); c.font = "150px Anton"; c.fillStyle = "#ff3a3a"; c.fillText("?", w * 0.78, h * 0.9); }) })));
  return shadows(g);
}
export function hexRing(color = 0xff50b4) {
  return new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.07, 8, 6), M.glow(color, 2.5));
}
export function sunDisc() {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), M.glow(0xffd63c, 4)));
  for (let k = 0; k < 10; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.7, 12), M.glow(0xffa020, 3)); const a = k / 10 * Math.PI * 2; c.position.set(Math.cos(a) * 1.45, Math.sin(a) * 1.45, 0); c.rotation.z = a - Math.PI / 2; g.add(c); }
  return g;
}
// molécula a partir de átomos [elemento, x, y, z] e ligações [i, j]
export function moleculeFrom(atoms, bonds) {
  const g = new THREE.Group();
  const col = { C: [0x3a3e48, 0.55], H: [0xf4f6fa, 0.36], O: [0xff4a4a, 0.55], S: [0xffd63c, 0.7] };
  const bm = M.gloss(0xb8bcc8, 0.3);
  atoms.forEach(([e, x, y, z]) => mk(SPH, M.gloss(col[e][0], 0.18), g, x, y, z, col[e][1]));
  bonds.forEach(([i, j]) => { const A = new THREE.Vector3(...atoms[i].slice(1)), B = new THREE.Vector3(...atoms[j].slice(1)); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, A.distanceTo(B), 14), bm); c.position.copy(A).add(B).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); g.add(c); });
  return shadows(g);
}
// ácido isovalérico (CH3)2CH-CH2-COOH, esqueleto simplificado
export const ISOVALERIC = () => moleculeFrom(
  [["C", -2.0, 0.8, 0], ["C", -2.0, -0.9, 0.3], ["C", -1.1, 0, 0], ["C", 0.3, 0.4, 0], ["C", 1.5, -0.3, 0], ["O", 1.6, -1.6, 0], ["O", 2.6, 0.4, 0], ["H", 3.4, -0.1, 0],
   ["H", -2.8, 1.2, 0.5], ["H", -1.6, 1.6, -0.4], ["H", -2.9, -1.2, -0.1], ["H", -1.6, -1.6, 0.9], ["H", -1.3, 0.3, -1.0], ["H", 0.5, 1.4, 0.4], ["H", 0.4, 0.5, -1.0]],
  [[0, 2], [1, 2], [2, 3], [3, 4], [4, 5], [4, 6], [6, 7], [0, 8], [0, 9], [1, 10], [1, 11], [2, 12], [3, 13], [3, 14]]);
export const METHANETHIOL = () => moleculeFrom(
  [["C", -0.8, 0, 0], ["S", 0.9, 0, 0], ["H", 1.6, -0.9, 0], ["H", -1.4, 0.9, 0.3], ["H", -1.3, -0.6, 0.8], ["H", -1.3, -0.4, -0.9]],
  [[0, 1], [1, 2], [0, 3], [0, 4], [0, 5]]);
