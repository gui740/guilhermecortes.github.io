import React from "react";
import { AbsoluteFill, Audio, interpolate, Easing, staticFile, useCurrentFrame } from "remotion";
import dados from "./jose_palavras.json";
import { Camelo, caminhada, Figura, Luz, misturar, POSES, viva } from "./Silhuetas";

/** "Palavra que Levanta" · José do Egito · Short 1080×1920, 55 s, 100% código (SVG). */
export const FPS = 30;
export const DURACAO = 55 * FPS;
const W = 1080;
const H = 1920;
const PRETO = "#0B0B0B";
const OURO = "#D4A24C";
const OURO_CLARO = "#F1CF85";
const BRANCO = "#F5F5F5";

type Palavra = { w: string; t: number; f: number; cena: number; ouro: boolean };
const PALAVRAS = (dados as { palavras: Palavra[] }).palavras;
const C = (dados as { cenas: number[] }).cenas; // limites das cenas, tirados da fala
const FIM_FALA = (dados as { fimFala: number }).fimFala;
const limpa = (w: string) => w.replace(/[^\wÀ-ú]/g, "").toLowerCase();
const em = (w: string, cena: number, n = 0) => PALAVRAS.filter((p) => p.cena === cena && limpa(p.w) === limpa(w))[n];

const T_PARA = PALAVRAS[0].t;
const T_SE = em("Se", 1)!.t;
const T_PEDIR = em("pedir", 2)!.t;
const T_IRMAOS = em("irmãos", 3)!.t;
const T_FLASH = em("decidiu", 5)!.f + 0.12;
const T_PALACIO = em("palácio", 5)!.t;
const T_NUM = em("Num", 5)!.t;
const T_NAO = em("não", 7)!.t;
const T_PREP = em("preparação", 7)!.t;
const T_EU = em("eu", 7)!.t;

const ease = Easing.bezier(0.45, 0, 0.25, 1);
const lin = (t: number, a: number, b: number, va: number, vb: number, e = ease) =>
  interpolate(t, [a, b], [va, vb], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

const rng = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
};

/* ---------- filtros: fusão, halo e rim light ---------- */

const GOO = "0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 28 -13";
const OFFS: Record<Luz, [number, number]> = { cima: [0, 8], esq: [8, 4], dir: [-8, 4] };
const Borda: React.FC<{ id: string; luz: Luz; goo: boolean }> = ({ id, luz, goo }) => (
  <filter id={id} x="-30%" y="-30%" width="160%" height="160%">
    {goo ? (
      <>
        <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="b" />
        <feColorMatrix in="b" values={GOO} result="A" />
      </>
    ) : (
      <feColorMatrix in="SourceAlpha" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="A" />
    )}
    <feOffset in="A" dx={OFFS[luz][0]} dy={OFFS[luz][1]} result="S" />
    <feComposite in="A" in2="S" operator="out" result="E" />
    <feFlood floodColor={OURO_CLARO} />
    <feComposite in2="E" operator="in" result="G" />
    <feGaussianBlur in="G" stdDeviation="0.8" result="Gc" />
    <feGaussianBlur in="G" stdDeviation="6" result="Gg" />
    <feMerge>
      <feMergeNode in="Gg" />
      <feMergeNode in="Gc" />
      <feMergeNode in="Gc" />
    </feMerge>
  </filter>
);

const Defs: React.FC = () => (
  <defs>
    <filter id="goo" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="b" />
      <feColorMatrix in="b" values={GOO} />
    </filter>
    <filter id="halo" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="b" />
      <feColorMatrix in="b" values={GOO} result="A" />
      <feMorphology in="A" operator="dilate" radius="3" result="D" />
      <feGaussianBlur in="D" stdDeviation="18" result="Bl" />
      <feFlood floodColor={OURO} floodOpacity="0.5" />
      <feComposite in2="Bl" operator="in" />
    </filter>
    <filter id="haloArq" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="16" result="Bl" />
      <feFlood floodColor={OURO} floodOpacity="0.4" />
      <feComposite in2="Bl" operator="in" />
    </filter>
    {(["cima", "esq", "dir"] as Luz[]).map((l) => (
      <React.Fragment key={l}>
        <Borda id={`borda-${l}`} luz={l} goo />
        <Borda id={`arq-${l}`} luz={l} goo={false} />
      </React.Fragment>
    ))}
    <filter id="blur18" x="-50%" y="-20%" width="200%" height="140%">
      <feGaussianBlur stdDeviation="18" />
    </filter>
    <filter id="blur6">
      <feGaussianBlur stdDeviation="6" />
    </filter>
    <filter id="fumaca" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="60" />
    </filter>
    <linearGradient id="feixe" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={OURO_CLARO} stopOpacity="0.85" />
      <stop offset="0.55" stopColor={OURO} stopOpacity="0.32" />
      <stop offset="1" stopColor={OURO} stopOpacity="0" />
    </linearGradient>
    <radialGradient id="poca">
      <stop offset="0" stopColor={OURO} stopOpacity="0.55" />
      <stop offset="1" stopColor={OURO} stopOpacity="0" />
    </radialGradient>
    <radialGradient id="cisco">
      <stop offset="0" stopColor="#FFE6A8" stopOpacity="1" />
      <stop offset="0.35" stopColor={OURO_CLARO} stopOpacity="0.7" />
      <stop offset="1" stopColor={OURO} stopOpacity="0" />
    </radialGradient>
    <radialGradient id="explosao">
      <stop offset="0" stopColor="#FFF3D1" stopOpacity="1" />
      <stop offset="0.25" stopColor={OURO_CLARO} stopOpacity="0.85" />
      <stop offset="0.6" stopColor={OURO} stopOpacity="0.3" />
      <stop offset="1" stopColor={OURO} stopOpacity="0" />
    </radialGradient>
    <radialGradient id="vinheta" cx="0.5" cy="0.45" r="0.75">
      <stop offset="0.55" stopColor="#000" stopOpacity="0" />
      <stop offset="1" stopColor="#000" stopOpacity="0.85" />
    </radialGradient>
    <linearGradient id="ceuDeserto" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#060504" />
      <stop offset="0.5" stopColor="#1C1308" />
      <stop offset="0.64" stopColor="#5A3D17" />
      <stop offset="0.7" stopColor="#120C06" />
    </linearGradient>
    <linearGradient id="ceuPalacio" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#070604" />
      <stop offset="0.45" stopColor="#2A1C0B" />
      <stop offset="0.62" stopColor="#6B4A1C" />
      <stop offset="0.7" stopColor="#1A1209" />
    </linearGradient>
  </defs>
);

