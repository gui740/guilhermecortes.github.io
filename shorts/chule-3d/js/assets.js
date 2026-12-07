// Modelos 3D procedurais do Short "bafo matinal" (three.js)
import * as THREE from "three";

export const M = {
  gloss: (c, r = 0.25, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: 1, clearcoatRoughness: 0.08, ...o }),
  matte: (c, r = 0.7) => new THREE.MeshStandardMaterial({ color: c, roughness: r }),
  metal: (c, r = 0.25) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 1 }),
  glow: (c, i = 2, o = {}) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, ...o }),
  skin: (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.48, sheen: 0.6, sheenColor: new THREE.Color(0xff9a8a), sheenRoughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.4 }),
  wet: (c, r = 0.35) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.5, sheenColor: new THREE.Color(0xffc0c8) }),
};
export function shadows(o, cast = true) { o.traverse((m) => { if (m.isMesh) { m.castShadow = cast; m.receiveShadow = true; } }); return o; }
export function canvasTex(w, h, draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function rbox(w, h, d, r, mat) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, d - 2 * r), bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 5, curveSegments: 8 });
  g.translate(0, 0, -Math.max(0.001, d - 2 * r) / 2); g.computeVertexNormals();
  return new THREE.Mesh(g, mat);
}
const SPH = new THREE.SphereGeometry(1, 48, 32);
const mk = (geo, mat, parent, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };

// ---------- cabeça humana cartoon ----------
export function head(o = {}) {
  const skinC = o.skin ?? 0xf0bb94, hairC = o.hair ?? 0x3a2416;
  const g = new THREE.Group(), skin = M.skin(skinC);
  g.userData.skin = skin;
  mk(SPH, skin, g, 0, 0, 0, 1.55, 1.7, 1.5);
  [-1, 1].forEach((s) => mk(SPH, skin, g, s * 1.5, 0.05, 0, 0.3, 0.42, 0.22));
  const nose = mk(SPH, skin, g, 0, 0.0, 1.5, 0.3, 0.26, 0.3);
  mk(SPH, M.gloss(0xff8a8a, 0.6, { clearcoat: 0, transparent: true, opacity: 0.35 }), g, -0.85, -0.25, 1.18, 0.3, 0.2, 0.1);
  mk(SPH, M.gloss(0xff8a8a, 0.6, { clearcoat: 0, transparent: true, opacity: 0.35 }), g, 0.85, -0.25, 1.18, 0.3, 0.2, 0.1);
  // cabelo
  const hairM = M.gloss(hairC, 0.5, { clearcoat: 0.4, sheen: 1, sheenColor: new THREE.Color(0x8a6a50) });
  const hair = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.42), hairM);
  hair.scale.set(1.62, 1.78, 1.58); hair.rotation.x = -0.35; hair.position.y = 0.05; g.add(hair); hair.castShadow = true;
  for (let i = 0; i < 5; i++) { const tuft = mk(SPH, hairM, g, -0.6 + i * 0.3, 1.45 - Math.abs(i - 2) * 0.08, 0.75 - Math.abs(i - 2) * 0.05, 0.35, 0.22, 0.3); tuft.rotation.z = (i - 2) * 0.3; }
  // olhos
  const white = M.gloss(0xffffff, 0.1), pup = M.gloss(0x161210, 0.05), iris = M.gloss(o.iris ?? 0x5a3a1a, 0.1);
  const eyes = [-1, 1].map((s) => {
    const e = new THREE.Group(); e.position.set(s * 0.52, 0.42, 1.18); g.add(e);
    mk(SPH, white, e, 0, 0, 0, 0.3, 0.34, 0.26);
    const ir = new THREE.Group(); e.add(ir);
    mk(SPH, iris, ir, 0, 0, 0.17, 0.16, 0.18, 0.12); mk(SPH, pup, ir, 0, 0, 0.24, 0.09, 0.1, 0.07); mk(SPH, white, ir, 0.05, 0.06, 0.29, 0.035, 0.035, 0.02);
    const lidT = mk(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), skin, e, 0, 0, 0, 0.32, 0.36, 0.28);
    const lidB = mk(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), skin, e, 0, 0, 0, 0.315, 0.355, 0.275);
    const brow = mk(new THREE.CapsuleGeometry(0.06, 0.32, 6, 12), hairM, g, s * 0.52, 0.9, 1.3); brow.rotation.z = Math.PI / 2;
    return { e, ir, lidT, lidB, brow, s };
  });
  // boca
  const mouth = new THREE.Group(); mouth.position.set(0, -0.62, 1.3); g.add(mouth);
  const inner = mk(SPH, M.gloss(0x4a0a14, 0.4), mouth, 0, 0, -0.05, 0.42, 0.3, 0.22);
  const tongue = mk(SPH, M.wet(0xe0606e), mouth, 0, -0.14, 0.02, 0.28, 0.12, 0.16);
  const teeth = rbox(0.56, 0.12, 0.12, 0.04, M.gloss(0xfffdf6, 0.15)); teeth.position.set(0, 0.12, 0.08); mouth.add(teeth);
  const lipM = M.skin(0xd27a70);
  const lip = mk(new THREE.TorusGeometry(0.42, 0.065, 16, 48), lipM, mouth, 0, 0, 0.08, 1, 1, 0.7);
  function set(p = {}) {
    const op = p.open ?? 0.1, sm = p.smile ?? 0;
    inner.scale.set(0.42 + 0.06 * op, 0.03 + 0.3 * op, 0.22); lip.scale.set(1 + 0.1 * op - 0.1 * sm, 0.12 + 0.88 * op, 0.7);
    tongue.visible = teeth.visible = op > 0.25; tongue.position.y = -0.3 * op + 0.06; teeth.position.y = 0.33 * op - 0.02;
    mouth.rotation.z = sm * 0.0;
    const bl = p.blink ?? 0, cl = Math.max(bl, p.closed ?? 0);
    eyes.forEach((E) => {
      E.lidT.rotation.x = -1.35 + cl * 1.3 + (p.wide ? -0.3 : 0) - (p.sleepy ? -0.55 : 0);
      E.lidB.rotation.x = 1.35 - cl * 0.25;
      E.ir.position.x = (p.lookX ?? 0) * 0.08; E.ir.position.y = (p.lookY ?? 0) * 0.07;
      const ps = p.wide ? 0.75 : 1; E.ir.scale.setScalar(ps);
      E.brow.position.y = 0.9 + (p.wide ? 0.12 : 0) - (p.angry ? 0.08 : 0); E.brow.rotation.z = Math.PI / 2 + E.s * ((p.angry ? -0.35 : 0) + (p.sad ? 0.3 : 0));
    });
    skin.color.set(skinC).lerp(new THREE.Color(0x9ad070), p.green ?? 0);
    nose.scale.set(0.3 * (p.nose ?? 1), 0.26 * (p.nose ?? 1), 0.3 * (p.nose ?? 1));
  }
  set({});
  return { group: shadows(g), set, mouth, nose };
}

