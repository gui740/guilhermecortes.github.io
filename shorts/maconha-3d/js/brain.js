// Modelos do Short "seu cérebro na maconha": cérebro com rosto e regiões que acendem, chave/fechadura (receptor CB1),
// membrana, sinapse, enzima come-come, polaroides, carrinho, relógio, ratinho, comidas, capacete de obra, cones...
import * as THREE from "three";
import { M, rbox, canvasTex, shadows } from "./assets.js";

const SPH = new THREE.SphereGeometry(1, 48, 32);
const mk = (geo, mat, parent, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };

// ---------- giros: dobras "de minhoca" feitas com somas de senos (ridged) ----------
const DIRS = [...Array(9)].map((_, i) => { const a = i * 2.399, z = 1 - (i + 0.5) / 4.5; const r = Math.sqrt(Math.max(0, 1 - z * z)); return new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, z).normalize(); });
function gyri(p) {
  let f = 0, f2 = 0;
  DIRS.forEach((d, i) => { const w = Math.sin(p.dot(DIRS[(i + 3) % 9]) * 4.1) * 1.6; f += Math.sin(p.dot(d) * (13 + (i % 3) * 2.3) + i * 1.3 + w); f2 += Math.sin(p.dot(DIRS[(i + 5) % 9]) * 23 + i * 2.1 + w * 1.5); });
  f = f / 3.0 + f2 * 0.08;
  return Math.min(1, Math.abs(f));       // 0 no sulco (fino), ~1 no giro
}
function hemisphere(side) {
  const g = new THREE.SphereGeometry(1, 160, 120), pos = g.attributes.position, v = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i); n.copy(v);
    // forma do hemisfério: achata a face medial, lobo temporal mais baixo na frente
    const x = v.x * side;
    let sx = 0.62, sy = 0.82, sz = 1.18;
    const medial = Math.max(0, -x);            // lado de dentro
    const px = v.x * sx * (1 - 0.55 * medial ** 3), py = v.y * sy * (1 - 0.15 * Math.max(0, -v.y) * Math.max(0, v.z)) , pz = v.z * sz;
    v.set(px, py, pz);
    const k = gyri(new THREE.Vector3(px * 1.0 + side * 0.3, py, pz)) ** 0.35;
    const flat = 1 - 0.85 * Math.max(0, -x) ** 6;  // sem dobras na face colada ao outro hemisfério
    v.addScaledVector(n, (k - 0.7) * 0.09 * flat);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}
function cerebellumGeo() {
  const g = new THREE.SphereGeometry(1, 96, 64), pos = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); const r = 1 + 0.045 * Math.sin(v.y * 34 + Math.sin(v.x * 3) * 1.2); v.multiplyScalar(r); v.x *= 1 + 0.12 * Math.cos(v.x * 3.0); pos.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}
const HEMI = [hemisphere(-1), hemisphere(1)], CEREB = cerebellumGeo();

// material com até 3 "regiões acesas" (posições em coordenadas de mundo)
function brainMat(color) {
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.25, sheen: 0.8, sheenColor: new THREE.Color(0xffc0d8), sheenRoughness: 0.4 });
  const U = { hlP: { value: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] }, hlC: { value: [new THREE.Color(0), new THREE.Color(0), new THREE.Color(0)] }, hlR: { value: [1, 1, 1] } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWp;").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vWp; uniform vec3 hlP[3]; uniform vec3 hlC[3]; uniform float hlR[3];")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\nfor (int i = 0; i < 3; i++) { float k = smoothstep(hlR[i], hlR[i] * 0.25, distance(vWp, hlP[i])); totalEmissiveRadiance += hlC[i] * k; diffuseColor.rgb = mix(diffuseColor.rgb, hlC[i] / max(0.001, max(hlC[i].r, max(hlC[i].g, hlC[i].b))), k * 0.6 * step(0.001, hlC[i].r + hlC[i].g + hlC[i].b)); }");
  };
  m.userData.U = U;
  return m;
}

// regiões (coordenadas locais do cérebro; frente = +z, topo = +y)
export const REG = {
  front: [0, 0.45, 1.05], reward: [0, -0.15, 0.55], hippo: [0.62, -0.38, -0.05], amyg: [0.6, -0.42, 0.42], hypo: [0, -0.55, 0.3],
  cereb: [0, -0.75, -0.95], olf: [0, -0.62, 1.05], top: [0, 0.8, 0],
};

