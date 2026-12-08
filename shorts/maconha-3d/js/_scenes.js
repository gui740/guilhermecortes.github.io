// ---------- elementos ----------
const all = [];
const reg = (o) => { scene.add(o); all.push(o); return o; };
let rimCol = new THREE.Color(0x9ab8ff), rimI = 3.2, focusDist = null, aperture = 0.0012, inside = false, zf = 1;
const BR = B.brain(); reg(BR.group);
const minis = [...Array(10)].map(() => { const b = B.brain(); reg(b.group); return b; });
const carBrain = B.brain();
const net = reg(B.neuralNet());
const thcK = reg(B.key(0x46e682, { teeth: [0.42, 0.2, 0.36] })), anaK = reg(B.key(0x3cb4ff)), thcK2 = reg(B.key(0x46e682, { teeth: [0.42, 0.2, 0.36] })), anaK2 = reg(B.key(0x3cb4ff));
const lockA = reg(B.lock(0x9a5aff)), lockB = reg(B.lock(0x9a5aff));
const memb = reg(B.membrane(18, 8));
const chomp = reg(B.chomper());
const syn = reg(B.synapse()), dop = reg(B.dopa(70));
const photos = [0, 1, 2, 3, 4, 5].map((i) => reg(B.polaroid(i)));
const carO = reg(B.car()); carO.add(carBrain.group); carBrain.group.position.set(0, 2.05, -0.2); carBrain.group.scale.setScalar(0.55);
const cones = [0, 1, 2, 3, 4, 5].map(() => reg(B.cone()));
const clk = reg(B.clock());
const mouseO = reg(B.mouse());
const food = [reg(B.burger()), reg(B.donut()), reg(B.pizza())];
const rings = reg(B.smellRings(5));
const signO = reg(B.sign());
const hat = B.hardHat(); BR.group.add(hat); hat.position.set(0, 0.62, 0.05); hat.scale.setScalar(0.85);
const ballO = reg(B.ball());
const smk = reg(B.smoke(34));
const sparks = reg(new THREE.Group()); for (let i = 0; i < 24; i++) sparks.add(A.sparkle(i % 2 ? 0xbffcff : 0xffffff));
const hearts = reg(new THREE.Group());
{ const hs = new THREE.Shape(); hs.moveTo(0, -0.5); hs.bezierCurveTo(-0.9, 0.1, -0.5, 0.75, 0, 0.35); hs.bezierCurveTo(0.5, 0.75, 0.9, 0.1, 0, -0.5);
  const hg = new THREE.ExtrudeGeometry(hs, { depth: 0.15, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 4 }); hg.center();
  for (let i = 0; i < 8; i++) hearts.add(new THREE.Mesh(hg, A.M.glow(0xff4a8a, 3.8))); }

// ---------- cenas ----------
const O_ = (f) => O(f);
function space(top, bot_, glow, netCol, rc = 0xff9ad8, ri = 3.5) { theme(top, bot_, glow, null); show(net); net.userData.set(netCol); rimCol.set(rc); rimI = ri; }
function studio(top, bot_, glow, floorCol, rc = 0x9ab8ff, ri = 3.2) { theme(top, bot_, glow, floorCol); floorMat.color.lerp(new THREE.Color(top), 0.35).multiplyScalar(0.6); rimCol.set(rc); rimI = ri; }
function brainAt(x, y, z, s, p = {}, ry = 0) { show(BR.group); BR.group.position.set(x, y, z); BR.group.scale.setScalar(s); BR.group.rotation.set(p.rx ?? 0, ry, p.rz ?? 0); BR.set(p); }
const pulse = (t, f = 5) => 0.6 + 0.4 * Math.sin(t * f);
function check(x, y, k) { if (k <= 0) return; g2.save(); g2.translate(x, y); g2.scale(k, k); g2.lineCap = "round"; g2.lineJoin = "round"; g2.strokeStyle = "#000"; g2.lineWidth = 26; g2.beginPath(); g2.moveTo(-28, 0); g2.lineTo(-8, 22); g2.lineTo(30, -24); g2.stroke(); g2.strokeStyle = "#46e682"; g2.lineWidth = 14; g2.stroke(); g2.restore(); }
function bubble(t, t0, str, y, k0 = 1) { const k = popK(t, t0) * k0; if (!k) return; g2.save(); g2.translate(540, y); g2.scale(k, k); g2.fillStyle = "#fff"; roundRect(-380, -80, 760, 160, 70); g2.fill(); g2.beginPath(); g2.moveTo(-60, 70); g2.lineTo(-120, 150); g2.lineTo(10, 75); g2.fill(); g2.restore(); text(str, 540, y, 62, { k, fill: "#111", stroke: false, maxW: 680 }); }