export function bed() {
  const g = new THREE.Group();
  const sheet = canvasTex(512, 512, (c, w, h) => { c.fillStyle = "#3a5aa8"; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(255,255,255,0.12)"; for (let i = 0; i < 16; i++) c.fillRect(i * 32, 0, 12, h); for (let i = 0; i < 16; i++) c.fillRect(0, i * 32, w, 12); });
  sheet.wrapS = sheet.wrapT = THREE.RepeatWrapping; sheet.repeat.set(3, 3);
  const mat = rbox(9, 1.2, 12, 0.4, M.matte(0xf4f0ea, 0.9)); mat.position.y = 0.6; g.add(mat);
  const pillow = rbox(5.2, 0.9, 2.6, 0.42, new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.8, sheen: 1, sheenColor: new THREE.Color(0xdde6ff) })); pillow.position.set(0, 1.6, -4.2); g.add(pillow);
  const blanket = rbox(9.3, 0.7, 7.5, 0.33, new THREE.MeshPhysicalMaterial({ map: sheet, roughness: 0.85, sheen: 1, sheenColor: new THREE.Color(0x9ab0ff) })); blanket.position.set(0, 1.45, 2.1); blanket.rotation.x = 0.02; g.add(blanket);
  const head = rbox(9.6, 4.5, 0.6, 0.25, M.gloss(0x7a4a2a, 0.45)); head.position.set(0, 2.2, -5.9); g.add(head);
  return shadows(g);
}