export function brain(o = {}) {
  const g = new THREE.Group(), mat = brainMat(o.color ?? 0xff9ab8), cmat = brainMat(o.cColor ?? 0xf27aa0);
  const L = mk(HEMI[0], mat, g, -0.33, 0, 0), R = mk(HEMI[1], mat, g, 0.33, 0, 0);
  const cb = mk(CEREB, cmat, g, 0, -0.6, -0.92, 0.62, 0.34, 0.42);
  const stem = mk(new THREE.CylinderGeometry(0.17, 0.12, 0.9, 24), M.gloss(0xe86a92, 0.4), g, 0, -0.9, -0.45); stem.rotation.x = 0.35;
  // rosto
  const face = new THREE.Group(); face.position.set(0, -0.08, 1.12); g.add(face);
  const white = M.gloss(0xffffff, 0.1), pupM = M.gloss(0x161210, 0.05), lidM = M.gloss(o.color ?? 0xff9ab8, 0.4);
  const eyes = [-1, 1].map((s) => {
    const e = new THREE.Group(); e.position.set(s * 0.3, 0.08, 0.06); e.rotation.y = s * 0.18; face.add(e);
    const ball = mk(SPH, white, e, 0, 0, 0, 0.24, 0.28, 0.18);
    const ir = new THREE.Group(); e.add(ir);
    const irisM = M.gloss(o.iris ?? 0x3a8a3a, 0.1);
    mk(SPH, irisM, ir, 0, 0, 0.12, 0.13, 0.15, 0.08); mk(SPH, pupM, ir, 0, 0, 0.17, 0.075, 0.085, 0.05); mk(SPH, white, ir, 0.04, 0.05, 0.21, 0.03, 0.03, 0.02);
    const lid = mk(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), lidM, e, 0, 0, 0, 0.255, 0.295, 0.195);
    const lidB = mk(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), lidM, e, 0, 0, 0, 0.255, 0.295, 0.195);
    const brow = mk(new THREE.CapsuleGeometry(0.035, 0.22, 6, 12), M.gloss(0x8a2a4a, 0.4), e, 0, 0.36, 0.1); brow.rotation.z = Math.PI / 2;
    // veias vermelhas (olho vermelho)
    const vein = new THREE.Mesh(new THREE.SphereGeometry(1.01, 32, 24), new THREE.MeshStandardMaterial({ transparent: true, opacity: 0, map: canvasTex(256, 128, (c, w, h) => { c.strokeStyle = "#e01828"; c.lineWidth = 2.5; for (let i = 0; i < 26; i++) { let x = Math.random() * w, y = Math.random() < 0.5 ? 6 : h - 6; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (Math.random() - 0.5) * 22; y += (y < h / 2 ? 1 : -1) * 9; c.lineTo(x, y); } c.stroke(); } c.fillStyle = "rgba(255,80,90,0.25)"; c.fillRect(0, 0, w, h); }), depthWrite: false }));
    vein.scale.set(0.24, 0.28, 0.18); e.add(vein);
    return { e, ir, lid, lidB, brow, ball, vein, s };
  });
  const mouth = new THREE.Group(); mouth.position.set(0, -0.32, 0.05); face.add(mouth);
  const mIn = mk(SPH, M.gloss(0x4a0a1e, 0.4), mouth, 0, 0, 0, 0.2, 0.1, 0.07);
  const tongue = mk(SPH, M.wet(0xff6a7e), mouth, 0, -0.04, 0.03, 0.12, 0.05, 0.06);
  const smileG = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.03, 10, 30, Math.PI), M.gloss(0x4a0a1e, 0.4)); smileG.rotation.z = Math.PI; mouth.add(smileG);
  const cheeks = [-1, 1].map((s) => { const c = mk(SPH, new THREE.MeshStandardMaterial({ color: 0xff5a8a, transparent: true, opacity: 0.5, roughness: 0.6 }), face, s * 0.52, -0.2, -0.02, 0.12, 0.08, 0.05); return c; });
  const U = [mat.userData.U, cmat.userData.U];
  function set(p = {}) {
    face.visible = p.face !== false;
    const bl = p.blink ?? 0;
    eyes.forEach((E) => {
      const wink = p.wink && E.s > 0 ? 1 : 0, b = Math.max(bl, wink);
      E.lid.rotation.x = -1.4 + b * 1.4 + (p.wide ? -0.25 : 0) + (p.sleepy ? 0.75 : 0);
      E.lidB.rotation.x = Math.PI + 1.25 - (p.sleepy ? 0.2 : 0) - b * 0.5;
      E.ir.position.x = (p.lookX ?? 0) * 0.07; E.ir.position.y = (p.lookY ?? 0) * 0.06; { const s = p.wide ? 0.72 : p.happy ? 1.08 : 1; E.ir.scale.set(s, s, 1); }
      E.brow.position.y = 0.36 + (p.wide ? 0.06 : 0) - (p.angry ? 0.05 : 0); E.brow.rotation.z = Math.PI / 2 + E.s * ((p.sad ? -0.35 : 0) + (p.angry ? 0.35 : 0));
      E.vein.material.opacity = p.red ?? 0; E.ball.material.color.set(0xffffff).lerp(new THREE.Color(0xffb0b0), (p.red ?? 0) * 0.6);
    });
    const op = p.open ?? 0, sm = p.smile ?? 0.6;
    mIn.visible = tongue.visible = op > 0.05; mIn.scale.set(0.16 + 0.06 * op, 0.03 + 0.14 * op, 0.07); tongue.visible = op > 0.35;
    smileG.visible = op <= 0.05; smileG.scale.set(1, sm >= 0 ? 0.3 + sm : 0.3 - sm, 1); smileG.rotation.z = sm >= 0 ? Math.PI : 0; smileG.position.y = sm >= 0 ? 0.04 : -0.08;
    cheeks.forEach((c) => { c.visible = (p.blush ?? 0.6) > 0; });
    // regiões acesas: [{r: "hippo", c: 0x3cd2ff, k: 1, rad: 0.5}]
    g.updateMatrixWorld(true);
    const hl = p.hl ?? [];
    for (let i = 0; i < 3; i++) U.forEach((u) => {
      const h = hl[i];
      if (h && (h.k ?? 1) > 0) { const rp = typeof h.r === "string" ? REG[h.r] : h.r; u.hlP.value[i].set(...rp); g.localToWorld(u.hlP.value[i]); u.hlC.value[i].set(h.c).multiplyScalar(2.2 * (h.k ?? 1)); u.hlR.value[i] = (h.rad ?? 0.5) * g.scale.x; }
      else u.hlC.value[i].setRGB(0, 0, 0);
    });
    if (p.both && hl[0]) { /* espelha a 1ª região no outro hemisfério */ }
  }
  set({});
  return { group: shadows(g), set, face, eyes };
}

