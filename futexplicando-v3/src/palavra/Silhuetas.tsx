import React from "react";

/** Silhuetas articuladas (teatro de sombras): tudo desenhado em código, preto chapado.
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
  orando: { tronco: 8, cabeca: 28, bracoA: [35, 150], bracoB: [30, 145], pernaA: [-4, -88], pernaB: [2, -92] },
  abatido: { tronco: 32, cabeca: 48, bracoA: [12, 18], bracoB: [6, 10], pernaA: [-4, -88], pernaB: [2, -92] },
  de_pe: { tronco: 0, cabeca: 4, bracoA: [18, 10], bracoB: [-18, -10], pernaA: [4, 2], pernaB: [-4, -2] },
  erguendo: { tronco: -3, cabeca: -5, bracoA: [150, 158], bracoB: [-150, -158], pernaA: [5, 2], pernaB: [-5, -2] },
  bracos_abertos: { tronco: 0, cabeca: -10, bracoA: [118, 132], bracoB: [-118, -132], pernaA: [9, 6], pernaB: [-9, -6] },
  sentado: { tronco: 18, cabeca: 42, bracoA: [22, 52], bracoB: [28, 58], pernaA: [128, 8], pernaB: [122, 4] },
  apontando: { tronco: 4, cabeca: 6, bracoA: [96, 92], bracoB: [8, 6], pernaA: [10, 6], pernaB: [-8, -6] },
  cruzado: { tronco: -2, cabeca: 2, bracoA: [30, 120], bracoB: [24, 116], pernaA: [7, 4], pernaB: [-7, -4] },
  maos_cima: { tronco: 0, cabeca: -18, bracoA: [168, 175], bracoB: [160, 170], pernaA: [4, 2], pernaB: [-4, -2] },
  montado: { tronco: 4, cabeca: 6, bracoA: [40, 80], bracoB: [36, 76], pernaA: [70, 10], pernaB: [64, 6] },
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

/** Ciclo de caminhada (lado), fase em radianos. */
export const caminhada = (fase: number, maosAmarradas = false): Pose => {
  const s = Math.sin(fase);
  const c = Math.sin(fase + Math.PI);
  return {
    tronco: 6,
    cabeca: 14,
    bracoA: maosAmarradas ? [48, 70] : [s * 22, s * 22 + 18],
    bracoB: maosAmarradas ? [44, 66] : [c * 22, c * 22 + 18],
    pernaA: [s * 24, s * 24 - Math.max(0, -Math.cos(fase)) * 30],
    pernaB: [c * 24, c * 24 - Math.max(0, Math.cos(fase)) * 30],
  };
};

const R = Math.PI / 180;
const desce = (a: number, l: number): [number, number] => [Math.sin(a * R) * l, Math.cos(a * R) * l];
const sobe = (a: number, l: number): [number, number] => [Math.sin(a * R) * l, -Math.cos(a * R) * l];
const soma = (p: [number, number], v: [number, number]): [number, number] => [p[0] + v[0], p[1] + v[1]];
const pt = (p: [number, number]) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;

/** casco convexo (cadeia monótona) */
const casco = (ps: [number, number][]) => {
  const p = [...ps].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: [number, number][] = [];
  for (const q of p) {
    while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop();
    lo.push(q);
  }
  const up: [number, number][] = [];
  for (const q of [...p].reverse()) {
    while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop();
    up.push(q);
  }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
};
const COXA = 128;
const CANELA = 124;
const TRONCO = 172;
const BRACO = 104;
const ANTEBRACO = 98;

