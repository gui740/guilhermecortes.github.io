import React from "react";

/** Silhuetas de teatro de sombras, 100% código.
 *  Um esqueleto articulado gera peças pretas (corpo, manto, véu, mangas) que o filtro "goo"
 *  funde num contorno único e orgânico; por cima, uma lâmina fina de luz dourada na borda
 *  virada para a fonte (rim light) e um halo suave que separa a figura do fundo preto.
 *  Ângulos em graus. Membros: 0 = para baixo, 90 = para a frente (+x), 180 = para cima.
 *  Tronco/cabeça: 0 = para cima, positivo = inclinado para a frente. */
export type Pose = {
  tronco: number;
  cabeca: number;
  bracoA: [number, number];
  bracoB: [number, number];
  pernaA: [number, number];
  pernaB: [number, number];
};

export const POSES: Record<string, Pose> = {
  orando: { tronco: 10, cabeca: 30, bracoA: [38, 150], bracoB: [32, 146], pernaA: [-6, -88], pernaB: [2, -92] },
  abatido: { tronco: 34, cabeca: 52, bracoA: [40, 168], bracoB: [10, 14], pernaA: [-6, -88], pernaB: [2, -92] },
  de_pe: { tronco: 0, cabeca: 6, bracoA: [12, 8], bracoB: [-10, -6], pernaA: [5, 3], pernaB: [-5, -3] },
  erguendo: { tronco: -4, cabeca: -14, bracoA: [152, 162], bracoB: [-150, -160], pernaA: [5, 2], pernaB: [-5, -2] },
  bracos_abertos: { tronco: -2, cabeca: -12, bracoA: [112, 128], bracoB: [-112, -128], pernaA: [9, 6], pernaB: [-9, -6] },
  sentado: { tronco: 22, cabeca: 48, bracoA: [22, 54], bracoB: [28, 60], pernaA: [128, 8], pernaB: [122, 4] },
  apontando: { tronco: 4, cabeca: 6, bracoA: [100, 94], bracoB: [10, 8], pernaA: [10, 6], pernaB: [-8, -6] },
  puxando: { tronco: -14, cabeca: 0, bracoA: [130, 150], bracoB: [122, 142], pernaA: [22, 10], pernaB: [-18, -12] },
  cruzado: { tronco: -2, cabeca: 2, bracoA: [30, 122], bracoB: [24, 118], pernaA: [7, 4], pernaB: [-7, -4] },
  maos_cima: { tronco: -2, cabeca: -20, bracoA: [168, 175], bracoB: [160, 170], pernaA: [4, 2], pernaB: [-4, -2] },
  montado: { tronco: 4, cabeca: 8, bracoA: [44, 84], bracoB: [38, 78], pernaA: [74, 10], pernaB: [66, 6] },
};

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const misturar = (a: Pose, b: Pose, k: number): Pose => ({
  tronco: lerp(a.tronco, b.tronco, k),
  cabeca: lerp(a.cabeca, b.cabeca, k),
  bracoA: [lerp(a.bracoA[0], b.bracoA[0], k), lerp(a.bracoA[1], b.bracoA[1], k)],
  bracoB: [lerp(a.bracoB[0], b.bracoB[0], k), lerp(a.bracoB[1], b.bracoB[1], k)],
  pernaA: [lerp(a.pernaA[0], b.pernaA[0], k), lerp(a.pernaA[1], b.pernaA[1], k)],
  pernaB: [lerp(a.pernaB[0], b.pernaB[0], k), lerp(a.pernaB[1], b.pernaB[1], k)],
});

/** Respiração e micro-oscilação (deixa a figura viva mesmo parada). */
export const viva = (p: Pose, t: number, amp = 1): Pose => {
  const r = Math.sin(t * 1.7) * amp;
  return {
    ...p,
    tronco: p.tronco + r * 1.6,
    cabeca: p.cabeca + Math.sin(t * 0.9 + 1) * 2.2 * amp,
    bracoA: [p.bracoA[0] + r * 2, p.bracoA[1] + r * 1.5],
    bracoB: [p.bracoB[0] + r * 1.6, p.bracoB[1] + r * 1.2],
  };
};

/** Ciclo de caminhada (lado), fase em radianos. */
export const caminhada = (fase: number, maosAmarradas = false): Pose => {
  const s = Math.sin(fase);
  const c = -s;
  return {
    tronco: 7 + Math.sin(fase * 2) * 1.5,
    cabeca: 16,
    bracoA: maosAmarradas ? [50, 74] : [s * 24, s * 24 + 20],
    bracoB: maosAmarradas ? [46, 70] : [c * 24, c * 24 + 20],
    pernaA: [s * 26, s * 26 - Math.max(0, -Math.cos(fase)) * 38],
    pernaB: [c * 26, c * 26 - Math.max(0, Math.cos(fase)) * 38],
  };
};