// ---------- rede de neurônios ao fundo (pontos + linhas aditivas) ----------
export function neuralNet(n = 90, R = 16, color = 0xff6ad8) {
  const g = new THREE.Group(), pts = [];
  let s = 7; const rnd = () => { s = (s * 16807) % 2147483647; return (s % 100000) / 100000; };
  for (let i = 0; i < n; i++) { const a = rnd() * Math.PI * 2, y = (rnd() - 0.5) * 2; const r = R * (0.75 + rnd() * 0.5); pts.push(new THREE.Vector3(Math.cos(a) * r * 1.2, y * R * 0.9, -Math.abs(Math.sin(a)) * r - 4)); }
  const lp = [];
  pts.forEach((p, i) => { pts.forEach((q, j) => { if (j > i && p.distanceTo(q) < R * 0.42) lp.push(p.x, p.y, p.z, q.x, q.y, q.z); }); });
  const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(lp, 3));
  const lm = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false });
  g.add(new THREE.LineSegments(lg, lm));
  const dm = M.glow(color, 4.5);
  const dots = pts.map((p) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), dm); m.position.copy(p); g.add(m); return m; });
  g.userData = { lm, dm, dots, set: (c) => { lm.color.set(c); dm.color.set(c); dm.emissive.set(c); } };
  return g;
}