/** Arquitetura com rim light sem fusão (cantos retos). */
const Arq: React.FC<{ luz?: Luz; rim?: number; children: React.ReactNode }> = ({ luz = "cima", rim = 1, children }) => (
  <>
    <g filter="url(#haloArq)" opacity={rim}>
      {children}
    </g>
    {children}
    <g filter={`url(#arq-${luz})`} opacity={rim}>
      {children}
    </g>
  </>
);

/* ---------- luz, fumaça e poeira ---------- */

const Feixe: React.FC<{ x: number; topo?: number; base: number; l0?: number; l1?: number; i: number; t: number }> = ({ x, topo = -60, base, l0 = 70, l1 = 330, i, t }) => {
  if (i <= 0.001) return null;
  const tremor = 1 + Math.sin(t * 7.3) * 0.025 + Math.sin(t * 2.1) * 0.03;
  const poly = (a: number, b: number) => `${x - a},${topo} ${x + a},${topo} ${x + b},${base} ${x - b},${base}`;
  return (
    <g style={{ mixBlendMode: "screen" }} opacity={Math.min(1.5, i * tremor)}>
      <polygon points={poly(l0 * 1.6, l1 * 1.35)} fill="url(#feixe)" filter="url(#blur18)" opacity={0.45} />
      <polygon points={poly(l0, l1)} fill="url(#feixe)" filter="url(#blur18)" opacity={0.8} />
      <polygon points={poly(l0 * 0.35, l1 * 0.4)} fill="url(#feixe)" filter="url(#blur6)" opacity={0.55} />
      {[0, 1, 2, 3].map((k) => {
        const o = 0.12 + 0.1 * Math.sin(t * (0.7 + k * 0.31) + k * 2);
        const sx = (k - 1.5) * l0 * 0.5;
        const sb = (k - 1.5) * l1 * 0.5;
        return (
          <polygon key={k} points={`${x + sx - 6},${topo} ${x + sx + 6},${topo} ${x + sb + 22},${base} ${x + sb - 22},${base}`} fill="url(#feixe)" opacity={Math.max(0, o)} filter="url(#blur6)" />
        );
      })}
      <ellipse cx={x} cy={base} rx={l1 * 1.25} ry={l1 * 0.22} fill="url(#poca)" />
    </g>
  );
};

const NUVENS = (() => {
  const r = rng(7);
  return Array.from({ length: 9 }, () => ({ x: r() * W, y: 300 + r() * 1400, rx: 260 + r() * 260, ry: 110 + r() * 120, v: (r() - 0.5) * 40, f: r() * 6 }));
})();
const Fumaca: React.FC<{ t: number; i?: number; cor?: string }> = ({ t, i = 1, cor = "#8A7B66" }) => (
  <g filter="url(#fumaca)" opacity={0.17 * i}>
    {NUVENS.map((n, k) => {
      const x = ((n.x + n.v * t + W * 3) % (W + 900)) - 450;
      const y = n.y + Math.sin(t * 0.25 + n.f) * 60;
      return <ellipse key={k} cx={x} cy={y} rx={n.rx} ry={n.ry} fill={cor} opacity={0.5 + 0.5 * Math.sin(t * 0.3 + n.f)} />;
    })}
  </g>
);