const R = Math.PI / 180;
type P2 = [number, number];
const desce = (a: number, l: number): P2 => [Math.sin(a * R) * l, Math.cos(a * R) * l];
const sobe = (a: number, l: number): P2 => [Math.sin(a * R) * l, -Math.cos(a * R) * l];
const soma = (p: P2, v: P2): P2 => [p[0] + v[0], p[1] + v[1]];
const rot = (v: P2, a: number): P2 => {
  const c = Math.cos(a * R);
  const s = Math.sin(a * R);
  return [v[0] * c - v[1] * s, v[0] * s + v[1] * c];
};
const pt = (p: P2) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
const casco = (ps: P2[]) => {
  const p = [...ps].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: P2[] = [];
  for (const q of p) {
    while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop();
    lo.push(q);
  }
  const up: P2[] = [];
  for (const q of [...p].reverse()) {
    while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop();
    up.push(q);
  }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
};

const COXA = 128;
const CANELA = 124;
const TRONCO = 170;
const BRACO = 102;
const ANTEBRACO = 96;
const K = "#000";

/** Peças do corpo no espaço local (quadril na origem, olhando para +x). */
const corpo = (p: Pose, t: number, veu: boolean) => {
  const q: P2 = [0, 0];
  const ombro = soma(q, sobe(p.tronco, TRONCO));
  const angCab = p.tronco + p.cabeca;
  const cab = soma(ombro, sobe(angCab, 58));
  const joA = soma(q, desce(p.pernaA[0], COXA));
  const peA = soma(joA, desce(p.pernaA[1], CANELA));
  const joB = soma(q, desce(p.pernaB[0], COXA));
  const peB = soma(joB, desce(p.pernaB[1], CANELA));
  const coA = soma(ombro, desce(p.bracoA[0], BRACO));
  const maA = soma(coA, desce(p.bracoA[1], ANTEBRACO));
  const coB = soma(ombro, desce(p.bracoB[0], BRACO));
  const maB = soma(coB, desce(p.bracoB[1], ANTEBRACO));
  const px = Math.cos(p.tronco * R);
  const py = Math.sin(p.tronco * R);
  const tr: P2[] = [
    [-px * 50, -py * 50],
    [px * 50, py * 50],
    [ombro[0] + px * 54, ombro[1] + py * 54],
    [ombro[0] - px * 54, ombro[1] - py * 54],
  ];
  const lado = (pnt: P2, ang: number, d: number): P2[] => {
    const ox = Math.cos(ang * R) * d;
    const oy = -Math.sin(ang * R) * d;
    return [soma(pnt, [ox, oy]), soma(pnt, [-ox, -oy])];
  };
  // manto em A, com a barra balançando
  const balanco = Math.sin(t * 1.4) * 7 + Math.sin(t * 2.9) * 3;
  const barra = (j: P2, pe: P2): P2 => [j[0] + (pe[0] - j[0]) * 0.62 + balanco, j[1] + (pe[1] - j[1]) * 0.62];
  const manto = casco([tr[0], tr[1], tr[2], tr[3], ...lado(joA, p.pernaA[0], 48), ...lado(joB, p.pernaB[0], 48), ...lado(barra(joA, peA), p.pernaA[1], 70), ...lado(barra(joB, peB), p.pernaB[1], 70)]);
  // véu: da nuca até as costas, ondulando
  const hv = (x: number, y: number): P2 => soma(cab, rot([x, y], angCab));
  const onda = Math.sin(t * 1.9) * 5;
  const veuPts: P2[] = [hv(8, -44), hv(-36, -26), hv(-50 - onda, 24), hv(-60 - onda, 62), soma(ombro, rot([-58 - onda, 30], p.tronco)), soma(ombro, rot([-20, 6], p.tronco)), hv(18, -30)];
  const manga = (co: P2, ma: P2): P2[] => {
    const d: P2 = [ma[0] - co[0], ma[1] - co[1]];
    const L = Math.hypot(d[0], d[1]) || 1;
    const n: P2 = [-d[1] / L, d[0] / L];
    const pulso: P2 = [co[0] + d[0] * 0.78, co[1] + d[1] * 0.78];
    return [soma(co, [n[0] * 16, n[1] * 16]), soma(co, [-n[0] * 16, -n[1] * 16]), soma(pulso, [-n[0] * 30, -n[1] * 30]), soma(pulso, [n[0] * 30, n[1] * 30])];
  };
  const braco = (co: P2, ma: P2) => (
    <>
      <path d={`M${pt(ombro)}L${pt(co)}`} stroke={K} strokeWidth={34} strokeLinecap="round" />
      <path d={`M${pt(co)}L${pt(ma)}`} stroke={K} strokeWidth={24} strokeLinecap="round" />
      <polygon points={manga(co, ma).map(pt).join(" ")} fill={K} />
      <circle cx={ma[0]} cy={ma[1]} r={15} fill={K} />
    </>
  );
  const perna = (jo: P2, pe: P2) => (
    <>
      <path d={`M0,0L${pt(jo)}`} stroke={K} strokeWidth={52} strokeLinecap="round" />
      <path d={`M${pt(jo)}L${pt(pe)}`} stroke={K} strokeWidth={36} strokeLinecap="round" />
      <ellipse cx={pe[0] + 18} cy={pe[1] + 6} rx={30} ry={13} fill={K} />
    </>
  );
  const els = (
    <>
      {perna(joA, peA)}
      {perna(joB, peB)}
      <polygon points={manto.map(pt).join(" ")} fill={K} />
      <polygon points={tr.map(pt).join(" ")} fill={K} />
      <path d={`M${pt(ombro)}L${pt(cab)}`} stroke={K} strokeWidth={38} strokeLinecap="round" />
      <ellipse cx={cab[0]} cy={cab[1]} rx={33} ry={39} fill={K} transform={`rotate(${angCab} ${cab[0]} ${cab[1]})`} />
      <ellipse cx={hv(22, 24)[0]} cy={hv(22, 24)[1]} rx={15} ry={18} fill={K} />
      {veu && <polygon points={veuPts.map(pt).join(" ")} fill={K} />}
      {braco(coA, maA)}
      {braco(coB, maB)}
    </>
  );
  const baixo = Math.max(30, joA[1] + 26, peA[1] + 19, joB[1] + 26, peB[1] + 19);
  return { els, baixo, maA, maB, cab };
};