// ---------- chave (molécula-chave) e fechadura (receptor CB1) ----------
export function key(color, o = {}) {
  const g = new THREE.Group(), mat = M.gloss(color, 0.2);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.2, 20, 48), mat); g.add(ring);
  const sh = new THREE.Shape(); const L = 2.2;
  sh.moveTo(0, -0.14); sh.lineTo(L, -0.14);
  const teeth = o.teeth ?? [0.35, 0.18, 0.42];
  sh.lineTo(L, -0.14 - teeth[2]); sh.lineTo(L - 0.25, -0.14 - teeth[2]); sh.lineTo(L - 0.25, -0.14 - teeth[1]); sh.lineTo(L - 0.5, -0.14 - teeth[1]); sh.lineTo(L - 0.5, -0.14 - teeth[0]); sh.lineTo(L - 0.75, -0.14 - teeth[0]); sh.lineTo(L - 0.75, -0.14);
  sh.lineTo(L - 0.75, -0.14); sh.lineTo(L - 0.75, 0.14); sh.lineTo(0, 0.14);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3 }); geo.translate(0.5, 0, -0.08);
  g.add(new THREE.Mesh(geo, mat));
  // carinha no anel
  const fw = M.gloss(0xffffff, 0.1), fp = M.gloss(0x111111, 0.1);
  [-1, 1].forEach((s) => { mk(SPH, fw, g, s * 0.15, 0.06, 0.2, 0.11, 0.13, 0.06); mk(SPH, fp, g, s * 0.15, 0.06, 0.25, 0.055, 0.065, 0.03); });
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.022, 8, 20, Math.PI), fp); smile.rotation.z = Math.PI; smile.position.set(0, -0.12, 0.22); g.add(smile);
  const inner = new THREE.Mesh(new THREE.CircleGeometry(0.4, 32), M.gloss(new THREE.Color(color).multiplyScalar(0.7), 0.3)); inner.position.z = 0.02; g.add(inner);
  // disfarce (óculos + nariz + bigode)
  const dis = new THREE.Group(); g.add(dis); dis.visible = false;
  const fr = M.gloss(0x111111, 0.2);
  [-1, 1].forEach((s) => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.03, 8, 24), fr); r.position.set(s * 0.15, 0.06, 0.27); dis.add(r); });
  mk(new THREE.BoxGeometry(0.08, 0.025, 0.025), fr, dis, 0, 0.08, 0.27);
  mk(SPH, M.skin(0xf2b08a), dis, 0, -0.05, 0.3, 0.07, 0.08, 0.08);
  [-1, 1].forEach((s) => { const m = mk(new THREE.CapsuleGeometry(0.04, 0.12, 6, 10), fr, dis, s * 0.09, -0.13, 0.29); m.rotation.z = Math.PI / 2 + s * 0.3; });
  const hat = new THREE.Group(); dis.add(hat); hat.position.set(0, 0.6, 0);
  mk(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 32), fr, hat, 0, 0, 0); mk(new THREE.CylinderGeometry(0.26, 0.28, 0.32, 32), fr, hat, 0, 0.17, 0);
  g.userData = { dis, mat };
  return shadows(g);
}
export function lock(color = 0x8a5aff) {
  const g = new THREE.Group();
  const body = rbox(2.2, 2.0, 1.0, 0.3, M.gloss(color, 0.25)); g.add(body);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.22, 32), M.matte(0x120a20)); hole.position.set(0, 0.15, 0.51); g.add(hole);
  const slot = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.6), M.matte(0x120a20)); slot.position.set(0, -0.2, 0.511); g.add(slot);
  const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.16, 16, 40, Math.PI), M.metal(0xd8dce8, 0.2)); shackle.position.y = 1.0; g.add(shackle);
  const lbl = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.5), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(300, 100, (c, w, h) => { c.font = "80px Anton"; c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("CB1", w / 2, h / 2 + 4); }) })); lbl.position.set(0, -0.68, 0.512); g.add(lbl);
  g.userData = { shackle, body };
  return shadows(g);
}
// membrana: bicamada de "bolinhas" (fosfolipídios)
export function membrane(w = 14, d = 6, color = 0xffb05a) {
  const n = Math.floor(w / 0.42) * Math.floor(d / 0.42) * 2, geo = new THREE.SphereGeometry(0.2, 14, 10);
  const im = new THREE.InstancedMesh(geo, M.gloss(color, 0.3), n), o = new THREE.Object3D(); let k = 0;
  for (let l = 0; l < 2; l++) for (let x = -w / 2; x < w / 2 - 0.01; x += 0.42) for (let z = -d / 2; z < d / 2 - 0.01; z += 0.42) { if (k >= n) break; o.position.set(x + (l ? 0.21 : 0), l ? -0.9 : 0, z); o.updateMatrix(); im.setMatrixAt(k++, o.matrix); }
  im.count = k; im.receiveShadow = true; im.castShadow = true;
  const g = new THREE.Group(); g.add(im);
  const tails = new THREE.Mesh(new THREE.BoxGeometry(w, 0.6, d), new THREE.MeshStandardMaterial({ color: 0xffe0a0, roughness: 0.8, transparent: true, opacity: 0.6 })); tails.position.y = -0.45; g.add(tails);
  return g;
}
// enzima come-come (FAAH desmonta a anandamida)
export function chomper(color = 0xff7a2a) {
  const g = new THREE.Group(), mat = M.gloss(color, 0.25);
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.8, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2), mat), bot = new THREE.Mesh(new THREE.SphereGeometry(0.8, 40, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat);
  const capM = M.gloss(0x5a0a10, 0.4), capT = new THREE.Mesh(new THREE.CircleGeometry(0.8, 40), capM), capB = capT.clone(); capT.rotation.x = Math.PI / 2; capB.rotation.x = -Math.PI / 2;
  const T = new THREE.Group(), B = new THREE.Group(); T.add(top, capT); B.add(bot, capB); g.add(T, B);
  [-1, 1].forEach((s) => { mk(SPH, M.gloss(0xffffff, 0.1), T, s * 0.28, 0.45, 0.5, 0.15, 0.17, 0.1); mk(SPH, M.gloss(0x111111, 0.1), T, s * 0.28, 0.45, 0.6, 0.07, 0.08, 0.04); });
  const teeth = M.gloss(0xffffff, 0.2); for (let i = -2; i <= 2; i++) { mk(new THREE.ConeGeometry(0.08, 0.18, 4), teeth, T, i * 0.18, -0.05, 0.65).rotation.x = Math.PI; mk(new THREE.ConeGeometry(0.08, 0.18, 4), teeth, B, i * 0.18, 0.05, 0.65); }
  g.userData.chomp = (k) => { T.rotation.x = -k * 0.6; B.rotation.x = k * 0.6; };
  return shadows(g);
}
// terminal de sinapse com vesículas
export function synapse() {
  const g = new THREE.Group(), m1 = M.gloss(0x9a6aff, 0.3), m2 = M.gloss(0x3ac8ff, 0.3);
  const pre = mk(new THREE.SphereGeometry(1, 48, 32), m1, g, 0, 2.2, 0, 2.2, 1.5, 1.6);
  const preStem = mk(new THREE.CylinderGeometry(0.7, 1.2, 3, 32), m1, g, 0, 4.2, 0);
  const post = mk(new THREE.SphereGeometry(1, 48, 32), m2, g, 0, -2.4, 0, 2.6, 1.5, 1.8);
  const ves = [], vm = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, roughness: 0.05, clearcoat: 1 });
  for (let i = 0; i < 7; i++) { const v = new THREE.Group(); const a = i / 7 * Math.PI * 2; v.position.set(Math.cos(a) * 1.1, 1.9 + Math.sin(a * 2) * 0.35, Math.sin(a) * 0.8 + 0.6); v.add(new THREE.Mesh(new THREE.SphereGeometry(0.38, 24, 16), vm)); for (let k = 0; k < 6; k++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), M.glow(0xffd63c, 3)); d.position.set((Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4); v.add(d); } g.add(v); ves.push(v); }
  const recs = []; for (let i = -3; i <= 3; i++) { const r = mk(new THREE.CylinderGeometry(0.12, 0.18, 0.4, 12), M.gloss(0xff50b4, 0.3), g, i * 0.5, -0.95 + Math.abs(i) * 0.06, 0.7); recs.push(r); }
  g.userData = { ves, pre, post, recs };
  return shadows(g);
}
export function dopa(n = 60) { const g = new THREE.Group(), m = M.glow(0xffd63c, 5); for (let i = 0; i < n; i++) g.add(new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), m)); return g; }