const CISCOS = (() => {
  const r = rng(42);
  return Array.from({ length: 95 }, () => ({ x: r() * W, y: r() * H, v: 10 + r() * 26, a: 20 + r() * 50, f: r() * 6.28, s: 1.5 + r() * 4.5, p: 0.4 + r() * 1.6 }));
})();
const Poeira: React.FC<{ t: number; i?: number }> = ({ t, i = 1 }) => (
  <g style={{ mixBlendMode: "screen" }}>
    {CISCOS.map((c, k) => {
      const y = (((c.y - c.v * t) % H) + H) % H;
      const x = c.x + Math.sin(t * 0.4 * c.p + c.f) * c.a;
      const o = (0.35 + 0.65 * Math.abs(Math.sin(t * c.p + c.f))) * i;
      return <circle key={k} cx={x} cy={y} r={c.s * 2.6} fill="url(#cisco)" opacity={Math.min(1, o)} />;
    })}
  </g>
);

const Chao: React.FC<{ y: number; brilho?: number }> = ({ y, brilho = 1 }) => (
  <g>
    <rect x={-200} y={y} width={W + 400} height={H} fill="#050505" />
    <rect x={-200} y={y - 1} width={W + 400} height={3} fill={OURO} opacity={0.22 * brilho} filter="url(#blur6)" />
  </g>
);

/** Câmera: push-in contínuo em torno de um ponto + flutuação de mão. */
const Cam: React.FC<{ t: number; a: number; b: number; z: [number, number]; cx?: number; cy?: number; dy?: [number, number]; children: React.ReactNode }> = ({
  t,
  a,
  b,
  z,
  cx = 540,
  cy = 1100,
  dy = [0, 0],
  children,
}) => {
  const k = lin(t, a, b, 0, 1, Easing.linear);
  const s = z[0] + (z[1] - z[0]) * k;
  const fx = Math.sin(t * 0.7) * 5 + Math.sin(t * 1.9) * 2;
  const fy = Math.cos(t * 0.6) * 4 + Math.sin(t * 1.4) * 2 + dy[0] + (dy[1] - dy[0]) * k;
  return <g transform={`translate(${cx + fx},${cy + fy}) scale(${s}) translate(${-cx},${-cy})`}>{children}</g>;
};

/* ---------- cenas ---------- */

const Cena1: React.FC<{ t: number }> = ({ t }) => {
  const a = T_PARA - 0.04; // feixe bate junto com o "Para"
  const liga = t < a ? 0 : t < a + 0.06 ? 1.6 : t < a + 0.1 ? 0.35 : t < a + 0.16 ? 1.5 : lin(t, a + 0.16, a + 0.9, 1.5, 1.05);
  return (
    <Cam t={t} a={0} b={C[1]} z={[1.0, 1.12]} cy={1250}>
      <Fumaca t={t} i={liga * 0.9} />
      <Chao y={1330} brilho={liga} />
      <Feixe x={540} base={1330} i={liga} t={t} l1={320} />
      <Poeira t={t} i={liga * 0.85} />
    </Cam>
  );
};

const Ajoelhado: React.FC<{ t: number; luz: number; pose: ReturnType<typeof misturar> }> = ({ t, luz, pose }) => (
  <>
    <Fumaca t={t} i={0.85} />
    <Chao y={1300} brilho={luz} />
    <Feixe x={540} base={1300} i={luz} t={t} l1={270} />
    <Figura pose={pose} x={505} chao={1300} t={t} s={1.15} rim={Math.min(1, 0.3 + luz * 0.75)} />
  </>
);

const Cena2: React.FC<{ t: number }> = ({ t }) => {
  const luz = lin(t, C[1], C[2], 1.0, 0.3) * (t > T_PEDIR ? 1 - 0.12 * Math.max(0, Math.sin(t * 13)) : 1);
  const pose = viva(misturar(POSES.orando, POSES.abatido, lin(t, T_PEDIR - 0.6, T_PEDIR + 1.4, 0, 1)), t);
  return (
    <Cam t={t} a={C[1]} b={C[2]} z={[1.0, 1.14]} cy={1150}>
      <Ajoelhado t={t} luz={luz} pose={pose} />
      <Poeira t={t} i={0.35 + luz * 0.5} />
    </Cam>
  );
};

const duna = (y: number, amp: number, f: number, fase: number) => {
  let d = `M-200,${H} L-200,${y}`;
  for (let x = -200; x <= W + 200; x += 30) d += ` L${x},${(y - amp * Math.sin(x * f + fase) - amp * 0.4 * Math.sin(x * f * 2.3 + fase * 1.7)).toFixed(1)}`;
  return d + ` L${W + 200},${H} Z`;
};