const S = {
  hook(t, lt, d) {
    space(0x4a1a8a, 0x0a0420, 0xff6ad8, 0xff6ad8);
    brainAt(0, 0.1, 0, 1.6, { happy: true, smile: 0.7, lookX: t < Wt.thc0 ? 0 : -0.6 + 0.9 * seg(t, Wt.thc0, Wt.fingindo), lookY: -0.3 + 0.5 * seg(t, Wt.thc0, Wt.fingindo), blink: (t % 3.1) < 0.12 ? 1 : 0, hl: t > Wt.cerebro0 ? [{ r: "reward", c: 0x46e682, k: 0.5 * pulse(t), rad: 0.7 }] : [] }, Math.sin(t * 0.8) * 0.25);
    show(smk); smk.children.forEach((s, i) => { const ph = (t * 0.22 + hash(i)) % 1; s.position.set(-3.2 + ph * 2.5 + Math.sin(i + t) * 0.4, -3.6 + ph * 3.2, 1.5 + (hash(i + 3) - 0.5) * 1.5); s.scale.setScalar(0.6 + ph * 1.6); }); smk.userData.mat.opacity = 0.22;
    if (t > Wt.thc0 - 0.1) {
      const k = eio(seg(t, Wt.thc0 - 0.1, Wt.fingindo));
      show(thcK); thcK.position.set(lerp(-2.6, 1.15, k), lerp(-3.2, -0.75, k) + Math.sin(t * 4) * 0.08, lerp(2.5, 2.4, k)); thcK.rotation.set(0, lerp(0.6, -0.25, k), Math.sin(t * 3) * 0.12 + lerp(0.8, 0.15, k)); thcK.scale.setScalar(0.55 * popS(t, Wt.thc0 - 0.1));
      thcK.userData.dis.visible = t > Wt.fingindo; thcK.userData.dis.scale.setScalar(popS(t, Wt.fingindo, 0.3));
    }
    setCam(0, lerp(0.6, 0.3, seg(t, 0, d)), lerp(13.5, 11.5, seg(t, 0, d)), 0, -0.1, 0);
    O_(() => { head2(t, 0.15, "EM SEGUNDOS,", "O THC CHEGA", YEL, 260, 90, 140); text("NO SEU CÉREBRO", 540, 500, 80, { k: popK(t, Wt.cerebro0 - 0.1), fill: GRN }); if (t > Wt.fingindo) stamp(t, Wt.fingindo, "DISFARÇADO DE OUTRA MOLÉCULA", PINK, 1220, 66); });
  },
  marca(t, lt, d) {
    space(0xff50b4, 0x3a0630, 0xffd63c, 0xffd63c, 0xffd63c, 4);
    brainAt(0, 0, 0, 1.6, { wide: true, open: 0.8, lookX: Math.sin(t * 9) * 0.4, blush: 1 }, Math.sin(t * 30) * 0.03);
    setCam(0, 0.2, lerp(10, 8.8, seg(lt, 0, d)), 0, -0.1, 0);
    O_(() => { text("PERA,", 540, 360, 220, { k: popK(t, SH[1].t0, 0.3), fill: YEL, rot: -0.06 + 0.02 * Math.sin(t * 20), sw: 0.13 }); text("OI?", 540, 570, 270, { k: popK(t, SH[1].t0 + 0.12, 0.3), rot: 0.05, sw: 0.13 }); });
  },
  anand(t, lt, d) {
    space(0x1a4aaa, 0x040a2a, 0x5ad0ff, 0x5ad0ff, 0x9ad8ff, 4);
    brainAt(0, -0.2, -5, 2.2, { happy: true, smile: 0.8, lookX: 0.3, hl: [{ r: "front", c: 0x3cb4ff, k: 0.6 * pulse(t), rad: 1.2 }] }, 0.2);
    show(anaK); anaK.position.set(-0.6, 0.5 + Math.sin(t * 2.5) * 0.15, 1.5); anaK.rotation.set(0, -0.35 + Math.sin(t * 1.3) * 0.15, 0.25 + Math.sin(t * 2) * 0.1); anaK.scale.setScalar(0.95 * popS(t, SH[2].t0 + 0.1, 0.4));
    show(sparks); sparks.children.forEach((s, i) => { const a = t * 0.9 + i / 24 * Math.PI * 2; s.position.set(Math.cos(a) * 2.6, 0.6 + Math.sin(a * 2) * 1.6, 1.5 + Math.sin(a) * 1.2); s.scale.setScalar(0.3 * popS(t, Wt.felicidade - 0.05) * (0.6 + 0.4 * Math.sin(t * 6 + i))); s.rotation.z = t * 3; });
    setCam(0, 0.8, 11, 0, 0.3, 0);
    O_(() => { text("ANANDAMIDA", 540, 280, 140, { k: popK(t, Wt.anandamida - 0.1), fill: CY, glow: CY }); if (t > Wt.felicidade - 0.05) pill(t, Wt.felicidade - 0.05, "= FELICIDADE", 440, YEL, 84); if (t > Wt.sanscrito - 0.05) text("(EM SÂNSCRITO)", 540, 560, 58, { k: popK(t, Wt.sanscrito - 0.05) }); text("SEU CÉREBRO FABRICA", 540, 1220, 60, { k: popK(t, SH[2].t0 + 0.2), fill: WHITE, box: "rgba(0,0,0,0.55)", stroke: false }); });
  },
  recep(t, lt, d) {
    studio(0xff9a3a, 0x3a0a2a, 0xffd0a0, 0xffb05a, 0xffd0a0, 4);
    floor.visible = false; show(memb); memb.position.set(0, 0, 0);
    show(lockA); lockA.position.set(0, 1.1, 0); lockA.rotation.set(0, 0, 0); lockA.scale.setScalar(1);
    const k = eio(seg(t, Wt.encaixa - 0.9, Wt.encaixa)), open = eout(seg(t, Wt.encaixa, Wt.encaixa + 0.35));
    lockA.userData.shackle.position.y = 1.0 + open * 0.35; lockA.userData.body.material.emissive.set(0x46e682); lockA.userData.body.material.emissiveIntensity = open * 0.5 * pulse(t, 8);
    show(thcK); thcK.userData.dis.visible = true; thcK.userData.dis.scale.setScalar(1);
    thcK.scale.setScalar(0.62); thcK.rotation.set(0, Math.PI / 2, 0);
    thcK.position.set(lerp(2.6, 0, k), 1.25 + (1 - k) * 0.8 + Math.sin(t * 3) * 0.06 * (1 - k), lerp(4.5, 0.5 + 0.62 * 2.9, k));
    show(anaK); anaK.position.set(-3.0, 2.9 + Math.sin(t * 2) * 0.1, 0.4); anaK.rotation.set(0, 0.3, -0.2); anaK.scale.setScalar(0.5);
    setCam(5.2, 4.2, 10.5, 0, 1.4, 0.6);
    O_(() => { head2(t, SH[3].t0 + 0.05, "O THC É TÃO PARECIDO", "QUE ENGANA", YEL, 250, 74, 130); if (t > Wt.encaixa) stamp(t, Wt.encaixa, "ENCAIXA NO MESMO RECEPTOR", GRN, 1220, 70); });
  },
  chave(t, lt, d) {
    studio(0xff9a3a, 0x3a0a2a, 0xffd0a0, 0xffb05a, 0xffd0a0, 4);
    floor.visible = false; show(memb); memb.position.set(0, 0, 0);
    [[lockA, -2.2], [lockB, 2.2]].forEach(([L, x]) => { show(L); L.position.set(x, 1.1, 0); L.rotation.set(0, 0, 0); L.scale.setScalar(0.9); L.userData.shackle.position.y = 1.35; });
    lockB.userData.body.material.emissive.set(0x46e682); lockB.userData.body.material.emissiveIntensity = 0.5 * pulse(t, 6);
    lockA.userData.body.material.emissiveIntensity = 0;
    const eat = seg(t, Wt.sai + 0.15, Wt.sai + 0.6);
    show(anaK); anaK.scale.setScalar(Math.max(0.0001, 0.55 * (1 - eat))); anaK.rotation.set(0, Math.PI / 2, 0); anaK.position.set(-2.2, 1.25, 0.45 + 0.55 * 2.9);
    show(chomp); const cx = lerp(-6.5, -2.2, eout(seg(t, Wt.sai - 0.5, Wt.sai + 0.15))) - eio(seg(t, Wt.sai + 0.7, Wt.sai + 1.5)) * 5;
    chomp.position.set(cx, 1.3, 2.6); chomp.rotation.set(0, 0.4, 0); chomp.scale.setScalar(0.9); chomp.userData.chomp(Math.abs(Math.sin(t * 16)));
    show(thcK); thcK.userData.dis.visible = true; thcK.scale.setScalar(0.55); thcK.rotation.set(0, Math.PI / 2, Math.sin(t * 2) * 0.05); thcK.position.set(2.2, 1.25, 0.45 + 0.55 * 2.9);
    show(clk); clk.position.set(2.2, 4.6, 0.5); clk.scale.setScalar(0.55 * popS(t, Wt.horas - 0.4)); clk.userData.Mi.rotation.z = -t * 9; clk.userData.H.rotation.z = -t * 0.75;
    setCam(0, 3.8, 15, 0, 1.9, 0.4);
    O_(() => { if (t > Wt.sai - 0.1) pill(t, Wt.sai - 0.1, "ANANDAMIDA: SAI RAPIDINHO", 300, CY, 60); if (t > Wt.thc2 - 0.1) pill(t, Wt.thc2 - 0.1, "THC: FICA HORAS", 410, GRN, 72); });
  },
  dopa(t, lt, d) {
    space(0x6a1aaa, 0x10041e, 0xffd63c, 0xffd63c, 0xffd63c, 4);
    show(syn, dop); syn.position.set(0, -0.4, 0); syn.scale.setScalar(0.8); syn.rotation.set(0, Math.sin(t * 0.6) * 0.3, 0);
    const go = Wt.dopamina - 0.35;
    syn.userData.ves.forEach((v, i) => { const k = seg(t, go + i * 0.08, go + 0.4 + i * 0.08); v.position.y = lerp(1.9 + Math.sin(i * 2) * 0.3, 0.95, k); v.scale.setScalar(Math.max(0.0001, 1 - seg(t, go + 0.4 + i * 0.08, go + 0.55 + i * 0.08))); });
    dop.children.forEach((p, i) => { const t0 = go + 0.45 + (i % 7) * 0.08, ph = clamp((t - t0) / 1.4); const a = hash(i) * Math.PI * 2; p.visible = t > t0; p.position.set((Math.cos(a) * 1.4 * ph + (hash(i + 2) - 0.5) * 0.6) * 0.8, (0.6 - ph * 1.35) * 0.8 - 0.4, (Math.sin(a) * 0.7 * ph + 0.6) * 0.8); p.scale.setScalar(1 + Math.sin(t * 10 + i) * 0.2); });
    syn.userData.recs.forEach((r, i) => { r.material.emissive = r.material.emissive || new THREE.Color(); r.material.emissive.set(0xff50b4); r.material.emissiveIntensity = 2.5 * seg(t, go + 1.0, go + 1.3) * pulse(t * 2 + i); });
    setCam(0, 0.5, 15, 0, 0.2, 0);
    O_(() => { text("DOPAMINA", 540, 290, 170, { k: popK(t, Wt.dopamina - 0.1), fill: YEL, glow: YEL }); if (t > Wt.sensacao - 0.1) stamp(t, Wt.sensacao - 0.1, "SENSAÇÃO BOA", PINK, 1220, 90); });
  },
  memoria(t, lt, d) {
    space(0x0a5a8a, 0x020c1e, 0x3cd2ff, 0x3cd2ff, 0x9ae8ff, 4);
    const forget = t > Wt.esquece;
    brainAt(0, 0, 0, 1.55, { lookX: forget ? Math.sin(t * 5) * 0.8 : 0.2, lookY: forget ? 0.5 : 0, sad: forget, open: forget ? 0.3 : 0, smile: 0.4, hl: [{ r: "hippo", c: 0x3cd2ff, k: pulse(t, 6), rad: 0.5 }, { r: [-0.62, -0.38, -0.05], c: 0x3cd2ff, k: pulse(t, 6), rad: 0.5 }] }, 0.5 + Math.sin(t * 0.7) * 0.2);
    photos.forEach((p, i) => { show(p); const a = t * 0.5 + i / 6 * Math.PI * 2, fall = seg(t, Wt.esquece + i * 0.12, Wt.esquece + 0.9 + i * 0.12); p.position.set(Math.cos(a) * 2.9, 0.4 + Math.sin(a * 1.5) * 0.8 - eio(fall) * 5, Math.sin(a) * 2.0); p.rotation.set(fall * 2, -a + Math.PI / 2, fall * 3 * (i % 2 ? 1 : -1)); p.scale.setScalar(0.75 * popS(t, SH[6].t0 + 0.1 + i * 0.07)); p.userData.ph.material.opacity = forget ? (Math.sin(t * 40 + i) > 0 ? 0.3 : 0.9) : 1; });
    setCam(0, 0.8, 12.5, 0, 0, 0);
    O_(() => { text("HIPOCAMPO", 540, 280, 140, { k: popK(t, Wt.hipocampo - 0.1), fill: CY, glow: CY }); if (t > Wt.memoria - 0.1 && t < Wt.esquece) pill(t, Wt.memoria - 0.1, "CENTRAL DA MEMÓRIA", 430, WHITE, 66);
      if (forget) bubble(t, Wt.esquece, t < Wt.meio ? "AÍ EU FALEI PRA ELE QUE..." : "...", 450); if (t > Wt.frase) stamp(t, Wt.frase, "ESQUECEU", RED, 1220, 100); });
  },
  cereb(t, lt, d) {
    studio(0xff7a3a, 0x3a0a0a, 0xffd090, 0xe8c8a8, 0xffd090, 4);
    const wob = Math.sin(t * 3.1) * 0.22 + Math.sin(t * 7.3) * 0.06;
    show(ballO); ballO.position.set(wob * 1.2, 1.1, 0); ballO.rotation.set(0, 0, -wob * 3 - t); ballO.scale.setScalar(1.1);
    brainAt(wob * 1.2 + Math.sin(wob) * 1.6, 3.45 - Math.abs(wob) * 0.4, 0, 1.15, { rz: wob * 1.6, wide: true, open: 0.45, lookX: -wob * 3, hl: [{ r: "cereb", c: 0xffa03a, k: pulse(t, 7), rad: 0.55 }] }, 0.35);
    setCam(0, 3.2, 14, 0, 2.6, 0);
    O_(() => { text("CEREBELO", 540, 280, 150, { k: popK(t, Wt.cerebelo - 0.1), fill: "#ffa03a", glow: "#ffa03a" }); if (t > Wt.equilibrio - 0.1) pill(t, Wt.equilibrio - 0.1, "EQUILÍBRIO", 440, WHITE, 80); });
  },
  carro(t, lt, d) {
    studio(0x5a8aff, 0x0a1a3a, 0xd0e0ff, 0x9aa8c0, 0xffffff, 4);
    const z = lerp(4, -4, lt / d), x = Math.sin(lt * 5) * 1.6;
    show(carO); carO.position.set(x, 0, z); carO.rotation.set(0, Math.PI + Math.cos(lt * 5) * 0.6, Math.sin(lt * 5) * 0.06); carO.scale.setScalar(0.9);
    carO.userData.wheels.forEach((w) => { w.rotation.x = -t * 12; }); carBrain.set({ sleepy: true, open: 0.3, lookX: Math.sin(t * 3), red: 0.4 });
    cones.forEach((c, i) => { show(c); const cz = 3 - i * 1.7, cx = (i % 2 ? 1 : -1) * 2.2, hit = Math.abs(cz - z) < 0.8 && Math.abs(cx - x) < 1.6; c.position.set(cx, 0, cz); c.rotation.set(0, 0, hit ? 1.2 * (i % 2 ? -1 : 1) : 0); c.scale.setScalar(0.8); });
    setCam(0, 6.5, -12.5, 0, 0.8, -0.5);
    O_(() => { text("DIRIGIR CHAPADO?", 540, 290, 110, { k: popK(t, Wt.dirigir - 0.05), fill: WHITE }); if (t > Wt.pessima - 0.05) stamp(t, Wt.pessima - 0.05, "PÉSSIMA IDEIA", RED, 1220, 100); });
  },
  tempo(t, lt, d) {
    space(0x8a2aaa, 0x14041e, 0xff9ad8, 0xc08aff, 0xffd0ff, 4);
    show(clk); clk.position.set(0, 0.6, 0); clk.rotation.set(0, Math.sin(t) * 0.25, Math.sin(t * 1.3) * 0.05); clk.scale.setScalar(1.25 * popS(t, SH[9].t0, 0.35));
    const slow = lt * 0.6; clk.userData.Mi.rotation.z = -slow; clk.userData.H.rotation.z = -slow / 12 - 1;
    clk.scale.y *= 1 + 0.08 * Math.sin(t * 2.2);
    brainAt(1.6, -2.4, 1.2, 0.8, { sleepy: true, smile: 0.5, red: 0.3, lookX: -0.4, lookY: 0.6 }, -0.4);
    setCam(0, 0.2, 13, 0, -0.1, 0);
    O_(() => { text("5 MINUTOS", 540, 280, 140, { k: popK(t, Wt.cinco - 0.05), fill: WHITE }); if (t > Wt.meia - 0.1) text("PARECEM 30", 540, 450, 150, { k: popK(t, Wt.meia - 0.1), fill: YEL, rot: -0.04 }); });
  },
  larica(t, lt, d) {
    studio(0xffb03a, 0x4a1a04, 0xffe0a0, 0xe8c890, 0xffe0a0, 4);
    show(mouseO); mouseO.position.set(0, 0, 0); mouseO.rotation.set(0, 0.5 + Math.sin(t * 0.8) * 0.2, 0); mouseO.scale.setScalar(1.15);
    const sn = t > Wt.olfato - 0.3 ? Math.sin(t * 28) * 0.04 : 0; mouseO.userData.head.rotation.set(-0.15 + sn, Math.sin(t * 1.5) * 0.2, 0); mouseO.userData.nose.scale.setScalar(0.09 * (1 + (t > Wt.olfato - 0.3 ? 0.5 + 0.3 * Math.sin(t * 28) : 0)));
    food.forEach((f, i) => { show(f); const a = t * 0.7 + i / 3 * Math.PI * 2; f.position.set(Math.cos(a) * 3.0, 2.6 + Math.sin(a * 2) * 0.4, Math.sin(a) * 1.8 + 0.6); f.rotation.set(i === 2 ? -0.6 : 0.2, t * 1.2 + i, 0); f.scale.setScalar(0.62 * popS(t, Wt.larica - 0.1 + i * 0.12)); });
    if (t > Wt.olfato - 0.3) { show(rings); mouseO.updateMatrixWorld(true); const np = mouseO.userData.nose.getWorldPosition(new THREE.Vector3()); rings.children.forEach((r, i) => { const ph = (t * 1.2 + i / 5) % 1, src = food[i % 3].position; r.position.copy(src).lerp(np, ph); r.lookAt(np); r.scale.setScalar(0.5 * (1 - ph) + 0.1); r.material.opacity = Math.sin(Math.PI * ph); }); }
    setCam(0, 3.4, 13, 0, 1.6, 0);
    O_(() => { text("E A LARICA?", 540, 280, 140, { k: popK(t, Wt.larica - 0.05), fill: YEL }); if (t > Wt.ratos - 0.1) pill(t, Wt.ratos - 0.1, "TESTE EM RATOS", 430, WHITE, 64); if (t > Wt.olfato - 0.1) stamp(t, Wt.olfato - 0.1, "OLFATO TURBINADO", PINK, 1220, 84); });
  },
  placa(t, lt, d) {
    space(0xff6a3a, 0x2a0604, 0xffb070, 0xff9a5a, 0xffd090, 4);
    brainAt(0, -0.6, -4.5, 2.0, { hl: [{ r: "hypo", c: 0xff6a3a, k: pulse(t, 8), rad: 0.55 }], open: 0.4, wide: t > Wt.avesso + 0.2, lookY: 0.4 }, 0.15);
    show(signO); signO.position.set(0, 1.5, 1.5); signO.rotation.set(0, 0, 0); signO.scale.setScalar(1.15);
    signO.userData.card.rotation.y = eio(seg(t, Wt.avesso - 0.05, Wt.avesso + 0.45)) * Math.PI + (t > Wt.avesso + 0.45 ? Math.sin(t * 20) * 0.04 : 0);
    setCam(0, 1.2, 12, 0, 0.9, 0);
    O_(() => { head2(t, SH[11].t0 + 0.05, "OS NEURÔNIOS", "DO \"TÔ CHEIO\"", YEL, 260, 84, 120); if (t > Wt.avesso + 0.2) stamp(t, Wt.avesso + 0.2, "VIRAM DO AVESSO", RED, 1220, 90); });
  },
  amig(t, lt, d) {
    space(0x7a0a1a, 0x100206, 0xff3a4a, 0xff3a4a, 0xff6a6a, 4.5);
    const dart = Math.sin(t * 7) > 0 ? 1 : -1;
    brainAt(Math.sin(t * 31) * 0.03, 0, 0, 1.55, { wide: true, sad: true, open: 0.35, lookX: dart * 0.9, blush: 0, hl: [{ r: "amyg", c: 0xff2030, k: pulse(t, 10), rad: 0.42 }, { r: [-0.6, -0.42, 0.42], c: 0xff2030, k: pulse(t, 10), rad: 0.42 }] }, -0.35);
    key.intensity = 200;
    setCam(0, 0.4, 11.5, 0, 0, 0);
    O_(() => { text("AMÍGDALA", 540, 280, 150, { k: popK(t, Wt.amigdala - 0.1), fill: RED, glow: RED }); text("CENTRAL DO MEDO", 540, 430, 66, { k: popK(t, Wt.amigdala + 0.3) });
      if (t > Wt.ansiedade - 0.05) pill(t, Wt.ansiedade - 0.05, "DOSE ALTA = ANSIEDADE", 1120, WHITE, 64); if (t > Wt.paranoia - 0.05) text("PARANOIA", 540 + Math.sin(t * 50) * 6, 1270, 120, { k: popK(t, Wt.paranoia - 0.05), fill: RED, rot: Math.sin(t * 40) * 0.03 }); });
  },
  jovem(t, lt, d) {
    studio(0xffc81a, 0x5a2a04, 0xfff0a0, 0xe0c890, 0xfff0c0, 4);
    brainAt(0, 1.75, 0, 1.35, { happy: true, smile: 0.5, lookX: Math.sin(t) * 0.4 }, Math.sin(t * 0.7) * 0.3); hat.visible = true;
    cones.forEach((c, i) => { show(c); const a = i / 6 * Math.PI * 2 + 0.3; c.position.set(Math.cos(a) * 3.1, 0, Math.sin(a) * 2.0); c.rotation.set(0, 0, 0); c.scale.setScalar(0.9 * popS(t, SH[12].t0 + 0.1 + i * 0.08)); });
    setCam(0, 3.4, 15, 0, 1.7, 0);
    O_(() => {
      head2(t, SH[12].t0 + 0.05, "AGORA É SÉRIO:", "CÉREBRO EM OBRA", YEL, 250, 80, 130);
      const p = clamp(seg(t, SH[12].t0 + 0.3, Wt.anos) * 0.92 + (t > Wt.anos ? 0.08 : 0)); const bw = 640;
      g2.fillStyle = "rgba(0,0,0,0.55)"; roundRect(540 - bw / 2 - 10, 500, bw + 20, 64, 32); g2.fill(); g2.fillStyle = YEL; roundRect(540 - bw / 2, 510, Math.max(44, bw * p), 44, 22); g2.fill();
      text(t > Wt.vinte ? "PRONTO SÓ AOS ~25 ANOS" : Math.round(p * 100) + "%", 540, 620, 58, { k: popK(t, SH[12].t0 + 0.3) });
      if (t > Wt.dezoito - 0.1) stamp(t, Wt.dezoito - 0.1, "ANTES DOS 18 = MAIS RISCO", RED, 1220, 74);
    });
  },
  vicio(t, lt, d) {
    space(0x2a2a6a, 0x04040e, 0x9a9aff, 0x9a9aff, 0xd0d0ff, 3.5);
    const lit = t > Wt.tres - 0.05;
    minis.forEach((b, i) => { show(b.group); const r = Math.floor(i / 5), c = i % 5, red = lit && [1, 4, 7].includes(i);
      b.group.position.set((c - 2) * 1.55, (r ? -1.0 : 1.0) + (red ? Math.abs(Math.sin(t * 6 + i)) * 0.15 : 0), 0); b.group.rotation.set(0, 0.25 + Math.sin(t + i) * 0.15, red ? Math.sin(t * 9 + i) * 0.12 : 0); b.group.scale.setScalar(0.62 * popS(t, SH[13].t0 + i * 0.05));
      b.set({ smile: red ? -0.5 : 0.5, sad: red, blink: ((t + i * 0.37) % 2.6) < 0.1 ? 1 : 0, hl: red ? [{ r: "reward", c: 0xff3048, k: pulse(t, 8), rad: 1.2 }] : [] }); });
    setCam(0, 0.4, 16, 0, 0, 0);
    O_(() => { if (lit) { text("3", 540, 300, 220, { k: popK(t, Wt.tres - 0.05), fill: RED, glow: RED }); text("EM CADA 10", 540, 460, 90, { k: popK(t, Wt.tres + 0.25) }); } if (t > Wt.dep2 - 0.1) stamp(t, Wt.dep2 - 0.1, "DESENVOLVEM DEPENDÊNCIA", RED, 1230, 72); });
  },
  psicose(t, lt, d) {
    space(0x3a0a5a, 0x06020e, 0xb03aff, 0xb03aff, 0xff3aff, 4.5);
    const gl = Math.sin(t * 23) > 0.7 ? 1 : 0;
    brainAt(gl * 0.12, 0, 0, 1.6, { wide: true, open: 0.2, lookX: Math.sin(t * 13) * 0.7, sad: true, blush: 0, hl: [{ r: "front", c: 0xb03aff, k: pulse(t, 12), rad: 1.0 }, { r: "top", c: 0xff3aff, k: 0.6, rad: 0.8 }] }, Math.sin(t * 0.9) * 0.4);
    grade.uniforms.ca.value = 1 + gl * 5 + 2 * seg(t, Wt.psicose - 0.2, Wt.psicose);
    setCam(0, 0.4, lerp(12.5, 11, seg(lt, 0, d)), 0, 0, 0);
    O_(() => { text("MACONHA FORTE + TODO DIA", 540, 280, 70, { k: popK(t, SH[14].t0 + 0.05), fill: WHITE, box: "rgba(0,0,0,0.5)", stroke: false });
      if (t > Wt.cinco2 - 0.1) text("ATÉ 5x", 540, 450, 200, { k: popK(t, Wt.cinco2 - 0.1), fill: "#d07aff", glow: "#b03aff" });
      if (t > Wt.psicose - 0.1) stamp(t, Wt.psicose - 0.1, "MAIS RISCO DE PSICOSE", "#9a2aff", 1230, 80); });
  },
  cta(t, lt, d) {
    space(0xff50b4, 0x2a0640, 0xffd63c, 0xff9ad8, 0xffd63c, 4);
    brainAt(0, -0.2, 0, 1.55, { happy: true, smile: 0.9, wink: t > Wt.propria, lookX: 0.2, blush: 1, hl: [{ r: "front", c: 0x3cb4ff, k: 0.5 * pulse(t, 4), rad: 1.2 }] }, Math.sin(t * 1.2) * 0.25);
    show(anaK); anaK.position.set(2.0, 1.6 + Math.sin(t * 2.5) * 0.15, 1.2); anaK.rotation.set(0, -0.5, 0.3); anaK.scale.setScalar(0.5 * popS(t, Wt.propria - 0.1));
    show(hearts); hearts.children.forEach((h, i) => { const ph = (t * 0.5 + i / 8) % 1; h.position.set((hash(i) - 0.5) * 5, -1.5 + ph * 4.5, 1 + hash(i + 3)); h.rotation.set(0, Math.sin(t * 2 + i) * 0.6, 0); h.scale.setScalar(0.35 * Math.sin(Math.PI * ph) * popS(t, Wt.propria)); });
    setCam(0, 0.4, 11.5, 0, -0.1, 0);
    O_(() => { head2(t, Wt.sabia - 0.3, "SABIA QUE SEU CÉREBRO", "TEM A PRÓPRIA MACONHA?", YEL, 260, 70, 96);
      if (t > Wt.comenta - 0.2) { text("SIM", 330, 1150, 90, { k: popK(t, Wt.comenta - 0.2), box: "#46e682", fill: "#0a2a14", stroke: false }); text("NÃO", 750, 1150, 90, { k: popK(t, Wt.comenta - 0.05), box: RED, fill: WHITE, stroke: false }); stamp(t, Wt.comenta + 0.1, "COMENTA", PINK, 700, 110); } });
  },
};