// ---------- bactéria fofa ----------
export function bacterium(color, shape = "rod", seed = 1) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const mat = new THREE.MeshPhysicalMaterial({ color, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.1, sheen: 1, sheenColor: new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.5), iridescence: 0.35, iridescenceIOR: 1.4 });
  let len = 0.5;
  if (shape === "rod") { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.5, 1.0, 12, 32), mat); m.rotation.z = Math.PI / 2; body.add(m); len = 1.0; }
  else if (shape === "spiral") { const pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push(new THREE.Vector3(-1.2 + u * 2.4, Math.sin(u * Math.PI * 3) * 0.25, Math.cos(u * Math.PI * 3) * 0.25)); } body.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.33, 24), mat)); len = 1.1; }
  else { body.add(new THREE.Mesh(new THREE.SphereGeometry(0.62, 48, 32), mat)); len = 0.3; }
  // pelinhos (cílios)
  const ciliaM = M.gloss(new THREE.Color(color).multiplyScalar(0.7), 0.4);
  const cil = new THREE.CylinderGeometry(0.018, 0.01, 0.22, 5);
  let r = seed * 13.7; const rnd = () => { r = (r * 16807) % 2147483647; return (r % 10000) / 10000; };
  const cilia = [];
  for (let i = 0; i < 26; i++) {
    const a = rnd() * Math.PI * 2, x = (rnd() - 0.5) * (len + 0.6);
    const c = new THREE.Mesh(cil, ciliaM); const rr = shape === "ball" ? 0.62 : 0.5;
    const nx = shape === "ball" ? Math.cos(a) * 0.6 : 0;
    c.position.set(shape === "ball" ? nx * rr : x, Math.sin(a) * rr, Math.cos(a) * rr * (shape === "ball" ? 0.8 : 1));
    c.lookAt(c.position.clone().multiplyScalar(2)); c.rotateX(Math.PI / 2); body.add(c); cilia.push(c);
  }
  // rosto
  const face = new THREE.Group(); face.position.set(0, 0.08, shape === "spiral" ? 0.36 : shape === "ball" ? 0.55 : 0.46); body.add(face);
  const white = M.gloss(0xffffff, 0.1), pupM = M.gloss(0x111111, 0.05);
  const eyes = [-1, 1].map((s) => {
    const e = new THREE.Group(); e.position.set(s * 0.17, 0.1, 0); face.add(e);
    mk(SPH, white, e, 0, 0, 0, 0.15, 0.18, 0.1);
    const p = mk(SPH, pupM, e, 0, -0.01, 0.07, 0.08, 0.1, 0.05); mk(SPH, white, e, 0.025, 0.04, 0.11, 0.025, 0.025, 0.015);
    const lid = mk(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat, e, 0, 0, 0, 0.16, 0.19, 0.11); lid.rotation.x = -1.5;
    return { e, p, lid };
  });
  const mouthIn = mk(SPH, M.gloss(0x3a0a10, 0.3), face, 0, -0.17, 0.0, 0.12, 0.05, 0.05);
  const tongue = mk(SPH, M.wet(0xff6a7a), face, 0, -0.2, 0.02, 0.06, 0.025, 0.04);
  const tooth = mk(new THREE.BoxGeometry(0.05, 0.04, 0.02), white, face, 0.04, -0.13, 0.04);
  function update(t, p = {}) {
    const ph = t * (p.speed ?? 2) + seed;
    body.scale.set(1 + 0.05 * Math.sin(ph * 3), 1 - 0.05 * Math.sin(ph * 3), 1);
    const ch = p.chomp ?? 0, op = Math.max(p.open ?? 0.4, ch);
    mouthIn.scale.set(0.12 + 0.03 * op, 0.03 + 0.11 * op, 0.05); tongue.position.y = -0.17 - 0.06 * op; tooth.position.y = -0.13 + 0.0 * op; tooth.visible = op > 0.3;
    const bl = p.blink ?? ((ph * 0.6) % 3.3 < 0.12 ? 1 : 0);
    eyes.forEach((E) => { E.lid.rotation.x = -1.5 + bl * 1.45 + (p.happy ? 0.0 : 0) + (p.evil ? 0.55 : 0); E.p.position.x = (p.look ?? 0) * 0.04; E.e.scale.setScalar(p.happy ? 1.1 : 1); });
    cilia.forEach((c, i) => { c.rotation.y = 0.4 * Math.sin(ph * 6 + i); });
  }
  update(0, {});
  return { group: shadows(g), body, update, mat };
}