const Cena3: React.FC<{ t: number }> = ({ t }) => {
  const k = t - C[2];
  const CH = 1290;
  const POCO = 420;
  const sobe = lin(k, 0.15, 1.9, 0, 1);
  // caravana no fundo: a cauda passa pelo poço logo depois de "irmãos"
  const kp = T_IRMAOS - C[2] + 0.2;
  const x0 = 1180;
  const v = (x0 + 230 + 170 - (POCO + 30)) / Math.max(1, kp - 0.3);
  const cx0 = x0 - v * Math.max(0, k - 0.3);
  const camelos = [cx0, cx0 + 230];
  const caudaX = camelos[1] + 170;
  const pegou = lin(k, kp - 0.7, kp, 0, 1);
  const andando = pegou > 0.02;
  const jx = interpolate(pegou, [0, 1], [POCO + 70, caudaX]);
  const fase = (t * v) / 80;
  const pan = lin(k, 0, C[3] - C[2], 30, -50, Easing.linear);
  const corda = sobe < 1 ? 1 : lin(k, 1.9, 2.3, 1, 0);
  return (
    <Cam t={t} a={C[2]} b={C[3]} z={[1.02, 1.1]} cy={1150}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#ceuDeserto)" />
      <circle cx={760 + pan * 0.1} cy={1130} r={150} fill="url(#explosao)" opacity={0.55} />
      <g transform={`translate(${pan * 0.3},0)`}>
        <path d={duna(1170, 40, 0.004, 1)} fill="#0C0906" />
        <path d={duna(1228, 34, 0.006, 3)} fill="#070504" />
      </g>
      <Fumaca t={t} i={0.55} cor="#7A5A2A" />
      <g transform={`translate(${pan * 0.6},0)`}>
        {camelos.map((x, i) => (
          <Camelo key={i} x={x} chao={CH - 72} fase={fase + i * 1.3} t={t} s={0.6} dir={-1} rim={0.75} luz="dir" />
        ))}
        {andando && <path d={`M${jx - 18},${CH - 205} Q${(jx + camelos[1]) / 2},${CH - 150} ${camelos[1] + 80},${CH - 225}`} stroke="#000" strokeWidth={4} fill="none" opacity={pegou} />}
      </g>
      <g transform={`translate(${pan},0)`}>
        <path d={duna(1290, 16, 0.005, 5)} fill="#030303" />
        <rect x={-200} y={CH} width={W + 400} height={H} fill="#030303" />
        {/* José sobe do poço puxado pela corda */}
        {!andando && <Figura pose={viva(POSES.maos_cima, t)} x={POCO + 10 + sobe * 60} chao={CH - 20 + (1 - sobe) * 300} t={t} s={0.8} rim={0.95} luz="dir" />}
        <Arq luz="dir" rim={0.8}>
          <rect x={POCO - 95} y={CH - 112} width={190} height={120} rx={8} fill="#000" />
          <ellipse cx={POCO} cy={CH - 112} rx={105} ry={22} fill="#000" />
          <path d={`M${POCO - 85},${CH - 112} L${POCO - 85},${CH - 245} M${POCO + 85},${CH - 112} L${POCO + 85},${CH - 245} M${POCO - 100},${CH - 245} L${POCO + 100},${CH - 245}`} stroke="#000" strokeWidth={16} strokeLinecap="round" />
        </Arq>
        {corda > 0 && !andando && (
          <path d={`M${POCO - 175},${CH - 330} Q${POCO - 60},${CH - 250 - sobe * 60} ${POCO + 10 + sobe * 60},${CH - 290 - sobe * 120}`} stroke="#000" strokeWidth={6} fill="none" opacity={corda} />
        )}
        <Figura pose={viva(misturar(POSES.puxando, POSES.apontando, lin(k, 1.9, 2.6, 0, 1)), t + 1)} x={POCO - 230} chao={CH} t={t + 1} s={0.84} rim={0.85} luz="dir" />
        <Figura pose={viva(POSES.cruzado, t + 2)} x={POCO + 280} chao={CH + 4} t={t + 2} s={0.86} dir={-1} rim={0.85} luz="dir" />
        {andando && <Figura pose={caminhada(fase, true)} x={jx + pan * -0.4} chao={interpolate(pegou, [0, 1], [CH - 20, CH - 72])} t={t} s={interpolate(pegou, [0, 1], [0.8, 0.6])} dir={-1} rim={0.9} luz="dir" />}
      </g>
      <Poeira t={t} i={0.55} />
    </Cam>
  );
};

const PAREDE_PEDRAS = (() => {
  const r = rng(3);
  const out: { x: number; y: number; w: number }[] = [];
  for (let y = 60; y < 1320; y += 95) {
    let x = -120 - r() * 120;
    while (x < W + 120) {
      const w = 140 + r() * 120;
      out.push({ x, y, w });
      x += w;
    }
  }
  return out;
})();

const Tracos: React.FC<{ n: number; t: number }> = ({ n, t }) => {
  const els: React.ReactNode[] = [];
  const r = rng(11);
  for (let i = 0; i < n; i++) {
    const g = Math.floor(i / 5);
    const m = i % 5;
    const gx = 90 + (g % 6) * 84;
    const gy = 540 + Math.floor(g / 6) * 94;
    const j = (r() - 0.5) * 6;
    const novo = i === n - 1 ? 1 + 0.6 * Math.max(0, 1 - ((t * 9) % 1)) : 1;
    els.push(
      m < 4 ? (
        <line key={i} x1={gx + m * 13 + j} y1={gy} x2={gx + m * 13 - j} y2={gy + 58} stroke="#E2CFA6" strokeWidth={7} strokeLinecap="round" opacity={0.72 * novo} />
      ) : (
        <line key={i} x1={gx - 8} y1={gy + 48} x2={gx + 52} y2={gy + 8} stroke="#E2CFA6" strokeWidth={7} strokeLinecap="round" opacity={0.72 * novo} />
      ),
    );
  }
  return <g>{els}</g>;
};