// ---------- polaroide (memória) ----------
const PHOTOS = ["#ff8a5a", "#5ad0ff", "#a8ff4a", "#ff50b4", "#ffd63c", "#9a6aff"];
export function polaroid(i = 0) {
  const g = new THREE.Group();
  g.add(rbox(1.3, 1.55, 0.05, 0.02, M.matte(0xfbfbf4, 0.6)));
  const tex = canvasTex(256, 256, (c, w, h) => { const bg = c.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, PHOTOS[i % 6]); bg.addColorStop(1, "#ffffff"); c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(0,0,0,0.6)"; c.beginPath(); c.arc(w * 0.5, h * 0.42, 34, 0, 7); c.fill(); c.fillRect(w * 0.32, h * 0.58, w * 0.36, h * 0.5); c.fillStyle = "#fff"; c.font = "60px Anton"; c.textAlign = "center"; c.fillText("?", w * 0.5, h * 0.48); });
  const ph = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4, transparent: true })); ph.position.set(0, 0.12, 0.031); g.add(ph);
  g.userData.ph = ph;
  return shadows(g);
}
// ---------- carrinho de brinquedo ----------
export function car(color = 0x3cd2ff) {
  const g = new THREE.Group(), body = M.gloss(color, 0.2);
  const b = rbox(3.2, 0.8, 1.7, 0.3, body); b.rotation.y = Math.PI / 2; b.position.y = 0.75; g.add(b);
  const cab = rbox(1.9, 0.75, 1.5, 0.3, body); cab.rotation.y = Math.PI / 2; cab.position.set(0, 1.4, -0.2); g.add(cab);
  const glassM = M.gloss(0x1a2a4a, 0.05);
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.5), glassM); ws.position.set(0, 1.45, 0.76); ws.rotation.x = -0.25; g.add(ws);
  const wheels = [];
  [[-0.85, 1.0], [0.85, 1.0], [-0.85, -1.0], [0.85, -1.0]].forEach(([x, z]) => { const w = new THREE.Group(); w.position.set(x, 0.42, z); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 28), M.matte(0x1a1a1a, 0.6)); t.rotation.z = Math.PI / 2; w.add(t); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.32, 20), M.metal(0xdddddd)); h.rotation.z = Math.PI / 2; w.add(h); g.add(w); wheels.push(w); });
  [-1, 1].forEach((s) => { mk(SPH, M.glow(0xfff6c0, 4), g, s * 0.55, 0.85, 1.62, 0.16, 0.14, 0.06); });
  g.userData.wheels = wheels;
  return shadows(g);
}
// ---------- relógio ----------
export function clock() {
  const g = new THREE.Group();
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.2, 20, 64), M.gloss(0xff4048, 0.25)); g.add(rim);
  const face = new THREE.Mesh(new THREE.CircleGeometry(1.6, 64), new THREE.MeshStandardMaterial({ roughness: 0.5, map: canvasTex(512, 512, (c, w, h) => { c.fillStyle = "#fffaf0"; c.fillRect(0, 0, w, h); c.fillStyle = "#222"; c.font = "64px Anton"; c.textAlign = "center"; c.textBaseline = "middle"; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; c.fillText(String(i), w / 2 + Math.sin(a) * 190, h / 2 - Math.cos(a) * 190); } for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, r1 = i % 5 ? 232 : 222; c.fillRect(0, 0, 0, 0); c.beginPath(); c.moveTo(w / 2 + Math.sin(a) * r1, h / 2 - Math.cos(a) * r1); c.lineTo(w / 2 + Math.sin(a) * 244, h / 2 - Math.cos(a) * 244); c.lineWidth = i % 5 ? 3 : 7; c.strokeStyle = "#333"; c.stroke(); } }) }));
  face.position.z = -0.02; g.add(face);
  const hm = M.gloss(0x161616, 0.3);
  const H = new THREE.Group(), Mi = new THREE.Group(); g.add(H, Mi);
  const hb = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.8, 0.06), hm); hb.position.y = 0.35; H.add(hb); H.position.z = 0.06;
  const mb = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.25, 0.06), M.gloss(0xff4048, 0.3)); mb.position.y = 0.55; Mi.add(mb); Mi.position.z = 0.12;
  mk(SPH, hm, g, 0, 0, 0.15, 0.12, 0.12, 0.06);
  [-1, 1].forEach((s) => { const b = mk(SPH, M.metal(0xd8d8e0), g, s * 0.9, 1.75, -0.1, 0.45, 0.35, 0.2); b.rotation.z = -s * 0.5; });
  g.userData = { H, Mi };
  return shadows(g);
}
// ---------- ratinho ----------
export function mouse() {
  const g = new THREE.Group(), fur = M.skin(0xb8b8c8), pink = M.gloss(0xff9ab8, 0.3);
  const body = mk(SPH, fur, g, 0, 0.75, 0, 0.8, 0.72, 1.05);
  const head_ = new THREE.Group(); head_.position.set(0, 1.25, 0.85); g.add(head_);
  mk(SPH, fur, head_, 0, 0, 0, 0.55, 0.5, 0.6);
  const snout = mk(SPH, fur, head_, 0, -0.08, 0.45, 0.3, 0.26, 0.36);
  const nose = mk(SPH, pink, head_, 0, -0.02, 0.8, 0.09, 0.08, 0.08);
  [-1, 1].forEach((s) => {
    const ear = new THREE.Group(); ear.position.set(s * 0.42, 0.45, -0.05); ear.rotation.z = -s * 0.3; head_.add(ear);
    mk(SPH, fur, ear, 0, 0, 0, 0.36, 0.36, 0.08); mk(SPH, pink, ear, 0, 0, 0.04, 0.26, 0.26, 0.06);
    mk(SPH, M.gloss(0x111111, 0.05), head_, s * 0.22, 0.12, 0.45, 0.09, 0.11, 0.07);
    mk(SPH, M.gloss(0xffffff, 0.05), head_, s * 0.22 + 0.03, 0.16, 0.51, 0.025, 0.03, 0.02);
    for (let k = -1; k <= 1; k++) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.7, 4), M.matte(0x333333)); w.position.set(s * 0.32, -0.05 + k * 0.05, 0.62); w.rotation.z = Math.PI / 2 + k * 0.15 * s; head_.add(w); }
  });
  const tail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.6, -1), new THREE.Vector3(0.3, 0.3, -1.8), new THREE.Vector3(-0.3, 0.5, -2.5), new THREE.Vector3(0.1, 1.1, -2.9)]), 40, 0.06, 8), pink); g.add(tail);
  [-1, 1].forEach((s) => { mk(SPH, pink, g, s * 0.4, 0.12, 0.6, 0.16, 0.08, 0.22); mk(SPH, pink, g, s * 0.45, 0.12, -0.6, 0.18, 0.08, 0.25); });
  g.userData = { head: head_, nose };
  return shadows(g);
}
export function burger() {
  const g = new THREE.Group(), bun = M.gloss(0xe0902a, 0.35);
  mk(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), bun, g, 0, 0.85, 0, 1, 0.6, 1);
  mk(new THREE.CylinderGeometry(1, 0.95, 0.3, 40), bun, g, 0, 0.15, 0);
  mk(new THREE.CylinderGeometry(1.05, 1.05, 0.28, 40), M.matte(0x5a2a14, 0.6), g, 0, 0.45, 0);
  mk(new THREE.CylinderGeometry(1.1, 1.1, 0.06, 6), M.gloss(0xffc81a, 0.3), g, 0, 0.62, 0).rotation.y = 0.3;
  mk(new THREE.TorusGeometry(0.95, 0.09, 8, 40), M.gloss(0x5ad040, 0.4), g, 0, 0.68, 0).rotation.x = Math.PI / 2;
  for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.3 + (i % 3) * 0.2; mk(SPH, M.gloss(0xfff4d0, 0.3), g, Math.cos(a) * r, 0.85 + 0.55 * Math.sqrt(1 - r * r) , Math.sin(a) * r, 0.05, 0.025, 0.08).rotation.y = a; }
  return shadows(g);
}
export function donut() {
  const g = new THREE.Group();
  mk(new THREE.TorusGeometry(0.6, 0.3, 24, 48), M.gloss(0xe8a050, 0.4), g).rotation.x = Math.PI / 2;
  const ic = mk(new THREE.TorusGeometry(0.6, 0.31, 24, 48, Math.PI * 2), M.gloss(0xff70b8, 0.15), g, 0, 0.05, 0, 1, 1, 0.75); ic.rotation.x = Math.PI / 2;
  for (let i = 0; i < 24; i++) { const a = i * 0.9, r = 0.6 + Math.sin(i * 3) * 0.15; const s = mk(new THREE.CapsuleGeometry(0.025, 0.08, 4, 6), M.gloss([0xffffff, 0x3cd2ff, 0xffd63c, 0x46e682][i % 4], 0.3), g, Math.cos(a) * r, 0.28, Math.sin(a) * r); s.rotation.set(Math.PI / 2, 0, a * 2); }
  return shadows(g);
}
export function pizza() {
  const g = new THREE.Group();
  const geo = new THREE.CylinderGeometry(1.6, 1.6, 0.12, 40, 1, false, -0.4, 0.8);
  const tex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#ffc23a"; c.fillRect(0, 0, w, h); c.fillStyle = "#d8301a"; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 16, 0, 7); c.fill(); } });
  mk(geo, new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.5, clearcoat: 0.4 }), g);
  const crust = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.12, 10, 30, 0.8), M.gloss(0xd88a2a, 0.5)); crust.rotation.set(Math.PI / 2, 0, Math.PI / 2 - 0.4); g.add(crust);
  return shadows(g);
}
export function smellRings(n = 4, color = 0xffe08a) { const g = new THREE.Group(); for (let i = 0; i < n; i++) g.add(new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 8, 40), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 2, transparent: true, depthWrite: false }))); return g; }
// placa que vira (CHEIO -> COME!)
export function sign(a = "CHEIO", b = "COME!", ca = "#46e682", cb = "#ff4048") {
  const g = new THREE.Group(), card = new THREE.Group(); g.add(card);
  card.add(rbox(2.8, 1.4, 0.18, 0.1, M.gloss(0xffffff, 0.3)));
  const mk2 = (s, col, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.2), new THREE.MeshStandardMaterial({ roughness: 0.4, map: canvasTex(520, 240, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.font = "170px Anton"; c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(s, w / 2, h / 2 + 10); }) })); m.position.z = z; m.rotation.y = ry; card.add(m); };
  mk2(a, ca, 0.14, 0); mk2(b, cb, -0.14, Math.PI);
  mk(new THREE.CylinderGeometry(0.06, 0.06, 1.6, 12), M.metal(0xcccccc), g, 0, -1.4, 0);
  g.userData.card = card;
  return shadows(g);
}
// ---------- capacete de obra e cone ----------
export function hardHat() {
  const g = new THREE.Group(), y = M.gloss(0xffc81a, 0.25);
  mk(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), y, g, 0, 0, 0, 1, 0.8, 1.1);
  mk(new THREE.CylinderGeometry(1.25, 1.3, 0.08, 40), y, g, 0, 0.02, 0.15, 1, 1, 1.05);
  mk(new THREE.BoxGeometry(0.25, 0.12, 2.0), y, g, 0, 0.78, 0);
  return shadows(g);
}
export function cone() {
  const g = new THREE.Group();
  const tex = canvasTex(64, 256, (c, w, h) => { c.fillStyle = "#ff6a1a"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.fillRect(0, h * 0.25, w, h * 0.15); c.fillRect(0, h * 0.55, w, h * 0.15); });
  mk(new THREE.ConeGeometry(0.4, 1.3, 32, 1, true), new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.4, clearcoat: 0.6, side: THREE.DoubleSide }), g, 0, 0.75, 0);
  mk(new THREE.BoxGeometry(1.0, 0.1, 1.0), M.gloss(0xff6a1a, 0.4), g, 0, 0.05, 0);
  return shadows(g);
}
// bolha de pensamento / balão
export function ball(color = 0xff4048) {
  const tex = canvasTex(256, 128, (c, w, h) => { const cs = ["#ff4048", "#ffd63c", "#3cd2ff", "#ffffff"]; for (let i = 0; i < 8; i++) { c.fillStyle = cs[i % 4]; c.fillRect(i * 32, 0, 32, h); } });
  return shadows(new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.25, clearcoat: 1 })));
}
// fumaça (bolinhas cinza translúcidas)
export function smoke(n = 30) {
  const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: 0xd8d4e8, transparent: true, opacity: 0.35, roughness: 1, depthWrite: false });
  for (let i = 0; i < n; i++) g.add(new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), mat));
  g.userData.mat = mat;
  return g;
}