// ---------- interior da boca ----------
export const tongueY = (x, z) => -0.5 + 1.2 * Math.sqrt(Math.max(0, 1 - (x / 3.6) ** 2 - ((z + 2.6) / 5) ** 2));
export function mouthSet() {
  const g = new THREE.Group();
  const tongueM = M.wet(0xe46a7a, 0.42), gumM = M.wet(0xd64a62, 0.3), toothM = new THREE.MeshPhysicalMaterial({ color: 0xfdfbf2, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.03, sheen: 0.3 });
  // língua
  const tg = new THREE.SphereGeometry(1, 96, 64);
  const tp = tg.attributes.position;
  for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), y = tp.getY(i), z = tp.getZ(i); const groove = y > 0 ? -0.12 * Math.exp(-(x * x) / 0.02) : 0; tp.setY(i, y + groove * (z < 0.8 ? 1 : 0)); }
  tg.computeVertexNormals();
  const tongue = new THREE.Mesh(tg, tongueM); tongue.scale.set(3.6, 1.2, 5); tongue.position.set(0, -0.5, -2.6); g.add(tongue);
  // papilas (pelinhos do carpete)
  const N = 5200, pap = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.032, 0.09, 4, 8), M.wet(0xf08a98, 0.5), N);
  const dm = new THREE.Object3D(); let k = 0;
  for (let i = 0; i < N * 3 && k < N; i++) {
    const x = (Math.random() * 2 - 1), z = (Math.random() * 2 - 1);
    if (x * x + z * z > 0.92) continue;
    const yy = Math.sqrt(1 - x * x - z * z);
    const groove = -0.12 * Math.exp(-(x * x) / 0.02);
    dm.position.set(x * 3.6, -0.5 + (yy + groove) * 1.2, -2.6 + z * 5);
    const n = new THREE.Vector3(x / 3.6, yy / 1.2, z / 5).normalize();
    dm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
    dm.scale.setScalar(0.7 + Math.random() * 0.8);
    dm.updateMatrix(); pap.setMatrixAt(k++, dm.matrix);
  }
  pap.count = k; pap.castShadow = false; pap.receiveShadow = true; g.add(pap);
  // gengivas e dentes (arcos inferior e superior)
  const arch = (y, up) => {
    const pts = []; for (let i = 0; i <= 40; i++) { const a = Math.PI * (0.02 + 0.96 * i / 40); pts.push(new THREE.Vector3(Math.cos(a) * 4.3, y, 1.0 + Math.sin(a) * 4.8 - 4.2)); }
    const gum = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.75, 24), gumM); g.add(gum);
    for (let i = 0; i < 14; i++) {
      const a = Math.PI * (0.06 + 0.88 * i / 13), molar = Math.abs(i - 6.5) > 3.5;
      const w = molar ? 0.95 : 0.62;
      const t = rbox(w, 1.15, molar ? 0.95 : 0.5, 0.18, toothM);
      t.position.set(Math.cos(a) * 4.3, y + (up ? -0.75 : 0.75), 1.0 + Math.sin(a) * 4.8 - 4.2);
      t.rotation.y = -a + Math.PI / 2; g.add(t);
    }
  };
  arch(0.0, false); arch(5.6, true);
  // céu da boca e garganta
  const pal = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2), M.wet(0xc23a52, 0.4)); pal.material.side = THREE.BackSide; pal.scale.set(5.2, 3.2, 7); pal.position.set(0, 5.4, -1.8); pal.material.emissive.set(0x8a1a34); pal.material.emissiveIntensity = 0.9; g.add(pal);
  const throat = new THREE.Mesh(new THREE.CircleGeometry(0.8, 48), new THREE.MeshBasicMaterial({ color: 0x4a0818 })); throat.position.set(0, 2.2, -8.3); g.add(throat);
  const uvula = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.1, 8, 24), M.wet(0xd84a62, 0.3)); uvula.position.set(0, 4.6, -7.4); g.add(uvula);
  const walls = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.2, 9, 48, 1, true, Math.PI * 0.5, Math.PI), M.wet(0xa82a44, 0.45)); walls.material.side = THREE.DoubleSide; walls.rotation.y = 0; walls.position.set(0, 2.5, -3.4); walls.material.emissive.set(0x6a1428); walls.material.emissiveIntensity = 0.7; g.add(walls);
  g.userData = { tongue, pap, uvula };
  shadows(g); pal.castShadow = false; walls.castShadow = false; pal.receiveShadow = false;
  return g;
}