const Prisao: React.FC<{ t: number; abre: number; luzExtra: number }> = ({ t, abre, luzExtra }) => {
  const CH = 1290;
  const n = Math.floor(interpolate(t, [C[3] + 0.4, T_FLASH - 0.4], [1, 150], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) }));
  const barras = Array.from({ length: 11 }, (_, i) => -110 + i * 128);
  const sobe = -abre * 1700;
  const balanca = Math.sin(t * 1.1) * 4;
  const grade = (
    <>
      {barras.map((x) => (
        <rect key={x} x={x} y={-200} width={26} height={H + 400} fill="#000" />
      ))}
      <rect x={-200} y={560} width={W + 400} height={30} fill="#000" />
      <rect x={-200} y={1500} width={W + 400} height={30} fill="#000" />
    </>
  );
  return (
    <>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#100D0B" />
      {PAREDE_PEDRAS.map((p, i) => (
        <rect key={i} x={p.x + 3} y={p.y + 3} width={p.w - 6} height={89} rx={6} fill="#17130F" />
      ))}
      <Tracos n={n} t={t} />
      <rect x={740} y={380} width={150} height={110} fill={OURO_CLARO} opacity={0.9} />
      <rect x={740} y={380} width={150} height={110} fill={OURO_CLARO} filter="url(#blur18)" />
      {[778, 815, 852].map((x) => (
        <rect key={x} x={x - 5} y={380} width={10} height={110} fill="#000" />
      ))}
      <Fumaca t={t} i={0.6} />
      <Chao y={CH} brilho={0.6} />
      <g style={{ mixBlendMode: "screen" }} opacity={(0.85 + 0.08 * Math.sin(t * 3)) * (1 + luzExtra)}>
        <polygon points={`740,380 890,490 720,${CH + 30} 250,${CH + 30}`} fill="url(#feixe)" filter="url(#blur18)" />
        <ellipse cx={480} cy={CH + 10} rx={270} ry={40} fill="url(#poca)" />
      </g>
      <Figura pose={viva({ ...POSES.sentado, tronco: POSES.sentado.tronco + balanca }, t, 0.6)} x={450} chao={CH} t={t} s={1.08} rim={0.95} luz="dir" />
      <g transform={`translate(0,${sobe})`}>
        <Arq luz="dir" rim={0.75}>
          {grade}
        </Arq>
      </g>
      <Poeira t={t} i={0.5} />
    </>
  );
};

const Coluna: React.FC<{ x: number; topo: number; base: number; l?: number }> = ({ x, topo, base, l = 66 }) => (
  <g>
    <rect x={x - l / 2} y={topo + 40} width={l} height={base - topo - 40} fill="#000" />
    <path d={`M${x - l / 2},${topo + 44} L${x - l * 0.95},${topo} L${x + l * 0.95},${topo} L${x + l / 2},${topo + 44} Z`} fill="#000" />
    <rect x={x - l * 0.7} y={base - 20} width={l * 1.4} height={20} fill="#000" />
  </g>
);

const Palacio: React.FC<{ t: number }> = ({ t }) => {
  const k = t - T_FLASH;
  const cam = lin(t, T_FLASH + 0.1, T_PALACIO + 0.3, -700, 0, Easing.bezier(0.33, 0, 0.2, 1));
  const CH = 1300;
  const expl = lin(k, 0, 1.2, 0.5, 1) * (1 + 0.06 * Math.sin(t * 4));
  const raios = Array.from({ length: 14 }, (_, i) => i * (360 / 14) + t * 7);
  const pose = viva(misturar(POSES.de_pe, POSES.bracos_abertos, lin(t, T_NUM - 1.0, T_NUM + 0.2, 0, 1)), t);
  return (
    <g transform={`translate(0,${cam})`}>
      <rect x={-200} y={-900} width={W + 400} height={H + 1800} fill="url(#ceuPalacio)" />
      <rect x={-200} y={-900} width={W + 400} height={900} fill="#070604" />
      <Arq rim={0.6}>
        <polygon points={`-160,1180 160,800 480,1180`} fill="#0B0805" />
        <polygon points={`640,1180 940,830 1240,1180`} fill="#0B0805" />
      </Arq>
      <Fumaca t={t} i={0.6} cor="#9A7A3E" />
      <g style={{ mixBlendMode: "screen" }} opacity={expl}>
        {raios.map((a, i) => (
          <polygon
            key={i}
            points={`540,1000 ${540 + Math.cos(((a - 2.2) * Math.PI) / 180) * 1500},${1000 + Math.sin(((a - 2.2) * Math.PI) / 180) * 1500} ${540 + Math.cos(((a + 2.2) * Math.PI) / 180) * 1500},${1000 + Math.sin(((a + 2.2) * Math.PI) / 180) * 1500}`}
            fill={OURO}
            opacity={0.16 + 0.08 * Math.sin(t * 2 + i)}
            filter="url(#blur6)"
          />
        ))}
        <circle cx={540} cy={1010} r={540} fill="url(#explosao)" />
      </g>
      <Arq rim={0.8}>
        <rect x={60} y={720} width={960} height={70} fill="#000" />
        <rect x={30} y={695} width={1020} height={34} fill="#000" />
        {[150, 300, 450, 630, 780, 930].map((x) => (
          <Coluna key={x} x={x} topo={790} base={CH - 60} />
        ))}
        <rect x={20} y={CH - 60} width={1040} height={20} fill="#000" />
        <rect x={-20} y={CH - 40} width={1120} height={20} fill="#000" />
        <rect x={-60} y={CH - 20} width={1200} height={20} fill="#000" />
        <rect x={-200} y={CH} width={W + 400} height={H} fill="#000" />
      </Arq>
      <Figura pose={pose} x={540} chao={CH} t={t} s={0.72} rim={1} />
    </g>
  );
};

