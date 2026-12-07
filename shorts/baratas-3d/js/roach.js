// Barata 3D procedural (three.js). Olha para +Z, chão em y = 0, comprimento ~4,6 unidades.
// update(t, { walk, speed, antenna, wings, head, squash }) anima patas (marcha em tripé), antenas e asas.
import * as THREE from "three";

function canvasTex(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function noiseRand(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

// tubo afinando (antenas, espinhos longos)
function taperTube(points, r0, r1, radial = 6) {
  const curve = new THREE.CatmullRomCurve3(points);
  const segs = 40;
  const frames = curve.computeFrenetFrames(segs, false);
  const pos = [], idx = [];
  for (let i = 0; i <= segs; i++) {
    const u = i / segs, p = curve.getPointAt(u);
    const r = r0 + (r1 - r0) * u;
    for (let j = 0; j < radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const n = frames.normals[i].clone().multiplyScalar(Math.cos(a)).add(frames.binormals[i].clone().multiplyScalar(Math.sin(a)));
      pos.push(p.x + n.x * r, p.y + n.y * r, p.z + n.z * r);
    }
  }
  for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) {
    const a = i * radial + j, b = i * radial + ((j + 1) % radial), c = (i + 1) * radial + j, d = (i + 1) * radial + ((j + 1) % radial);
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// casca em domo: contorno superelíptico (rx, rz), altura h, UV planar (u = x, v = z)
function domeGeo(rx, rz, h, n = 2.4, rings = 24, segs = 64, flatBottom = 0.12) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= rings; i++) {
    const r = i / rings;                      // 0 = topo, 1 = borda
    for (let j = 0; j <= segs; j++) {
      const a = (j / segs) * Math.PI * 2;
      const c = Math.cos(a), sn = Math.sin(a);
      const k = Math.pow(Math.pow(Math.abs(c), n) + Math.pow(Math.abs(sn), n), -1 / n);
      const x = rx * r * c * k, z = rz * r * sn * k;
      const y = h * Math.sqrt(Math.max(0, 1 - r * r)) + (r > 0.98 ? -h * flatBottom : 0);
      pos.push(x, y, z); uv.push(0.5 + x / (2 * rx), 0.5 + z / (2 * rz));
    }
  }
  for (let i = 0; i < rings; i++) for (let j = 0; j < segs; j++) {
    const a = i * (segs + 1) + j, b = a + 1, c = a + segs + 1, d = c + 1;
    idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}


// corpo inteiro contínuo: seções elípticas ao longo do comprimento (s = 0 cabeça ... 1 ponta)
function loftBody(len, profile, rings = 90, radial = 64) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= rings; i++) {
    const sv = i / rings;
    const { w, h, b } = profile(sv);
    const z = len * (0.5 - sv);
    for (let j = 0; j <= radial; j++) {
      const th = -Math.PI + (j / radial) * Math.PI * 2;      // 0 = topo
      const c = Math.cos(th), sn = Math.sin(th);
      const x = w * Math.sign(sn) * Math.pow(Math.abs(sn), 0.8);
      const y = c >= 0 ? h * Math.pow(c, 0.7) : -b * Math.pow(-c, 1.2);
      pos.push(x, y, z); uv.push(j / radial, sv);
    }
  }
  for (let i = 0; i < rings; i++) for (let j = 0; j < radial; j++) {
    const a = i * (radial + 1) + j, bb = a + 1, c = a + radial + 1, d = c + 1;
    idx.push(a, bb, c, bb, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const smoothstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const BODY_PROFILE = (s) => {
  // s=0 frente do escudo ... 1 ponta do abdômen (a cabeça é uma peça separada)
  const front = Math.sqrt(Math.max(0, Math.min(1, s / 0.07)));
  const w = (0.55 + 0.45 * smoothstep(0.0, 0.2, s) + 0.06 * smoothstep(0.25, 0.5, s) - 0.92 * smoothstep(0.55, 1.0, s) ** 1.4) * (0.35 + 0.65 * front);
  const h = (0.26 + 0.12 * smoothstep(0.05, 0.25, s) + 0.06 * smoothstep(0.25, 0.45, s) - 0.38 * smoothstep(0.6, 1.0, s) ** 1.4) * (0.5 + 0.5 * front);
  return { w: Math.max(0.04, w), h: Math.max(0.03, h), b: Math.max(0.03, h * 0.45) };
};

export function createRoach(opts = {}) {
  const kind = opts.kind || "esgoto";       // "esgoto" (americana) | "francesinha" (alemã)
  const baby = !!opts.baby;
  const C = kind === "esgoto"
    ? { body: 0x2a0f05, wing: 0x6a2a0e, wingEdge: 0x3a1406, rim: 0x9a7448, shield: 0x3a1608, leg: 0x2e140a }
    : { body: 0x6b4a24, wing: 0xa77845, wingEdge: 0x5a3a1c, rim: 0xc9a06a, shield: 0x2a1a0a, leg: 0x5a3a1c };
  if (baby) Object.assign(C, { body: 0xd8c39a, wing: 0xd8c39a, wingEdge: 0xb89a70, rim: 0xe8d6b0, shield: 0xc8ae84, leg: 0xb89a70 });

  const shiny = (color, map, rough = 0.32) => new THREE.MeshPhysicalMaterial({
    color, map: map || null, roughness: rough, metalness: 0.0, clearcoat: 1.0, clearcoatRoughness: 0.12,
  });

  // texturas: asas com nervuras, abdômen com anéis
  const wingTex = canvasTex(256, 512, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, w, 0);   // u = largura da asa, v = comprimento
    grd.addColorStop(0, "#" + new THREE.Color(C.wingEdge).getHexString());
    grd.addColorStop(0.35, "#" + new THREE.Color(C.wing).getHexString());
    grd.addColorStop(1, "#" + new THREE.Color(C.wing).clone().lerp(new THREE.Color(0xffffff), 0.08).getHexString());
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(20,8,2,0.18)"; g.lineWidth = 1.2;
    const r = noiseRand(7);
    const sh = g.createLinearGradient(0, 0, 0, h); sh.addColorStop(0, "rgba(0,0,0,0.25)"); sh.addColorStop(0.3, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(0,0,0,0.15)");
    g.fillStyle = sh; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 14; i++) {
      g.beginPath(); const x = 20 + i * 9;
      g.moveTo(x, 0);
      g.bezierCurveTo(x + 10, h * 0.3, x - 15 + r() * 30, h * 0.6, x + 20 * (r() - 0.5), h);
      g.stroke();
    }
    for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.12})`; g.fillRect(r() * w, r() * h, 3, 3); }
  });
  const abdTex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = "#" + new THREE.Color(C.body).getHexString(); g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(0, i * (h / 9), w, 4); }
  });

  const root = new THREE.Group();          // posição no mundo
  const body = new THREE.Group();          // corpo (achata, inclina)
  root.add(body);
  const S = baby ? 0.9 : 1;

  const mk = (geo, mat, x, y, z, sx, sy, sz, parent = body) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z); m.scale.set(sx, sy, sz);
    m.castShadow = true; m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const sph = new THREE.SphereGeometry(1, 48, 32);

  // corpo único pintado: cabeça escura, escudo (aro claro + centro escuro), asas com divisão, barriga com anéis
  const bodyTex = canvasTex(512, 1024, (g, w, h) => {
    const col = (c) => "#" + new THREE.Color(c).getHexString();
    g.fillStyle = col(C.wing); g.fillRect(0, 0, w, h);
    const grd = g.createLinearGradient(0, 0, w, 0);
    grd.addColorStop(0, "rgba(0,0,0,0.55)"); grd.addColorStop(0.3, "rgba(0,0,0,0.05)"); grd.addColorStop(0.5, "rgba(255,255,255,0.06)");
    grd.addColorStop(0.7, "rgba(0,0,0,0.05)"); grd.addColorStop(1, "rgba(0,0,0,0.55)");
    g.fillStyle = grd; g.fillRect(0, h * 0.3, w, h * 0.7);
    // nervuras finas
    const r = noiseRand(11);
    g.strokeStyle = "rgba(25,8,2,0.10)"; g.lineWidth = 1.2;
    for (let k = 0; k < 8; k++) { const x = w * (0.28 + k * 0.025); g.beginPath(); g.moveTo(x, h * 0.34); g.bezierCurveTo(x - 10, h * 0.6, x + 15, h * 0.8, x + 8 * (r() - 0.5), h); g.stroke();
      const x2 = w - x; g.beginPath(); g.moveTo(x2, h * 0.34); g.bezierCurveTo(x2 + 10, h * 0.6, x2 - 15, h * 0.8, x2, h); g.stroke(); }
    // divisão das asas (sobreposição)
    g.fillStyle = "rgba(20,6,2,0.85)"; g.fillRect(w * 0.497, h * 0.28, w * 0.012, h * 0.72);
    g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(w * 0.51, h * 0.28, w * 0.02, h * 0.72);
    // borda de trás do escudo
    g.fillStyle = "rgba(15,5,2,0.6)"; g.fillRect(0, h * 0.265, w, h * 0.016);
    // escudo (pronoto)
    g.fillStyle = col(C.rim); g.fillRect(0, 0, w, h * 0.27);
    g.fillStyle = col(C.shield);
    if (kind === "esgoto") { g.beginPath(); g.ellipse(w * 0.5, h * 0.14, w * 0.12, h * 0.085, 0, 0, Math.PI * 2); g.fill(); }
    else [-1, 1].forEach((sd) => g.fillRect(w * (0.5 + sd * 0.05) - w * 0.025, h * 0.03, w * 0.05, h * 0.2));
    // barriga (embaixo: u perto de 0 e 1) com anéis
    for (const [a, bb] of [[0, 0.17], [0.83, 1]]) {
      g.fillStyle = col(C.body); g.fillRect(w * a, h * 0.32, w * (bb - a), h * 0.68);
      g.fillStyle = "rgba(0,0,0,0.45)";
      for (let k = 0; k < 8; k++) g.fillRect(w * a, h * (0.36 + k * 0.08), w * (bb - a), 4);
    }
    for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(0,0,0,${r() * 0.08})`; g.fillRect(r() * w, r() * h, 3, 3); }
  });
  bodyTex.flipY = false;
  const bodyMesh = mk(loftBody(4.0, BODY_PROFILE), shiny(0xffffff, bodyTex, 0.3), 0, 0.42, -0.45, 1, 1, 1);
  const wings = [], hind = [];
  const flyMat = new THREE.MeshPhysicalMaterial({ color: 0xc9b48e, roughness: 0.35, transparent: true, opacity: 0.6, side: THREE.DoubleSide });
  const flyWings = [-1, 1].map((sd) => {
    const piv = new THREE.Group(); piv.position.set(sd * 0.25, 0.8, 0.6); body.add(piv);
    const m = mk(new THREE.CircleGeometry(1, 32), flyMat, sd * 1.0, 0, -0.8, 1.1, 1.9, 1, piv); m.rotation.x = -Math.PI / 2;
    piv.visible = false; return piv;
  });
  // cabeça
  const head = new THREE.Group(); head.position.set(0, 0.42, 1.62); head.rotation.x = 0.4; body.add(head);
  mk(sph, shiny(0x2a1206, null, 0.3), 0, -0.02, 0.02, 0.26, 0.2, 0.22, head);
  const eyeMat = new THREE.MeshPhysicalMaterial({ color: 0x0a0806, roughness: 0.15, clearcoat: 1 });
  const lids = [];
  if (opts.cartoon !== false) {
    head.position.set(0, 0.42, 1.62); head.rotation.x = 0.1;
    const white = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.15, clearcoat: 1 });
    const pupil = new THREE.MeshPhysicalMaterial({ color: 0x050505, roughness: 0.05, clearcoat: 1 });
    const lidMat = shiny(0x3a1a0a, null, 0.35);
    [-1, 1].forEach((sd) => {
      const eye = new THREE.Group(); eye.position.set(sd * 0.17, 0.2, 0.18); head.add(eye);
      mk(sph, white, 0, 0, 0, 0.17, 0.2, 0.17, eye);
      const p = mk(sph, pupil, sd * 0.02, 0.0, 0.13, 0.08, 0.1, 0.06, eye);
      mk(sph, white, sd * 0.02 + 0.025, 0.04, 0.17, 0.025, 0.025, 0.02, eye);
      const lid = mk(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), lidMat, 0, 0, 0, 0.185, 0.215, 0.185, eye);
      lid.rotation.x = -1.4;
      lids.push({ lid, pupil: p, sd });
    });
  } else {
    [-1, 1].forEach((sd) => { const e = mk(sph, eyeMat, sd * 0.2, 0.08, 0.04, 0.07, 0.15, 0.1, head); e.rotation.z = sd * 0.4; });
  }
  // antenas (refeitas a cada quadro para ondular)
  const antMat = shiny(0x4a200c, null, 0.45);
  const ants = [-1, 1].map(() => { const m = new THREE.Mesh(new THREE.BufferGeometry(), antMat); m.castShadow = true; head.add(m); return m; });
  // cercos
  [-1, 1].forEach((sd) => { const c = mk(new THREE.ConeGeometry(0.05, 0.45, 8), shiny(C.leg), sd * 0.12, 0.42, -2.45, 1, 1, 1); c.rotation.x = -Math.PI / 2 - 0.2; c.rotation.z = sd * 0.3; });

  // patas: [z de fixação, ângulo base (graus), grupo da marcha]
  const legMat = shiny(C.leg, null, 0.45);
  const cyl = new THREE.CylinderGeometry(1, 0.75, 1, 8);
  const spike = new THREE.ConeGeometry(0.018, 0.16, 5);
  const legDefs = [[0.75, 50, 0], [0.3, 100, 1], [-0.2, 145, 0]];
  const legs = [];
  legDefs.forEach(([z, base, grp], li) => [-1, 1].forEach((sd) => {
    const g = grp ^ (sd > 0 ? 1 : 0);
    const hip = new THREE.Group(); hip.position.set(sd * 0.35, 0.24, z); body.add(hip);
    const swing = new THREE.Group(); hip.add(swing);
    const L = li === 2 ? 1.5 : li === 1 ? 1.15 : 0.95;
    // fêmur (sobe e sai para o lado)
    const femur = new THREE.Group(); swing.add(femur);
    const f = mk(cyl, legMat, 0, 0, 0.5 * 0.9 * L, 0.075, 0.9 * L, 0.05, femur); f.rotation.x = Math.PI / 2;
    // tíbia (desce até o chão) com espinhos
    const knee = new THREE.Group(); knee.position.z = 0.9 * L; femur.add(knee);
    const tib = mk(cyl, legMat, 0, 0, 0.55 * L, 0.04, 1.1 * L, 0.035, knee); tib.rotation.x = Math.PI / 2;
    for (let k = 0; k < 6; k++) {
      const sp = mk(spike, legMat, (k % 2 ? 0.03 : -0.03), 0.03, (0.18 + k * 0.15) * L, 1, 1, 1, knee);
      sp.rotation.x = -1.0; sp.rotation.z = (k % 2 ? -0.5 : 0.5);
    }
    const tar = new THREE.Group(); tar.position.z = 1.1 * L; knee.add(tar);
    const ta = mk(cyl, legMat, 0, 0, 0.3, 0.022, 0.6, 0.018, tar); ta.rotation.x = Math.PI / 2;
    legs.push({ sd, base, g, swing, femur, knee, tar, li });
  }));

  function setAntennas(t, wave, curl) {
    ants.forEach((m, i) => {
      const sd = i ? 1 : -1;
      const pts = [];
      for (let k = 0; k <= 8; k++) {
        const u = k / 8;
        const ang = sd * (0.25 + 0.55 * u) + sd * wave * 0.25 * Math.sin(t * 6 + u * 4 + i);
        const r = 4.2 * u * S;
        pts.push(new THREE.Vector3(sd * 0.15 + Math.sin(ang) * r, 0.12 + 0.9 * u - 1.2 * u * u * curl + 0.15 * Math.sin(t * 5 + u * 6 + i) * wave,
          0.3 + Math.cos(ang) * r));
      }
      m.geometry.dispose();
      m.geometry = taperTube(pts, 0.035, 0.008);
    });
  }

  function update(t, p = {}) {
    const walk = p.walk ?? 0, sp = p.speed ?? 6;
    const ph = walk * Math.PI * 2;
    legs.forEach((L) => {
      const s = Math.sin(ph * 1 + (L.g ? Math.PI : 0));
      const lift = Math.max(0, Math.cos(ph + (L.g ? Math.PI : 0))) * (p.stride ?? 1);
      const yaw = THREE.MathUtils.degToRad(L.base + s * 18 * (p.stride ?? 1));
      L.swing.rotation.y = L.sd * yaw;
      L.femur.rotation.x = -0.02 - lift * 0.3;                // fêmur quase na horizontal, por baixo do corpo
      L.knee.rotation.x = 0.55 + lift * 0.25;                  // tíbia desce até o chão
      L.tar.rotation.x = 0.35;
    });
    setAntennas(t, p.antenna ?? 1, p.curl ?? 0.35);
    const wg = p.wings ?? 0;
    flyWings.forEach((fw, i) => { const sd = i ? 1 : -1; fw.visible = wg > 0.05; fw.rotation.z = -sd * (0.3 + wg * (0.9 + 0.4 * Math.sin(t * 55))); });
    wings.forEach((w, i) => { const sd = i ? 1 : -1; w.rotation.z = -sd * wg * 0.9; w.rotation.x = -wg * 0.35; });
    hind.forEach((h, i) => { const sd = i ? 1 : -1; h.visible = wg > 0.05; h.rotation.z = -sd * wg * (1.1 + 0.35 * Math.sin(t * 60)); });
    head.visible = p.head ?? true;
    const blink = p.blink ?? (((t * 0.7) % 3.1) < 0.12 ? 1 : 0);
    lids.forEach((l) => {
      l.lid.rotation.x = -1.4 + (p.scared ? -0.3 : 0) + blink * 1.35 + (p.angry ? 0.5 : 0);
      l.pupil.position.x = l.sd * 0.02 + (p.look ?? 0) * 0.06;
      const sc = p.scared ? 0.7 : 1; l.pupil.scale.set(0.08 * sc, 0.1 * sc, 0.06);
    });
    body.scale.set(1, p.squash ?? 1, 1);
    body.position.y = 0.02 * Math.sin(ph * 2);
  }
  update(0, {});
  return { group: root, body, head, update };
}