export type Luz = "cima" | "esq" | "dir";

/** Aplica a fusão (goo), o halo e a lâmina de rim light sobre peças pretas. */
export const Sombra: React.FC<{ luz?: Luz; rim?: number; halo?: number; children: React.ReactNode }> = ({ luz = "cima", rim = 1, halo = 1, children }) => (
  <>
    {halo > 0 && (
      <g filter={`url(#halo)`} opacity={Math.min(1, halo * rim)}>
        {children}
      </g>
    )}
    <g filter="url(#goo)">{children}</g>
    {rim > 0 && (
      <g filter={`url(#borda-${luz})`} opacity={Math.min(1, rim)}>
        {children}
      </g>
    )}
  </>
);

export const Figura: React.FC<{
  pose: Pose;
  x: number;
  chao: number;
  t: number;
  s?: number;
  dir?: 1 | -1;
  rim?: number;
  luz?: Luz;
  veu?: boolean;
  livre?: boolean;
}> = ({ pose, x, chao, t, s = 1, dir = 1, rim = 1, luz = "cima", veu = true, livre = false }) => {
  const c = corpo(pose, t, veu);
  const dy = livre ? 0 : -c.baixo;
  return (
    <g transform={`translate(${x},${chao}) scale(${dir * s},${s}) translate(0,${dy})`}>
      <Sombra luz={luz} rim={rim}>
        {c.els}
      </Sombra>
    </g>
  );
};

/** Camelo (de lado, olhando para +x), com cavaleiro opcional. */
export const Camelo: React.FC<{ x: number; chao: number; fase: number; t: number; s?: number; dir?: 1 | -1; rim?: number; luz?: Luz; cavaleiro?: boolean }> = ({
  x,
  chao,
  fase,
  t,
  s = 1,
  dir = 1,
  rim = 1,
  luz = "cima",
  cavaleiro = true,
}) => {
  const perna = (bx: number, of: number) => {
    const a = Math.sin(fase + of) * 24;
    const j = soma([bx, -208], desce(a, 102));
    const p = soma(j, desce(a - Math.max(0, Math.sin(fase + of + 1.2)) * 40, 104));
    return (
      <g key={bx}>
        <path d={`M${bx},-225L${pt(j)}`} stroke={K} strokeWidth={30} strokeLinecap="round" />
        <path d={`M${pt(j)}L${pt(p)}`} stroke={K} strokeWidth={18} strokeLinecap="round" />
        <ellipse cx={p[0] + 6} cy={p[1] + 2} rx={17} ry={9} fill={K} />
      </g>
    );
  };
  const bob = Math.sin(fase * 2) * 5;
  const cab = Math.sin(fase * 2 + 0.6) * 6;
  const els = (
    <g transform={`translate(0,${bob})`}>
      {perna(84, 0)}
      {perna(60, Math.PI)}
      {perna(-80, Math.PI)}
      {perna(-104, 0)}
      <ellipse cx={-10} cy={-246} rx={132} ry={58} fill={K} />
      <path d="M-80,-262 Q-30,-372 30,-262 Z" fill={K} />
      <path d={`M96,-258 Q170,-262 172,-${336 + cab} L184,-${376 + cab}`} stroke={K} strokeWidth={44} fill="none" strokeLinecap="round" />
      <ellipse cx={206} cy={-376 - cab} rx={44} ry={22} fill={K} transform={`rotate(16 206 ${-376 - cab})`} />
      <path d={`M190,${-392 - cab} l-6,-16`} stroke={K} strokeWidth={9} strokeLinecap="round" />
      <path d={`M-138,-256 q-24,${30 + Math.sin(t * 3) * 6} -14,74`} stroke={K} strokeWidth={10} fill="none" strokeLinecap="round" />
      {cavaleiro && <g transform="translate(-24,-338) scale(0.74)">{corpo(POSES.montado, t, true).els}</g>}
    </g>
  );
  return (
    <g transform={`translate(${x},${chao}) scale(${dir * s},${s})`}>
      <Sombra luz={luz} rim={rim}>
        {els}
      </Sombra>
    </g>
  );
};