// onda de saliva
export function salivaWave() {
  const geo = new THREE.PlaneGeometry(9, 16, 90, 140); geo.rotateX(-Math.PI / 2);
  const base = geo.attributes.position.array.slice();
  const mat = new THREE.MeshPhysicalMaterial({ color: 0x3aa8ff, roughness: 0.04, clearcoat: 1, transparent: true, opacity: 0.62, emissive: 0x0a3a6a, emissiveIntensity: 0.3, side: THREE.DoubleSide });
  const m = new THREE.Mesh(geo, mat);
  m.userData.update = (t, front) => {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = base[i * 3], z = base[i * 3 + 2];
      const d = z - front; const crest = Math.exp(-d * d * 0.5) * 1.1 * (d < 0.5 ? 1 : 0.4);
      const h = (z < front ? 0.6 : -3) + crest + 0.12 * Math.sin(x * 2 + t * 4) + 0.1 * Math.sin(z * 1.7 - t * 5);
      p.setY(i, h);
    }
    p.needsUpdate = true; geo.computeVertexNormals();
  };
  return m;
}

// fábrica de saliva
export function factory() {
  const g = new THREE.Group();
  const wall = M.gloss(0xff8fb0, 0.4);
  const b = rbox(4, 3, 3, 0.25, wall); b.position.y = 1.5; g.add(b);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 2.9, 1.4, 4, 1), M.gloss(0xd23a6a, 0.4)); roof.rotation.y = Math.PI / 4; roof.position.y = 3.7; roof.scale.z = 0.8; g.add(roof);
  const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 2, 24), M.gloss(0xb02a52, 0.4)); ch.position.set(1.2, 4, -0.4); g.add(ch);
  const winM = M.glow(0xffd070, 2.2); const wins = [];
  [[-1.1, 2.1], [0, 2.1], [1.1, 2.1]].forEach(([x, y]) => { const w = rbox(0.7, 0.7, 0.1, 0.08, winM); w.position.set(x, y, 1.52); g.add(w); wins.push(w); });
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.7), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(512, 112, (c, w, h) => { c.font = "92px Anton"; c.textAlign = "center"; c.fillStyle = "#fff"; c.strokeStyle = "#7a1a3a"; c.lineWidth = 10; c.strokeText("SALIVA", w / 2, 96); c.fillText("SALIVA", w / 2, 96); }) }));
  lab.position.set(0, 1.0, 1.52); g.add(lab);
  const pipe = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.15, 16, 32, Math.PI / 2), M.metal(0xd0d6e0, 0.2)); pipe.position.set(2.0, 1.0, 1.0); pipe.rotation.y = Math.PI / 2; g.add(pipe);
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.6, 16), M.metal(0xd0d6e0, 0.2)); spout.position.set(2.0, 0.6, 1.5); g.add(spout);
  const valve = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.06, 8, 24), M.gloss(0xff4048)); valve.position.set(2.0, 1.55, 1.0); valve.rotation.x = Math.PI / 2; g.add(valve);
  g.userData = { winM, valve, spoutPos: new THREE.Vector3(2.0, 0.3, 1.5) };
  return shadows(g);
}

export function moon() {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), M.glow(0xfff4c8, 4)));
  const cut = new THREE.Mesh(new THREE.SphereGeometry(0.95, 48, 32), new THREE.MeshBasicMaterial({ color: 0x0a0a2a })); cut.position.set(0.45, 0.25, 0.4); g.add(cut);
  return g;
}

export function discoBall() {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 4), new THREE.MeshStandardMaterial({ color: 0xe8ecf4, metalness: 1, roughness: 0.05, flatShading: true }));
  g.add(b);
  const s = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 6, 6), M.metal(0x888888)); s.position.y = 4; g.add(s);
  return g;
}

export function crumb(seed) {
  const geo = new THREE.IcosahedronGeometry(0.4, 1); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const f = 0.75 + 0.5 * Math.abs(Math.sin(i * 12.9898 + seed * 78.233)); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * 0.8, p.getZ(i) * f); }
  geo.computeVertexNormals();
  return shadows(new THREE.Mesh(geo, M.gloss(0xd8a860, 0.6, { clearcoat: 0.2 })));
}
export function deadCell() {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 20), new THREE.MeshPhysicalMaterial({ color: 0xf6e4dc, roughness: 0.3, transparent: true, opacity: 0.7, clearcoat: 1 })); m.scale.set(1.3, 0.35, 1.1); g.add(m);
  const n = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), M.gloss(0x9a6a8a, 0.4)); n.position.y = 0.05; g.add(n);
  return shadows(g);
}