/** Desenha a figura no espaço local (quadril na origem). Retorna elementos e o ponto mais baixo. */
const corpo = (p: Pose, manto: boolean) => {
  const q: [number, number] = [0, 0];
  const ombro = soma(q, sobe(p.tronco, TRONCO));
  const cab = soma(ombro, sobe(p.tronco + p.cabeca, 54));
  const joA = soma(q, desce(p.pernaA[0], COXA));
  const peA = soma(joA, desce(p.pernaA[1], CANELA));
  const joB = soma(q, desce(p.pernaB[0], COXA));
  const peB = soma(joB, desce(p.pernaB[1], CANELA));
  const coA = soma(ombro, desce(p.bracoA[0], BRACO));
  const maA = soma(coA, desce(p.bracoA[1], ANTEBRACO));
  const coB = soma(ombro, desce(p.bracoB[0], BRACO));
  const maB = soma(coB, desce(p.bracoB[1], ANTEBRACO));
  // tronco como trapézio perpendicular à coluna
  const px = Math.cos(p.tronco * R);
  const py = Math.sin(p.tronco * R);
  const tr = [
    [q[0] - px * 46, q[1] - py * 46],
    [q[0] + px * 46, q[1] + py * 46],
    [ombro[0] + px * 50, ombro[1] + py * 50],
    [ombro[0] - px * 50, ombro[1] - py * 50],
  ] as [number, number][];
  const off = (pnt: [number, number], ang: number, d: number): [number, number][] => {
    const ox = Math.cos(ang * R) * d;
    const oy = -Math.sin(ang * R) * d;
    return [soma(pnt, [ox, oy]), soma(pnt, [-ox, -oy])];
  };
  const meioA: [number, number] = [joA[0] + (peA[0] - joA[0]) * 0.55, joA[1] + (peA[1] - joA[1]) * 0.55];
  const meioB: [number, number] = [joB[0] + (peB[0] - joB[0]) * 0.55, joB[1] + (peB[1] - joB[1]) * 0.55];
  const manto_pts = casco([tr[0], tr[1], ...off(joA, p.pernaA[0], 46), ...off(joB, p.pernaB[0], 46), ...off(meioA, p.pernaA[1], 68), ...off(meioB, p.pernaB[1], 68)]);
  const els = (
    <>
      <path d={`M${pt(q)}L${pt(joA)}L${pt(peA)}`} stroke="#000" strokeWidth={44} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${pt(q)}L${pt(joB)}L${pt(peB)}`} stroke="#000" strokeWidth={44} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${pt(peA)}l${(peA[0] - joA[0]) * 0.0 + 26},4`} stroke="#000" strokeWidth={30} strokeLinecap="round" />
      <path d={`M${pt(peB)}l26,4`} stroke="#000" strokeWidth={30} strokeLinecap="round" />
      {manto && <polygon points={manto_pts.map(pt).join(" ")} fill="#000" stroke="#000" strokeWidth={10} strokeLinejoin="round" />}
      <polygon points={tr.map(pt).join(" ")} fill="#000" stroke="#000" strokeWidth={14} strokeLinejoin="round" />
      <path d={`M${pt(ombro)}L${pt(cab)}`} stroke="#000" strokeWidth={30} strokeLinecap="round" />
      <circle cx={cab[0]} cy={cab[1]} r={37} fill="#000" />
      <path d={`M${pt(ombro)}L${pt(coA)}L${pt(maA)}`} stroke="#000" strokeWidth={32} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${pt(ombro)}L${pt(coB)}L${pt(maB)}`} stroke="#000" strokeWidth={32} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
  const baixo = Math.max(q[1] + 30, joA[1] + 22, peA[1] + 20, joB[1] + 22, peB[1] + 20);
  return { els, baixo, cab, maA, maB };
};

/** Figura com contorno de luz dourada. `chao` = y do chão; `livre` = origem no quadril (sem apoiar). */
export const Figura: React.FC<{
  pose: Pose;
  x: number;
  chao: number;
  s?: number;
  dir?: 1 | -1;
  rim?: number;
  manto?: boolean;
  livre?: boolean;
}> = ({ pose, x, chao, s = 1, dir = 1, rim = 1, manto = true, livre = false }) => {
  const c = corpo(pose, manto);
  const dy = livre ? 0 : -c.baixo;
  const tf = `translate(${x},${chao}) scale(${dir * s},${s}) translate(0,${dy})`;
  return (
    <g transform={tf}>
      {rim > 0 && (
        <g filter="url(#rim)" opacity={Math.min(1, rim)}>
          {c.els}
        </g>
      )}
      {c.els}
    </g>
  );
};

/** Camelo em silhueta (de lado, olhando para +x). */
export const Camelo: React.FC<{ x: number; chao: number; fase: number; s?: number; dir?: 1 | -1; rim?: number; cavaleiro?: boolean }> = ({
  x,
  chao,
  fase,
  s = 1,
  dir = 1,
  rim = 1,
  cavaleiro = true,
}) => {
  const perna = (bx: number, of: number) => {
    const a = Math.sin(fase + of) * 22;
    const j = soma([bx, -205], desce(a, 100));
    const p = soma(j, desce(a - Math.max(0, Math.sin(fase + of + 1.2)) * 34, 104));
    return <path key={bx} d={`M${bx},-215L${pt(j)}L${pt(p)}`} stroke="#000" strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
  };
  const bob = Math.sin(fase * 2) * 4;
  const els = (
    <g transform={`translate(0,${bob})`}>
      {perna(80, 0)}
      {perna(58, Math.PI)}
      {perna(-78, Math.PI)}
      {perna(-100, 0)}
      <ellipse cx={-10} cy={-240} rx={128} ry={56} fill="#000" />
      <ellipse cx={-14} cy={-290} rx={64} ry={50} fill="#000" />
      <path d="M92,-250 Q160,-250 168,-330 L176,-372" stroke="#000" strokeWidth={42} fill="none" strokeLinecap="round" />
      <ellipse cx={200} cy={-372} rx={40} ry={21} fill="#000" transform="rotate(14 200 -372)" />
      <path d="M-135,-250 q-22,30 -14,70" stroke="#000" strokeWidth={10} fill="none" strokeLinecap="round" />
      {cavaleiro && (
        <g transform="translate(-14,-330) scale(0.72)">
          {corpo(POSES.montado, true).els}
        </g>
      )}
    </g>
  );
  return (
    <g transform={`translate(${x},${chao}) scale(${dir * s},${s})`}>
      {rim > 0 && (
        <g filter="url(#rim)" opacity={rim}>
          {els}
        </g>
      )}
      {els}
    </g>
  );
};