const Cena45: React.FC<{ t: number }> = ({ t }) => {
  if (t < T_FLASH + 0.3) {
    const abre = lin(t, T_FLASH - 0.15, T_FLASH + 0.3, 0, 0.4, Easing.in(Easing.quad));
    const luz = lin(t, T_FLASH - 0.6, T_FLASH + 0.25, 0, 2.6);
    return (
      <Cam t={t} a={C[3]} b={T_FLASH} z={[1.0, 1.12]} cx={470} cy={1150}>
        <Prisao t={t} abre={abre} luzExtra={luz} />
      </Cam>
    );
  }
  return (
    <Cam t={t} a={T_FLASH} b={C[5]} z={[1.0, 1.05]} cy={1050}>
      <Palacio t={t} />
      <Poeira t={t} i={1} />
    </Cam>
  );
};

const VERSOS = ["Vocês planejaram", "o mal contra mim,", "mas Deus o tornou", "em bem."];
const V6 = PALAVRAS.filter((p) => p.cena === 6);
const VERSO_EM = [0, 2, 6, 10].map((i) => V6[i].t);
const T_REF = V6[12].t;

const Cena6: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Cam t={t} a={C[5]} b={C[6]} z={[1.0, 1.06]} cy={960}>
      <Fumaca t={t} i={1.4} />
      <Feixe x={540} base={1500} i={0.4} t={t} l0={120} l1={520} />
      <Poeira t={t} i={0.9} />
    </Cam>
    <foreignObject x={0} y={0} width={W} height={H}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        {VERSOS.map((v, i) => {
          const o = lin(t - VERSO_EM[i] + 0.15, 0, 0.75, 0, 1);
          return (
            <div
              key={i}
              style={{
                fontFamily: "'Cormorant Garamond', Georgia, serif",
                fontWeight: 600,
                fontSize: 108,
                lineHeight: 1.12,
                color: OURO_CLARO,
                opacity: o,
                transform: `translateY(${(1 - o) * 26}px) scale(${1 + (t - VERSO_EM[i]) * 0.004})`,
                filter: `blur(${(1 - o) * 10}px)`,
                textShadow: "0 0 28px rgba(212,162,76,0.55), 0 0 6px rgba(212,162,76,0.6)",
              }}
            >
              {v}
            </div>
          );
        })}
        <div style={{ height: 50 }} />
        <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontWeight: 600, fontSize: 54, letterSpacing: 8, color: BRANCO, opacity: lin(t - T_REF, 0, 0.8, 0, 0.9), textTransform: "uppercase" }}>
          — Gênesis 50:20
        </div>
      </div>
    </foreignObject>
  </>
);

const Cena7: React.FC<{ t: number }> = ({ t }) => {
  const luz = lin(t, C[6], T_PREP + 0.5, 0.55, 1.5);
  const levanta = lin(t, T_NAO - 0.2, T_PREP + 0.6, 0, 1, Easing.bezier(0.5, 0, 0.3, 1));
  const ergue = lin(t, T_EU - 0.5, T_EU + 0.9, 0, 1);
  const pose = viva(misturar(misturar(POSES.orando, POSES.de_pe, levanta), POSES.erguendo, ergue), t, 0.7);
  const fim = lin(t, FIM_FALA, 55, 0, 1, Easing.linear);
  const raios = Array.from({ length: 12 }, (_, i) => i * 30 + t * 5);
  return (
    <Cam t={t} a={C[6]} b={55} z={[1.08, 0.96]} cy={1150}>
      <g style={{ mixBlendMode: "screen" }} opacity={ergue * 0.9}>
        {raios.map((a, i) => (
          <polygon
            key={i}
            points={`540,700 ${540 + Math.cos(((a - 2) * Math.PI) / 180) * 1500},${700 + Math.sin(((a - 2) * Math.PI) / 180) * 1500} ${540 + Math.cos(((a + 2) * Math.PI) / 180) * 1500},${700 + Math.sin(((a + 2) * Math.PI) / 180) * 1500}`}
            fill={OURO}
            opacity={0.1 + 0.06 * Math.sin(t * 2 + i)}
            filter="url(#blur6)"
          />
        ))}
      </g>
      <Ajoelhado t={t} luz={luz + fim * 0.2} pose={pose} />
      <Poeira t={t} i={0.6 + luz * 0.4} />
    </Cam>
  );
};

/* ---------- legenda palavra a palavra ---------- */