// nuvem de gás
export function gasCloud(color = 0xa8d83a, n = 16) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.3, roughness: 1, transparent: true, opacity: 0.4, depthWrite: false });
  for (let i = 0; i < n; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), mat); s.userData.seed = [Math.random(), Math.random(), Math.random(), Math.random()]; g.add(s); }
  g.userData.mat = mat;
  // puff: k = 0..1 (expansão), dir = direção de saída
  g.userData.puff = (t, k, len = 4, wid = 1.2) => {
    g.children.forEach((s, i) => {
      const [a, b, c, d] = s.userData.seed; const u = (i / n) * k;
      s.position.set((a - 0.5) * wid * (0.4 + u * 1.8) + Math.sin(t * 2 + i) * 0.12, (b - 0.5) * wid * (0.4 + u) + Math.cos(t * 1.7 + i) * 0.12, u * len);
      s.scale.setScalar((0.18 + u * 0.6 + c * 0.18) * (k > 0 ? 1 : 0));
    });
  };
  return g;
}
export function bubbleSet(n = 30, color = 0xd8f03a) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.2 + (i % 4) * 0.08, 24, 16), new THREE.MeshPhysicalMaterial({ color, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.55, emissive: color, emissiveIntensity: 0.35, iridescence: 1 })); g.add(s); }
  return g;
}

