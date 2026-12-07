// Objetos 3D procedurais das cenas (three.js). Todos com materiais físicos, contorno suave e sombra.
import * as THREE from "three";

export const MAT = {
  glossy: (c, r = 0.25) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: 1, clearcoatRoughness: 0.1 }),
  matte: (c, r = 0.7) => new THREE.MeshStandardMaterial({ color: c, roughness: r }),
  metal: (c, r = 0.3) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 1 }),
  glow: (c, i = 2) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i }),
  glass: (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.05, transmission: 0.0, transparent: true, opacity: 0.65, clearcoat: 1 }),
};

function shadow(o) { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; }

export function canvasTex(w, h, draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function roundedBox(w, h, d, r = 0.08, mat) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 4, curveSegments: 6 });
  g.translate(0, 0, -(d - 2 * r) / 2);
  return new THREE.Mesh(g, mat);
}
export { roundedBox };

export function floorTex(c1 = "#e9e2d2", c2 = "#b9b0a0", n = 8) {
  const t = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = c1; g.fillRect(0, 0, w, h); g.fillStyle = c2; g.fillRect(0, 0, w, 10); g.fillRect(0, 0, 10, h);
    for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.04})`; g.fillRect(Math.random() * w, Math.random() * h, 4, 4); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(n, n);
  return t;
}

export function drain() {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.7, 0.12, 64), MAT.metal(0xb8bcc4, 0.25));
  g.add(ring);
  const hole = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.13, 64), MAT.matte(0x050505, 1));
  g.add(hole);
  for (let i = -5; i <= 5; i++) {
    const len = 2 * Math.sqrt(Math.max(0, 1.4 * 1.4 - (i * 0.25) ** 2));
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, len), MAT.metal(0xd0d4dc, 0.2));
    bar.position.set(i * 0.25, 0.02, 0); g.add(bar);
  }
  return shadow(g);
}

export function brickWall(w, h) {
  const t = canvasTex(512, 512, (g, W, H) => {
    g.fillStyle = "#8a4a32"; g.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 64) for (let x = -64; x < W; x += 128) {
      const off = (y / 64) % 2 ? 64 : 0;
      g.fillStyle = `hsl(14, ${40 + Math.random() * 15}%, ${30 + Math.random() * 10}%)`;
      g.fillRect(x + off + 4, y + 4, 120, 56);
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 2, h / 2);
  return shadow(new THREE.Mesh(new THREE.BoxGeometry(w, h, 1.2), new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 })));
}

export function weight(label = "900x") {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.0, 2.2, 6), MAT.metal(0x3a3c44, 0.4));
  g.add(body);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.16, 16, 32), MAT.metal(0x3a3c44, 0.4));
  handle.position.y = 1.5; g.add(handle);
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.0), new THREE.MeshBasicMaterial({ map: canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = "rgba(0,0,0,0)"; c.clearRect(0, 0, w, h); c.font = "bold 190px Anton"; c.fillStyle = "#ffd63c"; c.textAlign = "center"; c.textBaseline = "middle";
    c.lineWidth = 14; c.strokeStyle = "#000"; c.strokeText(label, w / 2, h / 2 + 10); c.fillText(label, w / 2, h / 2 + 10);
  }), transparent: true }));
  lab.position.set(0, 0, 1.75); lab.rotation.x = -0.2; g.add(lab);
  return shadow(g);
}

// T-rex: silhueta extrudada (personagem 3D "recortado")
export function trex(color = 0x5aa84a) {
  let pts = [[0.02, 0.42], [0.20, 0.36], [0.40, 0.30], [0.55, 0.28], [0.64, 0.24], [0.70, 0.15], [0.80, 0.11], [0.92, 0.12], [0.99, 0.17], [0.98, 0.23],
    [0.87, 0.25], [0.96, 0.28], [0.89, 0.33], [0.77, 0.33], [0.71, 0.40], [0.69, 0.47], [0.76, 0.53], [0.80, 0.58], [0.75, 0.58], [0.68, 0.55],
    [0.62, 0.62], [0.61, 0.70], [0.64, 0.82], [0.63, 0.89], [0.72, 0.94], [0.72, 0.98], [0.56, 0.98], [0.55, 0.86], [0.52, 0.74], [0.48, 0.71],
    [0.45, 0.79], [0.47, 0.89], [0.54, 0.94], [0.54, 0.98], [0.40, 0.98], [0.38, 0.85], [0.34, 0.67], [0.28, 0.57], [0.16, 0.49], [0.03, 0.45]];
  for (let it = 0; it < 2; it++) {
    const n = []; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; n.push([0.75 * p[0] + 0.25 * q[0], 0.75 * p[1] + 0.25 * q[1]], [0.25 * p[0] + 0.75 * q[0], 0.25 * p[1] + 0.75 * q[1]]); }
    pts = n;
  }
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2((x - 0.5) * 8, (1 - y) * 8)));
  const geo = new THREE.ExtrudeGeometry(s, { depth: 1.2, bevelEnabled: true, bevelSize: 0.25, bevelThickness: 0.3, bevelSegments: 5 });
  geo.translate(0, 0, -0.6);
  const m = new THREE.Mesh(geo, MAT.glossy(color, 0.45));
  const g = new THREE.Group(); g.add(m);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), MAT.glossy(0x111111));
  eye.position.set(2.85, 7.1, 0.85); g.add(eye);
  return shadow(g);
}

export function meteor() {
  const g = new THREE.Group();
  const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9, 1), MAT.matte(0x6a5a52, 0.9));
  g.add(rock);
  for (let i = 0; i < 9; i++) {
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.8 - i * 0.07, 16, 12), MAT.glow(i < 3 ? 0xffe08a : 0xff7a2a, 3 - i * 0.25));
    f.position.set(i * 0.55, i * 0.55, 0); f.material.transparent = true; f.material.opacity = 1 - i * 0.1;
    g.add(f);
  }
  return g;
}

export function mushroom() {
  const g = new THREE.Group();
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.1, 4, 24), MAT.glow(0xff8a3a, 1.2)); stem.position.y = 2; g.add(stem);
  const parts = [[0, 4.6, 0, 2.4, 0xff6a2a], [-1.6, 4.3, 0.3, 1.5, 0xffa040], [1.6, 4.3, 0.2, 1.5, 0xffa040], [0, 5.5, 0, 1.6, 0xffd070], [0, 0.4, 0, 2.2, 0xff7a30]];
  parts.forEach(([x, y, z, r, c]) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), MAT.glow(c, 1.4)); s.position.set(x, y, z); s.scale.y = 0.75; g.add(s); });
  return g;
}

export function radiation() {
  const g = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.2, 48), MAT.glossy(0xffd63c)); disc.rotation.x = Math.PI / 2; g.add(disc);
  for (let k = 0; k < 3; k++) {
    const s = new THREE.Shape(); const a0 = -Math.PI / 2 + k * 2 * Math.PI / 3 - 0.5, a1 = a0 + 1.0;
    s.moveTo(Math.cos(a0) * 0.3, Math.sin(a0) * 0.3); s.absarc(0, 0, 1.0, a0, a1, false); s.absarc(0, 0, 0.3, a1, a0, true);
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false }), MAT.glossy(0x111111)); m.position.z = 0.1; g.add(m);
  }
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 24), MAT.glossy(0x111111)); c.rotation.x = Math.PI / 2; c.position.z = 0.12; g.add(c);
  return g;
}

export function stopwatch() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.45, 64), MAT.metal(0xd8dce4, 0.2)); body.rotation.x = Math.PI / 2; g.add(body);
  const face = new THREE.Mesh(new THREE.CircleGeometry(1.25, 64), new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.strokeStyle = "#111"; c.lineWidth = 10;
    for (let k = 0; k < 60; k++) { const a = k / 60 * Math.PI * 2, r1 = k % 5 ? 220 : 195; c.beginPath(); c.moveTo(256 + Math.cos(a) * r1, 256 + Math.sin(a) * r1); c.lineTo(256 + Math.cos(a) * 240, 256 + Math.sin(a) * 240); c.lineWidth = k % 5 ? 4 : 10; c.stroke(); }
  }), roughness: 0.4 }));
  face.position.z = 0.24; g.add(face);
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.4, 24), MAT.metal(0xd8dce4, 0.2)); btn.position.y = 1.6; g.add(btn);
  const hand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.05, 0.05), MAT.glossy(0xff4048)); hand.geometry.translate(0, 0.45, 0); hand.position.z = 0.3;
  g.add(hand); g.userData.hand = hand;
  return shadow(g);
}

export function calendar() {
  const g = new THREE.Group();
  const page = roundedBox(2.4, 2.6, 0.3, 0.1, MAT.matte(0xffffff, 0.6)); g.add(page);
  const top = roundedBox(2.4, 0.7, 0.34, 0.1, MAT.glossy(0xff4048)); top.position.y = 1.0; g.add(top);
  const num = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.6), new THREE.MeshBasicMaterial({ transparent: true }));
  num.position.set(0, -0.3, 0.17); g.add(num);
  const cache = {};
  g.userData.set = (n) => {
    if (!cache[n]) cache[n] = canvasTex(400, 320, (c, w, h) => { c.clearRect(0, 0, w, h); c.font = "280px Anton"; c.fillStyle = "#111"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(n), w / 2, h / 2 + 20); });
    num.material.map = cache[n]; num.material.needsUpdate = true;
  };
  g.userData.set(1);
  return shadow(g);
}

export function drop() {
  const g = new THREE.Group();
  const m = MAT.glossy(0x3cd2ff, 0.05); m.transparent = true; m.opacity = 0.9;
  const s = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), m); g.add(s);
  const c = new THREE.Mesh(new THREE.ConeGeometry(0.86, 1.4, 48, 1, true), m); c.position.y = 1.15; g.add(c);
  return shadow(g);
}

export function foods() {
  const glue = new THREE.Group();
  glue.add(roundedBox(0.9, 1.6, 0.6, 0.15, MAT.glossy(0xffffff)));
  const lab = roundedBox(0.92, 0.6, 0.62, 0.1, MAT.glossy(0xff8a2a)); glue.add(lab);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.6, 24), MAT.glossy(0xff8a2a)); cap.position.y = 1.1; glue.add(cap);
  const soap = roundedBox(1.6, 0.7, 1.0, 0.3, MAT.glossy(0xff9ad0, 0.15));
  const paper = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.8, 0.03), new THREE.MeshStandardMaterial({ map: canvasTex(256, 320, (c, w, h) => {
    c.fillStyle = "#fbfbf6"; c.fillRect(0, 0, w, h); c.fillStyle = "#999"; for (let k = 0; k < 9; k++) c.fillRect(30, 40 + k * 30, w - 60 - (k % 3) * 30, 8);
  }) }));
  const hair = new THREE.Group();
  for (let k = 0; k < 9; k++) {
    const pts = []; for (let u = 0; u <= 10; u++) pts.push(new THREE.Vector3(-1 + u * 0.2, Math.sin(u * 0.9 + k) * 0.25 + (k - 4) * 0.05, Math.cos(u * 0.7 + k) * 0.2));
    hair.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.025, 6), MAT.glossy(0x2a1a10, 0.4)));
  }
  const skin = new THREE.Group();
  for (let k = 0; k < 7; k++) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.25 + Math.random() * 0.15, 6), MAT.matte(0xf5dcc0)); f.position.set((Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 0.4); f.rotation.set(Math.random() * 3, Math.random() * 3, 0); f.material.side = THREE.DoubleSide; skin.add(f); }
  return [glue, soap, paper, hair, skin].map(shadow);
}

export function house() {
  const g = new THREE.Group();
  const base = roundedBox(3, 2.2, 2.6, 0.08, MAT.matte(0xf6ecd8)); base.position.y = 1.1; g.add(base);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.6, 4), MAT.glossy(0xff4048, 0.4)); roof.position.y = 3.0; roof.rotation.y = Math.PI / 4; g.add(roof);
  const door = roundedBox(0.7, 1.2, 0.1, 0.04, MAT.glossy(0x7a4a2a)); door.position.set(0, 0.6, 1.32); g.add(door);
  const win = roundedBox(0.7, 0.6, 0.1, 0.04, MAT.glossy(0x3cd2ff, 0.1)); win.position.set(-0.9, 1.4, 1.32); g.add(win);
  return shadow(g);
}

export function cardboard() {
  const t = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#c99a62"; c.fillRect(0, 0, w, h); c.fillStyle = "#e8cf98"; c.fillRect(0, h * 0.42, w, h * 0.16); });
  return shadow(roundedBox(1.8, 1.4, 1.4, 0.04, new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })));
}

export function bag() {
  const g = new THREE.Group();
  const b = roundedBox(1.5, 1.8, 0.8, 0.12, new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = "#f3f3ee"; c.fillRect(0, 0, w, h); c.font = "bold 46px Anton"; c.fillStyle = "#ff4048"; c.textAlign = "center"; c.fillText("MERCADO", w / 2, h / 2 + 16);
  }), roughness: 0.6 }));
  g.add(b);
  const h1 = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.05, 8, 24, Math.PI), MAT.matte(0xf3f3ee)); h1.position.y = 0.9; g.add(h1);
  return shadow(g);
}

export function microwave() {
  const g = new THREE.Group();
  g.add(roundedBox(2.2, 1.3, 1.4, 0.08, MAT.glossy(0xe6e8ee, 0.35)));
  const door = roundedBox(1.4, 0.95, 0.06, 0.04, MAT.glossy(0x223040, 0.1)); door.position.set(-0.3, 0, 0.72); g.add(door);
  for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 16), MAT.metal(0x777777)); b.rotation.x = Math.PI / 2; b.position.set(0.75, 0.3 - k * 0.3, 0.72); g.add(b); }
  return shadow(g);
}

export function stove() {
  const g = new THREE.Group();
  g.add(roundedBox(3, 3, 2.4, 0.08, MAT.glossy(0xf2f2f2, 0.3)));
  const oven = roundedBox(2.2, 1.4, 0.1, 0.05, MAT.glossy(0x222830, 0.1)); oven.position.set(0, -0.4, 1.2); g.add(oven);
  [-0.7, 0.7].forEach((x) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.08, 32), MAT.metal(0x333333)); b.position.set(x, 1.54, 0.2); g.add(b); });
  return shadow(g);
}

export function ootheca() {
  const g = new THREE.Group();
  const halves = [-1, 1].map((sd) => {
    const geo = new THREE.SphereGeometry(1, 48, 24, sd > 0 ? 0 : Math.PI, Math.PI);
    const m = new THREE.Mesh(geo, MAT.glossy(0x6a3418, 0.35)); m.scale.set(1.0, 0.7, 1.8);
    const p = new THREE.Group(); p.add(m); g.add(p); return p;
  });
  for (let k = 0; k < 9; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.035, 8, 32), MAT.glossy(0x4a200c)); r.rotation.y = Math.PI / 2; r.position.z = -1.4 + k * 0.35; r.scale.set(1, 1, 1); g.add(r); g.userData.rings = (g.userData.rings || []).concat(r); }
  g.userData.halves = halves;
  return shadow(g);
}

export function sun() {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), MAT.glow(0xffd63c, 1.6)));
  for (let k = 0; k < 12; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.8, 16), MAT.glow(0xffa020, 1.4)); const a = k / 12 * Math.PI * 2; c.position.set(Math.cos(a) * 1.45, Math.sin(a) * 1.45, 0); c.rotation.z = a - Math.PI / 2; g.add(c); }
  return g;
}

export function spray() {
  const g = new THREE.Group();
  const can = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 2.4, 48), MAT.glossy(0x46e682, 0.25)); g.add(can);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.6, 0.4, 48), MAT.metal(0xd0d4dc)); top.position.y = 1.4; g.add(top);
  const noz = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.5), MAT.glossy(0xffffff)); noz.position.set(0, 1.7, 0.2); g.add(noz);
  const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.61, 0.61, 0.9, 48, 1, true), new THREE.MeshStandardMaterial({ map: canvasTex(512, 128, (c, w, h) => {
    c.fillStyle = "#111"; c.fillRect(0, 0, w, h); c.font = "bold 90px Anton"; c.fillStyle = "#ffd63c"; c.textAlign = "center"; c.fillText("MATA TUDO", w / 2, 100);
  }) }));
  g.add(lab);
  return shadow(g);
}

export function shieldBubble() {
  return new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshPhysicalMaterial({ color: 0x3cd2ff, roughness: 0.05, transparent: true, opacity: 0.28, clearcoat: 1, emissive: 0x1a6080, emissiveIntensity: 0.4 }));
}

export function slipper() {
  const s = new THREE.Shape(); s.absellipse(0, 0, 0.8, 1.8, 0, Math.PI * 2);
  const sole = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.25, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06 }), MAT.glossy(0x2a7fff, 0.4));
  sole.rotation.x = -Math.PI / 2;
  const g = new THREE.Group(); g.add(sole);
  [-1, 1].forEach((sd) => { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.3, 12), MAT.glossy(0xffffff)); st.position.set(sd * 0.35, 0.35, -0.6); st.rotation.z = sd * 0.9; st.rotation.x = 0.4; g.add(st); });
  return shadow(g);
}

export function human() {
  const g = new THREE.Group();
  const skin = MAT.glossy(0xf2c9a0, 0.5), shirt = MAT.glossy(0x2a6aff, 0.5), pants = MAT.glossy(0x222233, 0.6);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 24), skin); head.position.y = 4.1; g.add(head);
  const torso = roundedBox(1.4, 1.8, 0.8, 0.3, shirt); torso.position.y = 2.8; g.add(torso);
  [-0.35, 0.35].forEach((x) => { const l = roundedBox(0.5, 1.9, 0.6, 0.2, pants); l.position.set(x, 1.0, 0); g.add(l); });
  [-0.95, 0.95].forEach((x) => { const a = roundedBox(0.35, 1.5, 0.4, 0.15, shirt); a.position.set(x, 2.8, 0); g.add(a); });
  return shadow(g);
}

export function scream() {
  const g = new THREE.Group();
  const head = new THREE.Mesh(new THREE.SphereGeometry(1.4, 48, 32), MAT.glossy(0xf2c9a0, 0.45)); head.scale.y = 1.15; g.add(head);
  [-0.5, 0.5].forEach((x) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 16), MAT.glossy(0xffffff, 0.1)); e.position.set(x, 0.45, 1.2); g.add(e);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), MAT.glossy(0x111111)); p.position.set(x, 0.45, 1.5); g.add(p); });
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 16), MAT.glossy(0x4a0a12)); mouth.scale.set(0.8, 1.2, 0.5); mouth.position.set(0, -0.55, 1.25); g.add(mouth);
  return g;
}

export function bubble3d() {
  const s = new THREE.Shape(); const w = 2.4, h = 1.6, r = 0.5;
  s.moveTo(-w / 2 + r, -h / 2); s.lineTo(-0.3, -h / 2); s.lineTo(-0.7, -h / 2 - 0.6); s.lineTo(-0.9, -h / 2);
  s.lineTo(-w / 2 + r, -h / 2); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2, -h / 2 + r); s.lineTo(-w / 2, h / 2 - r); s.quadraticCurveTo(-w / 2, h / 2, -w / 2 + r, h / 2);
  s.lineTo(w / 2 - r, h / 2); s.quadraticCurveTo(w / 2, h / 2, w / 2, h / 2 - r); s.lineTo(w / 2, -h / 2 + r); s.quadraticCurveTo(w / 2, -h / 2, w / 2 - r, -h / 2); s.lineTo(-0.3, -h / 2);
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08 }), MAT.glossy(0xffffff, 0.3)));
  [-0.6, 0, 0.6].forEach((x) => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), MAT.glossy(0x0a0e26)); d.position.set(x, 0, 0.45); g.add(d); });
  return shadow(g);
}

export function partyHat() {
  const m = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.2, 32), new THREE.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 1, map: canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = "#ff50b4"; c.fillRect(0, 0, w, h); c.fillStyle = "#ffd63c"; for (let k = 0; k < 6; k++) c.fillRect(0, k * 46, w, 16);
  }) }));
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), MAT.glossy(0xffd63c)); pom.position.y = 0.65;
  const g = new THREE.Group(); g.add(m); g.add(pom); return shadow(g);
}