type Pagina = Palavra[];
const PAGINAS: Pagina[] = (() => {
  const out: Pagina[] = [];
  let cur: Pagina = [];
  const ws = PALAVRAS.filter((p, i) => p.cena !== 6 && i > 0); // "Para." é o gancho gigante
  ws.forEach((p, i) => {
    cur.push(p);
    const prox = ws[i + 1];
    const fimFrase = /[.,:!?…]$/.test(p.w);
    const dentroOuro = p.ouro && prox?.ouro && prox.cena === p.cena;
    const chars = cur.map((c) => c.w).join(" ").length;
    if (!prox || prox.cena !== p.cena || fimFrase || (!dentroOuro && (cur.length >= 3 || chars >= 15))) {
      out.push(cur);
      cur = [];
    }
  });
  return out;
})();

const Legenda: React.FC<{ t: number }> = ({ t }) => {
  const i = PAGINAS.findIndex((pg, k) => {
    const prox = PAGINAS[k + 1];
    const fim = !prox ? 55 : Math.min(prox[0].t - 0.05, pg[pg.length - 1].f + 0.8);
    return t >= pg[0].t - 0.05 && t < fim;
  });
  if (i < 0) return null;
  const pg = PAGINAS[i];
  const ultima = i === PAGINAS.length - 1;
  const pulso = ultima ? 1 + 0.03 * Math.sin((t - pg[0].t) * 4) : 1;
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 1330, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 26px", transform: `scale(${pulso})` }}>
      {pg.map((p, k) => {
        const d = t - p.t;
        const txt = p.w.replace(/[,.:;…]+$/, "").toUpperCase();
        if (d < -0.06)
          return (
            <span key={k} style={{ visibility: "hidden", fontFamily: "Anton", fontSize: 120, lineHeight: 1.18 }}>
              {txt}
            </span>
          );
        const sc = interpolate(d, [0, 0.07, 0.16], [0.5, 1.15, 1], { extrapolateRight: "clamp" });
        return (
          <span
            key={k}
            style={{
              fontFamily: "Anton, 'Bebas Neue', sans-serif",
              fontSize: 120,
              lineHeight: 1.18,
              color: p.ouro ? OURO : BRANCO,
              transform: `scale(${sc})`,
              display: "inline-block",
              opacity: interpolate(d, [0, 0.05], [0, 1], { extrapolateRight: "clamp" }),
              textShadow: p.ouro ? "0 0 28px rgba(212,162,76,0.7), 0 6px 18px rgba(0,0,0,0.9)" : "0 6px 18px rgba(0,0,0,0.95), 0 0 3px #000",
            }}
          >
            {txt}
          </span>
        );
      })}
    </div>
  );
};

/** Gancho: "PARA." gigante bate na tela junto com o feixe. */
const Gancho: React.FC<{ t: number }> = ({ t }) => {
  const d = t - T_PARA;
  if (d < -0.02 || t > T_SE + 0.25) return null;
  const sc = interpolate(d, [0, 0.09, 0.2], [2.6, 0.94, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sai = lin(t, T_SE - 0.1, T_SE + 0.25, 1, 0);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 640,
        textAlign: "center",
        fontFamily: "Anton",
        fontSize: 330,
        color: OURO,
        opacity: sai,
        transform: `scale(${sc * (1 + (1 - sai) * 0.15)})`,
        textShadow: "0 0 60px rgba(212,162,76,0.75), 0 10px 30px rgba(0,0,0,0.9)",
        letterSpacing: 6,
      }}
    >
      PARA.
    </div>
  );
};

/* ---------- transições ---------- */

const mergulho = (t: number, c: number, d = 0.3) => Math.max(0, 1 - Math.abs(t - c) / d) ** 0.8;
const Varredura: React.FC<{ t: number; c: number }> = ({ t, c }) => {
  const k = (t - (c - 0.35)) / 0.7;
  if (k < 0 || k > 1) return null;
  const x = -500 + k * (W + 1000);
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }}>
      <defs>
        <linearGradient id="varre" x1="0" x2="1">
          <stop offset="0" stopColor={OURO} stopOpacity="0" />
          <stop offset="0.45" stopColor={OURO_CLARO} stopOpacity="0.95" />
          <stop offset="0.5" stopColor="#FFF6DE" stopOpacity="1" />
          <stop offset="0.55" stopColor={OURO_CLARO} stopOpacity="0.95" />
          <stop offset="1" stopColor={OURO} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`${x - 260},-100 ${x + 260},-100 ${x + 60},${H + 100} ${x - 460},${H + 100}`} fill="url(#varre)" />
    </svg>
  );
};

/** Tremida de impacto (decai em 0,4 s). */
const tremida = (t: number) => {
  let s = 0;
  for (const [ti, a] of [
    [T_PARA, 22],
    [T_FLASH + 0.3, 26],
  ] as [number, number][]) {
    const d = t - ti;
    if (d >= 0 && d < 0.45) s += a * (1 - d / 0.45) ** 2;
  }
  return [Math.sin(t * 91) * s, Math.cos(t * 77) * s];
};

/* ---------- vídeo ---------- */