// ovo podre rachado
export function egg() {
  const g = new THREE.Group();
  const prof = []; for (let i = 0; i <= 40; i++) { const u = i / 40, y = -1 + 2 * u; const r = Math.sqrt(Math.max(0, 1 - y * y)) * (1 - 0.18 * y); prof.push(new THREE.Vector2(Math.max(0.001, r * 1.0), y * 1.3)); }
  const shellTex = canvasTex(512, 256, (c, w, h) => { c.fillStyle = "#f1e2c8"; c.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(${90 + Math.random() * 40},${100 + Math.random() * 40},40,${0.15 + Math.random() * 0.3})`; c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 4 + Math.random() * 18, 0, 7); c.fill(); } });
  const shell = new THREE.MeshPhysicalMaterial({ map: shellTex, roughness: 0.55, clearcoat: 0.3, side: THREE.DoubleSide });
  const cut = 22;
  const bot = new THREE.Mesh(new THREE.LatheGeometry(prof.slice(0, cut + 1), 64), shell); g.add(bot);
  const top = new THREE.Mesh(new THREE.LatheGeometry(prof.slice(cut), 64), shell); const topG = new THREE.Group(); topG.add(top); g.add(topG);
  const goo = new THREE.Mesh(new THREE.CircleGeometry(prof[cut].x * 0.97, 48), M.glow(0x8ab82a, 0.9, { roughness: 0.2 })); goo.rotation.x = -Math.PI / 2; goo.position.y = prof[cut].y - 0.05; g.add(goo);
  // zigue-zague da rachadura
  const zz = new THREE.Group(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const tri = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.22, 3), shell); tri.position.set(Math.cos(a) * prof[cut].x, prof[cut].y + 0.08, Math.sin(a) * prof[cut].x); g.add(tri); }
  g.userData = { topG, goo, cutY: prof[cut].y };
  return shadows(g);
}

export function molecule(kind = "h2s") {
  const g = new THREE.Group();
  const S = M.gloss(0xffd63c, 0.2), Hm = M.gloss(0xf4f6fa, 0.15), C = M.gloss(0x3a3e48, 0.25), bond = M.gloss(0xb8bcc8, 0.3);
  const atom = (m, r, x, y, z) => mk(SPH, m, g, x, y, z, r);
  const link = (a, b) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, A.distanceTo(B), 16), bond); c.position.copy(A).add(B).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); g.add(c); };
  if (kind === "h2s") {
    atom(S, 0.8, 0, 0, 0); const a = 0.8;
    [[-1, 1], [1, 1]].forEach(([s]) => { const p = [s * Math.sin(a) * 1.5, -Math.cos(a) * 1.5, 0]; atom(Hm, 0.45, ...p); link([0, 0, 0], p); });
  } else {
    atom(S, 0.75, 0.9, 0, 0); atom(C, 0.6, -0.8, 0, 0); link([0.9, 0, 0], [-0.8, 0, 0]);
    const hs = [[1.7, -0.9, 0], [-1.4, 0.9, 0.3], [-1.3, -0.6, 0.8], [-1.3, -0.4, -0.9]];
    hs.forEach((p, i) => { atom(Hm, 0.38, ...p); link(i === 0 ? [0.9, 0, 0] : [-0.8, 0, 0], p); });
  }
  return shadows(g);
}

export function cabbage() {
  const g = new THREE.Group();
  const core = new THREE.Mesh(new THREE.SphereGeometry(1.1, 48, 32), M.gloss(0x9ac85a, 0.5, { clearcoat: 0.3 })); g.add(core);
  const leaves = [];
  for (let i = 0; i < 9; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(1.35 + i * 0.03, 48, 24, 0, Math.PI * 0.9, 0, Math.PI * 0.75), M.gloss(0x7ab84a, 0.5, { clearcoat: 0.3, side: THREE.DoubleSide }));
    leaf.rotation.set((i % 3) * 0.4 - 0.3, i * 2.3, (i % 2) * 0.3); g.add(leaf); leaves.push(leaf);
  }
  g.userData.rot = (k) => { const c = new THREE.Color(0x7ab84a).lerp(new THREE.Color(0x8a7a2a), k); leaves.forEach((l) => l.material.color.copy(c)); core.material.color.set(0x9ac85a).lerp(new THREE.Color(0x9a8a3a), k); };
  return shadows(g);
}
export function fly() {
  const g = new THREE.Group();
  mk(SPH, M.gloss(0x111111, 0.3), g, 0, 0, 0, 0.16, 0.13, 0.22);
  mk(SPH, M.gloss(0x7a1010, 0.1), g, 0, 0.04, 0.17, 0.09);
  const wm = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, roughness: 0.1, side: THREE.DoubleSide, iridescence: 1 });
  g.userData.wings = [-1, 1].map((s) => { const w = new THREE.Mesh(new THREE.CircleGeometry(0.2, 16), wm); w.scale.set(0.6, 1, 1); w.position.set(s * 0.12, 0.12, -0.05); w.rotation.x = -Math.PI / 2; g.add(w); return w; });
  return g;
}

export function botijao() {
  const g = new THREE.Group();
  const prof = []; for (let i = 0; i <= 30; i++) { const u = i / 30, y = -1.6 + 3.2 * u; const e = Math.max(Math.abs(y) - 1.0, 0) / 0.6; prof.push(new THREE.Vector2(1.2 * Math.sqrt(Math.max(0.001, 1 - e * e)), y)); }
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 64), M.gloss(0x2f62c0, 0.3)); g.add(body);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.4, 48, 1, true), M.gloss(0x2a50a0, 0.4)); base.position.y = -1.7; base.material.side = THREE.DoubleSide; g.add(base);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.1, 12, 48), M.gloss(0x2f62c0, 0.3)); ring.rotation.x = Math.PI / 2; ring.position.y = 2.0; g.add(ring);
  [-1, 1].forEach((s) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.45, 0.15), M.gloss(0x2f62c0)); p.position.set(s * 0.75, 1.8, 0); g.add(p); });
  const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.45, 24), M.metal(0xd8b040, 0.25)); valve.position.y = 1.75; g.add(valve);
  const lab = new THREE.Mesh(new THREE.CylinderGeometry(1.21, 1.21, 0.8, 48, 1, true, -0.8, 1.6), new THREE.MeshStandardMaterial({ transparent: true, map: canvasTex(512, 160, (c, w, h) => { c.font = "120px Anton"; c.textAlign = "center"; c.fillStyle = "#fff"; c.fillText("GÁS", w / 2, 130); }) }));
  lab.rotation.y = Math.PI / 2 - 0.0; g.add(lab);
  return shadows(g);
}

export function toothbrush() {
  const g = new THREE.Group();
  const h = rbox(0.5, 0.32, 6, 0.15, M.gloss(0x2ad0c0, 0.25)); h.position.z = -3; g.add(h);
  const grip = rbox(0.54, 0.36, 1.6, 0.17, M.gloss(0xffffff, 0.4)); grip.position.z = -3.6; g.add(grip);
  const N = 120, br = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.035, 0.035, 0.55, 6), M.gloss(0xf4fbff, 0.3), N);
  const d = new THREE.Object3D(); let k = 0;
  for (let i = 0; i < 6; i++) for (let j = 0; j < 20; j++) { d.position.set(-0.2 + i * 0.08, 0.38, -0.85 + j * 0.085); d.updateMatrix(); br.setMatrixAt(k, d.matrix); br.setColorAt(k, new THREE.Color(j % 5 < 2 ? 0x3cd2ff : 0xffffff)); k++; }
  g.add(br);
  return shadows(g);
}
export function glass() {
  const g = new THREE.Group();
  const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.65, 2.4, 48, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, transparent: true, opacity: 0.28, clearcoat: 1, side: THREE.DoubleSide })); g.add(gl);
  const w = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.66, 1.7, 48), new THREE.MeshPhysicalMaterial({ color: 0x5ac8ff, roughness: 0.02, transparent: true, opacity: 0.6, clearcoat: 1, emissive: 0x0a3a6a, emissiveIntensity: 0.3 })); w.position.y = -0.33; g.add(w);
  const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.12, 48), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.5 })); bot.position.y = -1.2; g.add(bot);
  g.userData.water = w;
  return shadows(g);
}
export function mug() {
  const g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.68, 1.5, 48), M.gloss(0xff4a5a, 0.25)); g.add(c);
  const cof = new THREE.Mesh(new THREE.CircleGeometry(0.68, 48), M.gloss(0x3a1a0a, 0.1)); cof.rotation.x = -Math.PI / 2; cof.position.y = 0.72; g.add(cof);
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.1, 12, 32), M.gloss(0xff4a5a, 0.25)); h.position.x = 0.8; g.add(h);
  return shadows(g);
}
export function toast() {
  const g = new THREE.Group();
  const t = rbox(1.8, 1.9, 0.38, 0.17, M.gloss(0xd89a50, 0.6, { clearcoat: 0.2 })); g.add(t);
  const crust = rbox(1.95, 2.05, 0.3, 0.14, M.gloss(0x9a5a2a, 0.6, { clearcoat: 0.2 })); crust.position.z = -0.06; g.add(crust);
  const butter = rbox(0.6, 0.15, 0.5, 0.05, M.gloss(0xffe07a, 0.3)); butter.position.set(0.1, 0.1, 0.25); butter.rotation.x = Math.PI / 2; g.add(butter);
  return shadows(g);
}
export function bottle() {
  const g = new THREE.Group();
  const prof = [[0.001, -1.6], [0.9, -1.6], [1.0, -1.45], [1.0, 0.9], [0.55, 1.5], [0.4, 1.7], [0.001, 1.7]].map(([x, y]) => new THREE.Vector2(x, y));
  const b = new THREE.Mesh(new THREE.LatheGeometry(prof, 64), new THREE.MeshPhysicalMaterial({ color: 0x2ad0a8, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.8, emissive: 0x0a5a40, emissiveIntensity: 0.4 })); g.add(b);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.5, 32), M.gloss(0xffffff, 0.3)); cap.position.y = 1.95; g.add(cap);
  const lab = new THREE.Mesh(new THREE.CylinderGeometry(1.01, 1.01, 1.0, 48, 1, true, -1, 2), new THREE.MeshStandardMaterial({ map: canvasTex(512, 200, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.font = "110px Anton"; c.textAlign = "center"; c.fillStyle = "#0a8a6a"; c.fillText("MENTA", w / 2, 140); }) }));
  lab.rotation.y = Math.PI / 2; lab.position.y = -0.3; g.add(lab);
  return shadows(g);
}
export function sparkle(color = 0xbffcff) {
  const s = new THREE.Shape(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 0.12 : 0.5, a = i / 8 * Math.PI * 2; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  return new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false }), M.glow(color, 6));
}
export function flames(n = 40) {
  const g = new THREE.Group(); const cols = [0xfff07a, 0xffb020, 0xff5a1a, 0x9aff3a];
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), M.glow(cols[i % 4], 1.1, { transparent: true, opacity: 0.85, depthWrite: false })); m.userData.seed = [Math.random(), Math.random(), Math.random()]; g.add(m); }
  return g;
}