export const JoseShort: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const cena = Math.max(0, C.findIndex((c, i) => t >= c && t < C[i + 1]));
  let palco: React.ReactNode;
  if (cena === 0) palco = <Cena1 t={t} />;
  else if (cena === 1) palco = <Cena2 t={t} />;
  else if (cena === 2) palco = <Cena3 t={t} />;
  else if (cena === 3)
    palco = (
      <Cam t={t} a={C[3]} b={T_FLASH} z={[1.0, 1.12]} cx={470} cy={1150}>
        <Prisao t={t} abre={0} luzExtra={0} />
      </Cam>
    );
  else if (cena === 4) palco = <Cena45 t={t} />;
  else if (cena === 5) palco = <Cena6 t={t} />;
  else palco = <Cena7 t={t} />;

  const preto = Math.max(mergulho(t, C[1]), mergulho(t, C[3]), mergulho(t, C[5], 0.4), lin(t, 54.55, 55, 0, 1, Easing.linear));
  const flash = Math.max(0, 1 - Math.abs(t - (T_FLASH + 0.3)) / 0.38) ** 1.6;
  const marca = lin(t, FIM_FALA + 0.2, FIM_FALA + 0.9, 0, 1);
  const [sx, sy] = tremida(t);

  return (
    <AbsoluteFill style={{ background: PRETO }}>
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px)` }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
          <Defs />
          <rect width={W} height={H} fill={PRETO} />
          {palco}
          <rect width={W} height={H} fill="url(#vinheta)" />
        </svg>
        <Gancho t={t} />
      </AbsoluteFill>
      <Varredura t={t} c={C[2]} />
      <Varredura t={t} c={C[6]} />
      <AbsoluteFill style={{ background: "#FFD98A", opacity: flash, mixBlendMode: "screen" }} />
      <Legenda t={t} />
      <div style={{ position: "absolute", top: 330, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: marca, transform: `translateY(${(1 - marca) * 24}px)` }}>
        <div style={{ width: 120 * marca, height: 3, background: OURO, boxShadow: `0 0 16px ${OURO}` }} />
        <div style={{ fontFamily: "Anton", fontSize: 70, letterSpacing: 12, color: OURO, textShadow: "0 0 26px rgba(212,162,76,0.65)", margin: "18px 0" }}>PALAVRA QUE LEVANTA</div>
        <div style={{ width: 120 * marca, height: 3, background: OURO, boxShadow: `0 0 16px ${OURO}` }} />
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: preto }} />
      <Audio src={staticFile("palavra/jose/mix.wav")} />
    </AbsoluteFill>
  );
};

/* ---------- capa do Short (1080×1920) ---------- */
export const CapaJose: React.FC = () => {
  const t = 3.2;
  const raios = Array.from({ length: 12 }, (_, i) => i * 30 + 8);
  return (
    <AbsoluteFill style={{ background: PRETO }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <Defs />
        <rect width={W} height={H} fill={PRETO} />
        <g transform="translate(0,170)">
          <g style={{ mixBlendMode: "screen" }} opacity={0.75}>
            {raios.map((a, i) => (
              <polygon
                key={i}
                points={`540,620 ${540 + Math.cos(((a - 2) * Math.PI) / 180) * 1500},${620 + Math.sin(((a - 2) * Math.PI) / 180) * 1500} ${540 + Math.cos(((a + 2) * Math.PI) / 180) * 1500},${620 + Math.sin(((a + 2) * Math.PI) / 180) * 1500}`}
                fill={OURO}
                opacity={0.12}
                filter="url(#blur6)"
              />
            ))}
          </g>
          <Fumaca t={t} i={1} />
          <Chao y={1300} brilho={1.3} />
          <Feixe x={540} topo={-420} base={1300} l0={50} i={1.35} t={t} l1={290} />
          <Figura pose={POSES.orando} x={505} chao={1300} t={t} s={1.15} rim={1} />
          <Poeira t={t} i={1} />
        </g>
        <rect width={W} height={H} fill="url(#vinheta)" />
      </svg>
      <div style={{ position: "absolute", top: 330, left: 60, right: 60, textAlign: "center", fontFamily: "Anton", lineHeight: 1.02 }}>
        <div style={{ fontSize: 132, color: BRANCO, textShadow: "0 8px 24px rgba(0,0,0,0.95)" }}>O CÉU FICOU</div>
        <div style={{ fontSize: 132, color: BRANCO, textShadow: "0 8px 24px rgba(0,0,0,0.95)" }}>
          EM <span style={{ color: OURO, textShadow: "0 0 34px rgba(212,162,76,0.8), 0 8px 24px rgba(0,0,0,0.9)" }}>SILÊNCIO?</span>
        </div>
      </div>
      <div style={{ position: "absolute", top: 1560, left: 60, right: 60, textAlign: "center" }}>
        <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontWeight: 600, fontSize: 70, color: OURO_CLARO, textShadow: "0 0 24px rgba(212,162,76,0.6)" }}>
          Deus não esqueceu de você
        </div>
        <div style={{ fontFamily: "Anton", fontSize: 38, letterSpacing: 10, color: OURO, marginTop: 26, opacity: 0.9 }}>PALAVRA QUE LEVANTA</div>
      </div>
    </AbsoluteFill>
  );
};
