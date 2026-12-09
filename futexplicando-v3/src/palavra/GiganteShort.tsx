/**
 * ============================================================================
 *  PALAVRA QUE LEVANTA · "O GIGANTE" (Davi e Golias)
 *  YouTube Short 1080×1920 · 30 fps · 50 s · tudo animado em código (SVG), sem fotos.
 * ============================================================================
 *
 *  COMO EXPORTAR EM MP4 (dentro da pasta futexplicando-v3):
 *    1. npm install                      (só na primeira vez)
 *    2. npx remotion studio              (prévia no navegador; escolha "PalavraGigante")
 *    3. npx remotion render PalavraGigante videos/palavra_gigante/gigante.mp4 \
 *         --codec=h264 --crf=18 --audio-bitrate=192k
 *       Prévia rápida em meia resolução: adicione --scale=0.5
 *       Capa (still): npx remotion still PalavraGigante-Capa videos/palavra_gigante/capa.jpg
 *
 *  O áudio (narração + trilha + efeitos) fica em public/palavra/gigante/mix.wav e é
 *  gerado por tools/mixar_gigante.py. As fontes Anton e Cormorant Garamond vêm de
 *  public/fonts (carregadas por src/estilo/tokens.ts, importado em Root.tsx).
 *
 *  AJUSTES: tudo o que muda o vídeo está no bloco "LINHA DO TEMPO" abaixo.
 *   - dur:    duração de cada cena em segundos (a soma é a duração do vídeo).
 *   - texto:  legenda da cena. *palavra* = dourada e maior (vale para várias palavras:
 *             *muda tudo.*). ^palavra = palavra de impacto (treme ao entrar).
 *   - TEMPOS: início de cada palavra da legenda, em segundos (tirado da narração com
 *             Whisper). Se você mudar o texto e a contagem de palavras não bater, as
 *             palavras passam a ser distribuídas por igual dentro de cada cena.
 * ============================================================================
 */
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";

/* =========================== LINHA DO TEMPO =========================== */

export const FPS = 30;

export const CENAS: { nome: string; dur: number; texto: string }[] = [
  { nome: "1 · pé do gigante", dur: 2.92, texto: "Tem um *^gigante* na sua vida. E ele está *^rindo* de você." },
  { nome: "2 · dívida, ansiedade, diagnóstico", dur: 4.99, texto: "A *dívida.* A *ansiedade.* O *diagnóstico.* Todo dia ele grita que você vai *^perder.*" },
  { nome: "3 · a pedra", dur: 3.67, texto: "Mas o que eu vou te mostrar agora *muda tudo.* Presta atenção nessa *^pedra.*" },
  { nome: "4 · o vale", dur: 6.28, texto: "*Quarenta dias.* Golias desafiava Israel toda manhã e toda noite. E um exército inteiro *^tremia.*" },
  { nome: "5 · o menino", dur: 6.55, texto: "Aí aparece um *menino.* Sem armadura. Sem experiência. Só com uma funda e *cinco pedras.* Todo mundo *^riu.*" },
  { nome: "6 · o versículo", dur: 4.69, texto: "Você vem contra mim com espada. Eu vou contra você em nome do Senhor." },
  { nome: "7 · a queda", dur: 4.65, texto: "*^Uma ^pedra.* Um tiro. E o gigante que parecia invencível foi pro *^chão.*" },
  { nome: "8 · levanta", dur: 6.32, texto: "O tamanho do seu gigante não importa. Importa o tamanho do *Deus* que vai na sua frente. O seu gigante também *^vai ^cair.*" },
  { nome: "9 · chamado", dur: 9.93, texto: "Escreve nos comentários qual gigante vai cair na sua vida. Manda esse vídeo pra alguém que está enfrentando um gigante hoje. E se inscreve, porque amanhã tem outra palavra pra você." },
];

export const TEXTOS = {
  topo: "Assista até o final.",
  versiculo: "1 Samuel 17:45",
  cta1: "QUAL GIGANTE VAI CAIR?",
  cta2: "MANDA PRA QUEM PRECISA",
  marca: "PALAVRA QUE LEVANTA",
};

/** Início (s) de cada palavra da legenda, na ordem do texto acima (Whisper sobre o mix final). */
export const TEMPOS: number[] = [0.00, 0.20, 0.42, 0.80, 0.98, 1.18, 1.70, 1.76, 1.90, 2.02, 2.30, 2.54, 3.28, 3.40, 4.10, 4.26, 5.04, 5.22, 6.06, 6.30, 6.48, 6.76, 6.92, 7.06, 7.26, 7.42, 8.12, 8.26, 8.34, 8.46, 8.56, 8.62, 8.78, 9.08, 9.38, 9.68, 10.32, 10.52, 10.86, 11.08, 11.82, 12.14, 13.02, 13.36, 14.00, 14.36, 14.68, 15.02, 15.24, 15.38, 16.18, 16.30, 16.46, 16.82, 17.26, 18.08, 18.28, 18.58, 18.82, 19.32, 19.50, 20.34, 20.48, 21.34, 21.50, 21.66, 21.88, 22.26, 22.34, 22.62, 23.38, 23.54, 23.78, 24.84, 25.16, 25.34, 25.60, 25.80, 26.02, 26.62, 26.84, 27.04, 27.34, 28.00, 28.22, 28.42, 28.68, 29.26, 29.52, 30.30, 30.36, 30.80, 31.04, 31.22, 31.52, 31.68, 32.08, 32.95, 33.18, 33.42, 34.04, 34.14, 34.40, 34.62, 34.78, 35.10, 35.30, 36.04, 36.40, 36.42, 36.72, 36.94, 37.16, 37.34, 37.52, 37.72, 37.88, 38.54, 38.66, 38.78, 39.14, 39.44, 39.66, 40.50, 40.72, 40.84, 41.30, 41.52, 41.96, 42.12, 42.34, 42.52, 42.68, 43.40, 43.58, 43.76, 44.00, 44.18, 44.34, 44.46, 44.62, 45.10, 45.26, 45.62, 46.24, 46.34, 46.52, 47.20, 47.28, 47.66, 47.78, 48.02, 48.34, 48.58];

export const AUDIO = "palavra/gigante/mix.wav";

/* ====================================================================== */

const W = 1080;
const H = 1920;
const PRETO = "#0B0B0B";
const OURO = "#D4A24C";
const OURO_CLARO = "#F1CF85";
const BRANCO = "#F5F5F5";

export const DURACAO_S = CENAS.reduce((a, c) => a + c.dur, 0);
export const DURACAO = Math.round(DURACAO_S * FPS);
const S: number[] = CENAS.reduce<number[]>((acc, c) => [...acc, acc[acc.length - 1] + c.dur], [0]);

/* ---------- legenda: parse do texto com marcações ---------- */

type Palavra = { w: string; t: number; f: number; cena: number; ouro: boolean; impacto: boolean };
const limpa = (w: string) => w.replace(/[^\wÀ-ú]/g, "").toLowerCase();
const PALAVRAS: Palavra[] = (() => {
  const brutas: Omit<Palavra, "t" | "f">[] = [];
  CENAS.forEach((c, cena) => {
    let ouro = false;
    for (const tok of c.texto.split(/\s+/).filter(Boolean)) {
      const abre = tok.startsWith("*") || tok.startsWith("^*");
      const fecha = /\*[.,:;!?…]*$/.test(tok);
      if (abre) ouro = true;
      const impacto = tok.replace(/^\*/, "").startsWith("^");
      brutas.push({ w: tok.replace(/[*^]/g, ""), cena, ouro, impacto });
      if (fecha) ouro = false;
    }
  });
  const usar = TEMPOS.length === brutas.length;
  const ts = brutas.map((p, i) => {
    if (usar) return TEMPOS[i];
    const daCena = brutas.filter((q) => q.cena === p.cena);
    const k = daCena.indexOf(p);
    const a = S[p.cena] + 0.15;
    const b = S[p.cena + 1] - (p.cena === CENAS.length - 1 ? 1.4 : 0.35);
    return a + ((b - a) * k) / Math.max(1, daCena.length);
  });
  return brutas.map((p, i) => ({ ...p, t: ts[i], f: Math.min(ts[i] + 0.9, i + 1 < ts.length ? ts[i + 1] : ts[i] + 0.4) }));
})();
const FIM_FALA = PALAVRAS[PALAVRAS.length - 1].f + 0.05;

/** Tempo de uma palavra da cena (n-ésima ocorrência); sem achar, cai numa fração da cena. */
const T = (cena: number, w: string, frac: number, n = 0) => {
  const p = PALAVRAS.filter((q) => q.cena === cena && limpa(q.w) === limpa(w))[n];
  return p ? p.t : S[cena] + CENAS[cena].dur * frac;
};

/* ---------- momentos-chave (todos derivados da fala) ---------- */

const T_PISA = 0.15; // o pé bate no chão (frame ~4)
const C1b = T(0, "e", 0.55) - 0.1; // corte: gigante rindo
const C2b = T(1, "ansiedade", 0.25) - 0.12;
const C2c = T(1, "diagnóstico", 0.45) - 0.28;
const C2d = T(1, "todo", 0.62) - 0.1;
const T_PERDER = T(1, "perder", 0.9);
const C3b = T(2, "presta", 0.6) - 0.1;
const T_PEDRA = T(2, "pedra", 0.9);
const C4b = T(3, "golias", 0.2) - 0.1;
const C4c = T(3, "toda", 0.45) - 0.1;
const T_NOITE = T(3, "toda", 0.6, 1);
const C4d = T(3, "e", 0.72, 1) - 0.1;
const T_TREMIA = T(3, "tremia", 0.93);
const C5b = T(4, "sem", 0.22) - 0.1;
const C5c = T(4, "só", 0.52) - 0.1;
const C5d = T(4, "todo", 0.83) - 0.1;
const T_RIU = T(4, "riu", 0.9);
const C6b = T(5, "eu", 0.45) - 0.1;
const C7b = T(6, "tiro", 0.28) - 0.04; // a pedra sai da funda
const C7c = C7b + 0.85; // close no gigante
const T_ACERTO = C7c + 0.24;
const C7d = Math.max(T_ACERTO + 0.5, T(6, "que", 0.5) - 0.05); // queda em câmera lenta
const T_CHAO = T(6, "chão", 0.88);
const C8b = T(7, "importa", 0.36, 1) - 0.1;
const C8c = T(7, "o", 0.74, 2) - 0.1;
const T_CAIR = T(7, "cair", 0.95);
const C9b = T(8, "manda", 0.33) - 0.15;
const C9c = T(8, "e", 0.62) - 0.15;
const T_LOOP = DURACAO_S - 0.5;
const FADE_A = Math.min(FIM_FALA + 0.05, T_LOOP - 0.3); // fim do chamado → preto
const FADE_B = T_LOOP - 0.02; // o pé volta a descer: o fim emenda no começo

/** Cortes secos com flash de luz (as viradas de cena com fade ficam em MERGULHOS). */
const CORTES = [C1b, S[1], C2b, C2c, C2d, C3b, S[3], C4b, C4c, C4d, S[4], C5b, C5c, C5d, C6b, S[6], C7b, C7c, C7d, S[7], C8b, C8c, C9b, C9c];
const MERGULHOS = [S[2], S[5], S[8]];
/** Tremidas de câmera [tempo, força em px] e "soco" de zoom. */
const IMPACTOS: [number, number][] = [
  [T_PISA, 34],
  [C2d + 0.05, 12],
  [T_PERDER, 22],
  [T_PEDRA, 10],
  [C4b + 0.05, 14],
  [T_TREMIA, 20],
  [T_RIU, 16],
  [S[6], 30],
  [T_ACERTO, 40],
  [T_CHAO, 46],
  [T_CAIR, 26],
  [C9c + 0.1, 10],
];

/* ---------- utilidades ---------- */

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

/* =================== silhuetas articuladas (teatro de sombras) =================== */

type Pose = { tronco: number; cabeca: number; bracoA: [number, number]; bracoB: [number, number]; pernaA: [number, number]; pernaB: [number, number] };
const POSES: Record<string, Pose> = {
  de_pe: { tronco: 0, cabeca: 6, bracoA: [12, 8], bracoB: [-10, -6], pernaA: [5, 3], pernaB: [-5, -3] },
  cabisbaixo: { tronco: 12, cabeca: 48, bracoA: [6, 4], bracoB: [-4, -2], pernaA: [4, 2], pernaB: [-4, -2] },
  sentado_mesa: { tronco: 30, cabeca: 50, bracoA: [62, 190], bracoB: [56, 186], pernaA: [92, 4], pernaB: [86, 0] },
  sentado_cama: { tronco: 30, cabeca: 52, bracoA: [38, 165], bracoB: [32, 160], pernaA: [96, 6], pernaB: [90, 2] },
  ajoelhado: { tronco: 14, cabeca: 40, bracoA: [20, 30], bracoB: [12, 22], pernaA: [-6, -88], pernaB: [2, -92] },
  erguendo: { tronco: -4, cabeca: -16, bracoA: [152, 162], bracoB: [-150, -160], pernaA: [5, 2], pernaB: [-5, -2] },
  lanca: { tronco: -6, cabeca: -2, bracoA: [150, 120], bracoB: [40, 70], pernaA: [16, 8], pernaB: [-12, -6] },
  rindo: { tronco: -16, cabeca: -32, bracoA: [30, 70], bracoB: [24, 64], pernaA: [10, 6], pernaB: [-10, -6] },
  olhando_cima: { tronco: -4, cabeca: -24, bracoA: [8, 20], bracoB: [-6, -4], pernaA: [6, 3], pernaB: [-6, -3] },
  funda: { tronco: -6, cabeca: -6, bracoA: [168, 150], bracoB: [70, 60], pernaA: [22, 10], pernaB: [-20, -14] },
  arremesso: { tronco: 14, cabeca: 4, bracoA: [96, 92], bracoB: [-40, -30], pernaA: [24, 12], pernaB: [-26, -20] },
};
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const misturar = (a: Pose, b: Pose, k: number): Pose => ({
  tronco: mix(a.tronco, b.tronco, k),
  cabeca: mix(a.cabeca, b.cabeca, k),
  bracoA: [mix(a.bracoA[0], b.bracoA[0], k), mix(a.bracoA[1], b.bracoA[1], k)],
  bracoB: [mix(a.bracoB[0], b.bracoB[0], k), mix(a.bracoB[1], b.bracoB[1], k)],
  pernaA: [mix(a.pernaA[0], b.pernaA[0], k), mix(a.pernaA[1], b.pernaA[1], k)],
  pernaB: [mix(a.pernaB[0], b.pernaB[0], k), mix(a.pernaB[1], b.pernaB[1], k)],
});
const viva = (p: Pose, t: number, amp = 1): Pose => {
  const r = Math.sin(t * 1.7) * amp;
  return { ...p, tronco: p.tronco + r * 1.6, cabeca: p.cabeca + Math.sin(t * 0.9 + 1) * 2.2 * amp, bracoA: [p.bracoA[0] + r * 2, p.bracoA[1] + r * 1.5], bracoB: [p.bracoB[0] + r * 1.6, p.bracoB[1] + r * 1.2] };
};
const caminhada = (fase: number): Pose => {
  const s = Math.sin(fase);
  return {
    tronco: 6 + Math.sin(fase * 2) * 1.5,
    cabeca: 4,
    bracoA: [s * 24, s * 24 + 20],
    bracoB: [-s * 24, -s * 24 + 20],
    pernaA: [s * 26, s * 26 - Math.max(0, -Math.cos(fase)) * 38],
    pernaB: [-s * 26, -s * 26 - Math.max(0, Math.cos(fase)) * 38],
  };
};

const R = Math.PI / 180;
type P2 = [number, number];
const desce = (a: number, l: number): P2 => [Math.sin(a * R) * l, Math.cos(a * R) * l];
const sobe = (a: number, l: number): P2 => [Math.sin(a * R) * l, -Math.cos(a * R) * l];
const soma = (p: P2, v: P2): P2 => [p[0] + v[0], p[1] + v[1]];
const rot = (v: P2, a: number): P2 => [v[0] * Math.cos(a * R) - v[1] * Math.sin(a * R), v[0] * Math.sin(a * R) + v[1] * Math.cos(a * R)];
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
const K = "#000";

type Juntas = { ombro: P2; cab: P2; angCab: number; maA: P2; maB: P2; tronco: number; hv: (x: number, y: number) => P2 };
type Traje = "manto" | "tunica" | "moderno";

/** Peças pretas do corpo no espaço local (quadril na origem, olhando para +x). */
const corpo = (p: Pose, t: number, traje: Traje, extra?: (j: Juntas) => React.ReactNode) => {
  const q: P2 = [0, 0];
  const ombro = soma(q, sobe(p.tronco, 170));
  const angCab = p.tronco + p.cabeca;
  const cab = soma(ombro, sobe(angCab, 58));
  const joA = desce(p.pernaA[0], 128);
  const peA = soma(joA, desce(p.pernaA[1], 124));
  const joB = desce(p.pernaB[0], 128);
  const peB = soma(joB, desce(p.pernaB[1], 124));
  const coA = soma(ombro, desce(p.bracoA[0], 102));
  const maA = soma(coA, desce(p.bracoA[1], 96));
  const coB = soma(ombro, desce(p.bracoB[0], 102));
  const maB = soma(coB, desce(p.bracoB[1], 96));
  const px = Math.cos(p.tronco * R);
  const py = Math.sin(p.tronco * R);
  const larg = traje === "moderno" ? 44 : 50;
  const tr: P2[] = [
    [-px * larg, -py * larg],
    [px * larg, py * larg],
    [ombro[0] + px * 56, ombro[1] + py * 56],
    [ombro[0] - px * 56, ombro[1] - py * 56],
  ];
  const lado = (pnt: P2, ang: number, d: number): P2[] => {
    const ox = Math.cos(ang * R) * d;
    const oy = -Math.sin(ang * R) * d;
    return [soma(pnt, [ox, oy]), soma(pnt, [-ox, -oy])];
  };
  const balanco = Math.sin(t * 1.4) * 7 + Math.sin(t * 2.9) * 3;
  const comp = traje === "manto" ? 0.62 : 0.12;
  const barra = (j: P2, pe: P2): P2 => [j[0] + (pe[0] - j[0]) * comp + balanco * (traje === "manto" ? 1 : 0.3), j[1] + (pe[1] - j[1]) * comp];
  const saia =
    traje === "moderno"
      ? null
      : casco([tr[0], tr[1], tr[2], tr[3], ...lado(joA, p.pernaA[0], traje === "manto" ? 48 : 40), ...lado(joB, p.pernaB[0], traje === "manto" ? 48 : 40), ...lado(barra(joA, peA), p.pernaA[1], traje === "manto" ? 70 : 44), ...lado(barra(joB, peB), p.pernaB[1], traje === "manto" ? 70 : 44)]);
  const hv = (x: number, y: number): P2 => soma(cab, rot([x, y], angCab));
  const manga = (co: P2, ma: P2): P2[] => {
    const d: P2 = [ma[0] - co[0], ma[1] - co[1]];
    const L = Math.hypot(d[0], d[1]) || 1;
    const n: P2 = [-d[1] / L, d[0] / L];
    const pulso: P2 = [co[0] + d[0] * 0.7, co[1] + d[1] * 0.7];
    const m = traje === "manto" ? 28 : 18;
    return [soma(co, [n[0] * 16, n[1] * 16]), soma(co, [-n[0] * 16, -n[1] * 16]), soma(pulso, [-n[0] * m, -n[1] * m]), soma(pulso, [n[0] * m, n[1] * m])];
  };
  const braco = (co: P2, ma: P2) => (
    <>
      <path d={`M${pt(ombro)}L${pt(co)}`} stroke={K} strokeWidth={34} strokeLinecap="round" />
      <path d={`M${pt(co)}L${pt(ma)}`} stroke={K} strokeWidth={24} strokeLinecap="round" />
      {traje !== "tunica" && <polygon points={manga(co, ma).map(pt).join(" ")} fill={K} />}
      <circle cx={ma[0]} cy={ma[1]} r={15} fill={K} />
    </>
  );
  const perna = (jo: P2, pe: P2) => (
    <>
      <path d={`M0,0L${pt(jo)}`} stroke={K} strokeWidth={traje === "moderno" ? 46 : 52} strokeLinecap="round" />
      <path d={`M${pt(jo)}L${pt(pe)}`} stroke={K} strokeWidth={traje === "moderno" ? 38 : 34} strokeLinecap="round" />
      <ellipse cx={pe[0] + 18} cy={pe[1] + 6} rx={30} ry={13} fill={K} />
    </>
  );
  const j: Juntas = { ombro, cab, angCab, maA, maB, tronco: p.tronco, hv };
  const els = (
    <>
      {perna(joA, peA)}
      {perna(joB, peB)}
      {saia && <polygon points={saia.map(pt).join(" ")} fill={K} />}
      <polygon points={tr.map(pt).join(" ")} fill={K} />
      <path d={`M${pt(ombro)}L${pt(cab)}`} stroke={K} strokeWidth={38} strokeLinecap="round" />
      <ellipse cx={cab[0]} cy={cab[1]} rx={33} ry={39} fill={K} transform={`rotate(${angCab} ${cab[0]} ${cab[1]})`} />
      <ellipse cx={hv(22, 24)[0]} cy={hv(22, 24)[1]} rx={traje === "moderno" ? 10 : 14} ry={traje === "moderno" ? 12 : 17} fill={K} />
      {braco(coA, maA)}
      {braco(coB, maB)}
      {extra?.(j)}
    </>
  );
  const baixo = Math.max(30, joA[1] + 26, peA[1] + 19, joB[1] + 26, peB[1] + 19);
  return { els, baixo, j };
};

type Luz = "cima" | "esq" | "dir";
const Sombra: React.FC<{ luz?: Luz; rim?: number; halo?: number; children: React.ReactNode }> = ({ luz = "cima", rim = 1, halo = 1, children }) => (
  <>
    {halo > 0 && (
      <g filter="url(#halo)" opacity={Math.min(1, halo * rim)}>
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

type FigProps = { pose: Pose; x: number; chao: number; t: number; s?: number; dir?: 1 | -1; rim?: number; luz?: Luz; traje?: Traje; extra?: (j: Juntas) => React.ReactNode; rotacao?: number; halo?: number };
const Figura: React.FC<FigProps> = ({ pose, x, chao, t, s = 1, dir = 1, rim = 1, luz = "cima", traje = "manto", extra, rotacao = 0, halo = 1 }) => {
  const c = corpo(pose, t, traje, extra);
  return (
    <g transform={`translate(${x},${chao}) rotate(${rotacao}) scale(${dir * s},${s}) translate(0,${-c.baixo})`}>
      <Sombra luz={luz} rim={rim} halo={halo}>
        {c.els}
      </Sombra>
    </g>
  );
};

/** Golias: capacete com crista, ombreiras, lança e escudo. */
const armaduraGolias =
  (lancaAng: number, escudo = true) =>
  (j: Juntas) => {
    const { hv, maA, maB, ombro, tronco } = j;
    const dl: P2 = [Math.sin(lancaAng * R), -Math.cos(lancaAng * R)];
    const ponta = soma(maA, [dl[0] * 430, dl[1] * 430]);
    const cabo = soma(maA, [-dl[0] * 230, -dl[1] * 230]);
    const n: P2 = [-dl[1], dl[0]];
    const px = Math.cos(tronco * R);
    const py = Math.sin(tronco * R);
    return (
      <>
        <ellipse cx={hv(-2, -14)[0]} cy={hv(-2, -14)[1]} rx={44} ry={40} fill={K} transform={`rotate(${j.angCab} ${hv(-2, -14)[0]} ${hv(-2, -14)[1]})`} />
        <path d={`M${pt(hv(-34, -30))} Q${pt(hv(-22, -78))} ${pt(hv(24, -62))} Q${pt(hv(4, -52))} ${pt(hv(-8, -44))} Z`} fill={K} />
        <path d={`M${pt(hv(36, -6))} L${pt(hv(46, 30))} L${pt(hv(30, 26))} Z`} fill={K} />
        <ellipse cx={ombro[0] + px * 44} cy={ombro[1] + py * 44 + 6} rx={46} ry={30} fill={K} />
        <ellipse cx={ombro[0] - px * 44} cy={ombro[1] - py * 44 + 6} rx={46} ry={30} fill={K} />
        <path d={`M${pt(cabo)}L${pt(ponta)}`} stroke={K} strokeWidth={15} strokeLinecap="round" />
        <polygon points={[soma(ponta, [dl[0] * 70, dl[1] * 70]), soma(ponta, [n[0] * 17, n[1] * 17]), soma(ponta, [-dl[0] * 12, -dl[1] * 12]), soma(ponta, [-n[0] * 17, -n[1] * 17])].map(pt).join(" ")} fill={K} />
        {escudo && <circle cx={maB[0] - 14} cy={maB[1]} r={84} fill={K} />}
      </>
    );
  };

/** Davi: cajado e funda (girando ou pendurada). */
const apetrechosDavi =
  (t: number, giro: number | null, cajado = true) =>
  (j: Juntas) => {
    const { maA, maB } = j;
    let bolsa: P2;
    if (giro === null) bolsa = soma(maA, [6, 76 + Math.sin(t * 3) * 3]);
    else bolsa = soma(maA, [Math.cos(giro) * 96, Math.sin(giro) * 40 - 30]);
    return (
      <>
        {cajado && <path d={`M${pt(soma(maB, [6, -70]))}L${pt(soma(maB, [-10, 250]))}`} stroke={K} strokeWidth={11} strokeLinecap="round" />}
        <path d={`M${pt(maA)}L${pt(bolsa)}`} stroke={K} strokeWidth={4} />
        <ellipse cx={bolsa[0]} cy={bolsa[1]} rx={13} ry={9} fill={K} />
      </>
    );
  };

/* =================== filtros, luz, fumaça, poeira =================== */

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
    <filter id="blur6" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="6" />
    </filter>
    <filter id="blur3" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="3" />
    </filter>
    <filter id="fumaca" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="60" />
    </filter>
    <filter id="nuvemPo" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="26" />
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
      <stop offset="0" stopColor="#FFF8E6" stopOpacity="1" />
      <stop offset="0.25" stopColor={OURO_CLARO} stopOpacity="0.85" />
      <stop offset="0.6" stopColor={OURO} stopOpacity="0.3" />
      <stop offset="1" stopColor={OURO} stopOpacity="0" />
    </radialGradient>
    <radialGradient id="vinheta" cx="0.5" cy="0.45" r="0.75">
      <stop offset="0.55" stopColor="#000" stopOpacity="0" />
      <stop offset="1" stopColor="#000" stopOpacity="0.85" />
    </radialGradient>
    <linearGradient id="ceuVale" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#050403" />
      <stop offset="0.42" stopColor="#1A1209" />
      <stop offset="0.6" stopColor="#4E3514" />
      <stop offset="0.68" stopColor="#120C06" />
    </linearGradient>
    <linearGradient id="corredor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#0E0D0B" />
      <stop offset="0.5" stopColor="#1B1813" />
      <stop offset="1" stopColor="#0A0908" />
    </linearGradient>
    <radialGradient id="lua">
      <stop offset="0" stopColor="#FFF4D6" stopOpacity="1" />
      <stop offset="0.5" stopColor={OURO_CLARO} stopOpacity="0.9" />
      <stop offset="1" stopColor={OURO} stopOpacity="0" />
    </radialGradient>
    <linearGradient id="rastro" x1="0" x2="1">
      <stop offset="0" stopColor={OURO} stopOpacity="0" />
      <stop offset="0.7" stopColor={OURO_CLARO} stopOpacity="0.8" />
      <stop offset="1" stopColor="#FFF8E6" stopOpacity="1" />
    </linearGradient>
  </defs>
);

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
        return <polygon key={k} points={`${x + sx - 6},${topo} ${x + sx + 6},${topo} ${x + sb + 22},${base} ${x + sb - 22},${base}`} fill="url(#feixe)" opacity={Math.max(0, o)} filter="url(#blur6)" />;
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
  return Array.from({ length: 80 }, () => ({ x: r() * W, y: r() * H, v: 10 + r() * 26, a: 20 + r() * 50, f: r() * 6.28, s: 1.5 + r() * 4.5, p: 0.4 + r() * 1.6 }));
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

/** Explosão de poeira dourada: partículas radiais com arrasto + clarão + nuvem de pó. */
const Estouro: React.FC<{ x: number; y: number; t0: number; t: number; n?: number; forca?: number; seed?: number; abertura?: [number, number]; nuvem?: boolean; vida?: number }> = ({
  x,
  y,
  t0,
  t,
  n = 70,
  forca = 1,
  seed = 1,
  abertura = [0, 360],
  nuvem = true,
  vida = 1.5,
}) => {
  const d = t - t0;
  if (d < 0 || d > vida + 0.2) return null;
  const r = rng(seed);
  const ps = Array.from({ length: n }, () => {
    const ang = (abertura[0] + r() * (abertura[1] - abertura[0])) * R;
    return { ang, v: (500 + r() * 1300) * forca, s: 2 + r() * 6, k: 2.2 + r() * 2.5, g: 120 + r() * 260 };
  });
  return (
    <g>
      {nuvem && (
        <g filter="url(#nuvemPo)" opacity={lin(d, 0, vida, 0.55, 0, Easing.out(Easing.quad))}>
          {[-1, -0.5, 0, 0.5, 1].map((k) => (
            <ellipse key={k} cx={x + k * (120 + d * 420) * forca} cy={y - 30 - d * 60} rx={(140 + d * 260) * forca} ry={(70 + d * 110) * forca} fill="#6E5A3C" />
          ))}
        </g>
      )}
      <g style={{ mixBlendMode: "screen" }}>
        <circle cx={x} cy={y} r={(120 + d * 900) * forca} fill="url(#explosao)" opacity={lin(d, 0, 0.3, 0.95, 0, Easing.out(Easing.quad))} />
        {ps.map((p, k) => {
          const dist = (p.v * (1 - Math.exp(-p.k * d))) / p.k;
          const px = x + Math.cos(p.ang) * dist;
          const py = y - Math.sin(p.ang) * dist + p.g * d * d;
          const o = lin(d, 0, vida, 1, 0, Easing.in(Easing.quad));
          return <circle key={k} cx={px} cy={py} r={p.s * 2.4 * (1 - d / (vida * 1.4))} fill="url(#cisco)" opacity={o} />;
        })}
      </g>
    </g>
  );
};

const Chao: React.FC<{ y: number; brilho?: number }> = ({ y, brilho = 1 }) => (
  <g>
    <rect x={-400} y={y} width={W + 800} height={H} fill="#050505" />
    <rect x={-400} y={y - 1} width={W + 800} height={3} fill={OURO} opacity={0.22 * brilho} filter="url(#blur6)" />
  </g>
);

/** Câmera: push-in contínuo + flutuação de mão. */
const Cam: React.FC<{ t: number; a: number; b: number; z: [number, number]; cx?: number; cy?: number; dx?: [number, number]; dy?: [number, number]; e?: (x: number) => number; children: React.ReactNode }> = ({
  t,
  a,
  b,
  z,
  cx = 540,
  cy = 1100,
  dx = [0, 0],
  dy = [0, 0],
  e = Easing.linear,
  children,
}) => {
  const k = lin(t, a, b, 0, 1, e);
  const s = z[0] + (z[1] - z[0]) * k;
  const fx = Math.sin(t * 0.7) * 5 + Math.sin(t * 1.9) * 2 + dx[0] + (dx[1] - dx[0]) * k;
  const fy = Math.cos(t * 0.6) * 4 + Math.sin(t * 1.4) * 2 + dy[0] + (dy[1] - dy[0]) * k;
  return <g transform={`translate(${cx + fx},${cy + fy}) scale(${s}) translate(${-cx},${-cy})`}>{children}</g>;
};

/* =================== cenários =================== */

/** Pé gigante com caneleira (espaço local: chão em y=0, dedos para +x). */
const PeGigante: React.FC<{ x: number; chao: number; desc: number; s?: number }> = ({ x, chao, desc, s = 1 }) => (
  <g transform={`translate(${x},${chao - desc}) scale(${s})`}>
    <Sombra luz="cima" rim={1} halo={0.7}>
      <polygon points="-190,-2200 190,-2200 150,-300 -120,-300" fill={K} />
      <polygon points="-210,-1100 215,-1100 175,-420 -150,-420" fill={K} />
      <ellipse cx={20} cy={-250} rx={150} ry={110} fill={K} />
      <path d="M-130,-150 Q-150,0 -40,0 L360,0 Q430,-10 410,-80 Q330,-190 120,-250 Z" fill={K} />
      {[0, 1, 2, 3, 4].map((k) => (
        <circle key={k} cx={380 - k * 30} cy={-34 + k * 2} r={38 - k * 4} fill={K} />
      ))}
      <ellipse cx={-110} cy={-60} rx={70} ry={62} fill={K} />
    </Sombra>
    <g stroke={OURO} strokeWidth={4} opacity={0.4} fill="none">
      <path d="M-200,-1000 L205,-1000" />
      <path d="M-185,-800 L195,-800" />
      <path d="M-170,-600 L185,-600" />
      <path d="M-40,-200 L250,-140" />
      <path d="M-70,-110 L300,-70" />
    </g>
  </g>
);

const Vale: React.FC<{ t: number; luz?: number; sol?: number }> = ({ t, luz = 1, sol }) => (
  <g>
    <rect x={-400} y={-400} width={W + 800} height={H + 800} fill="url(#ceuVale)" />
    {sol !== undefined && (
      <g style={{ mixBlendMode: "screen" }}>
        <circle cx={540 + Math.cos(sol * Math.PI) * 360} cy={1080 - Math.sin(sol * Math.PI) * 520} r={160} fill="url(#lua)" opacity={0.9} />
      </g>
    )}
    <Fumaca t={t} i={0.6 * luz} />
    <Arq luz="cima" rim={0.85 * luz}>
      <path d={`M-400,1180 Q-100,960 200,1060 Q330,1100 440,1250 L440,${H + 400} L-400,${H + 400} Z`} fill="#070604" />
      <path d={`M1480,1150 Q1180,980 900,1080 Q760,1130 650,1260 L650,${H + 400} L1480,${H + 400} Z`} fill="#070604" />
      <rect x={-400} y={1300} width={W + 800} height={H} fill="#040403" />
    </Arq>
  </g>
);

/** Exército: fila de soldados pequenos com lanças, todos numa só passada de filtro. */
const Exercito: React.FC<{ t: number; x0: number; chao: number; n: number; s: number; recua?: number; treme?: number; rindo?: number; dir?: 1 | -1 }> = ({ t, x0, chao, n, s, recua = 0, treme = 0, rindo = 0, dir = -1 }) => {
  const r = rng(11);
  const soldados = Array.from({ length: n }, (_, k) => ({ dx: k * 120 + r() * 40, dy: (k % 2) * 40 + r() * 10, f: r() * 6.28, h: 0.9 + r() * 0.2 }));
  return (
    <g transform={`translate(${x0},${chao}) scale(${s})`}>
      <Sombra luz="cima" rim={0.9} halo={0.6}>
        {soldados.map((sd, k) => {
          const fase = recua > 0 ? t * 5 + sd.f : 0;
          let pose = recua > 0 ? caminhada(fase) : viva(POSES.de_pe, t + sd.f, 1);
          if (rindo > 0) pose = misturar(pose, POSES.rindo, rindo * (0.6 + 0.4 * Math.abs(Math.sin(t * 14 + sd.f))));
          const c = corpo(pose, t + sd.f, "tunica", (j) => <path d={`M${pt(soma(j.maA, [0, 60]))}L${pt(soma(j.maA, [10, -300]))}`} stroke={K} strokeWidth={9} />);
          const jx = treme * Math.sin(t * 60 + sd.f * 3) * 5;
          const pulo = rindo * Math.abs(Math.sin(t * 14 + sd.f)) * 10;
          return (
            <g key={k} transform={`translate(${sd.dx + jx - recua * 160},${sd.dy - pulo}) scale(${dir * sd.h},${sd.h}) translate(0,${-c.baixo})`}>
              {c.els}
            </g>
          );
        })}
      </Sombra>
    </g>
  );
};

const Pedra: React.FC<{ x: number; y: number; s?: number; brilho?: number; seed?: number }> = ({ x, y, s = 1, brilho = 1, seed = 3 }) => {
  const r = rng(seed);
  const pts = Array.from({ length: 11 }, (_, k) => {
    const a = (k / 11) * Math.PI * 2;
    const rr = 1 + (r() - 0.5) * 0.28;
    return `${(Math.cos(a) * 46 * rr).toFixed(1)},${(Math.sin(a) * 34 * rr).toFixed(1)}`;
  }).join(" ");
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <Arq luz="cima" rim={brilho}>
        <polygon points={pts} fill="#050505" />
      </Arq>
    </g>
  );
};

/* =================== cenas =================== */

const descidaPe = (u: number) => {
  // u = tempo relativo à pisada; 0..1 = altura (1 = no alto, 0 = no chão)
  if (u >= 0) return 0;
  const k = Math.min(1, -u / 0.5);
  return k * k;
};

const Cena1: React.FC<{ t: number }> = ({ t }) => {
  if (t < C1b) {
    const desc = descidaPe(t - T_PISA) * 1500;
    const d = t - T_PISA;
    return (
      <Cam t={t} a={0} b={C1b} z={[1.04, 1.12]} cy={1500}>
        <Fumaca t={t + 3} i={0.7} />
        <Chao y={1500} brilho={d > 0 ? 1.4 : 0.3} />
        {d > 0 && (
          <g style={{ mixBlendMode: "screen" }} opacity={lin(d, 0, 1.2, 1, 0.35)}>
            {[-1, 1].map((k) => (
              <path key={k} d={`M${470 + k * 160},1500 l${k * 120},30 l${k * 60},-10 l${k * 140},40 l${k * 90},-6`} stroke={OURO_CLARO} strokeWidth={5} fill="none" filter="url(#blur3)" />
            ))}
          </g>
        )}
        <PeGigante x={420} chao={1500} desc={desc} s={1.15} />
        <Estouro x={330} y={1500} t0={T_PISA} t={t} n={60} abertura={[95, 175]} seed={5} />
        <Estouro x={900} y={1500} t0={T_PISA} t={t} n={60} abertura={[5, 85]} seed={6} />
        <Poeira t={t} i={0.5} />
      </Cam>
    );
  }
  // contra-plongée: o gigante ri (ombros sacudindo)
  const k = Math.abs(Math.sin((t - C1b) * 15));
  const pose = misturar(POSES.de_pe, POSES.rindo, 0.75 + 0.25 * k);
  return (
    <Cam t={t} a={C1b} b={S[1]} z={[1.0, 1.08]} cy={1700}>
      <Fumaca t={t} i={0.8} />
      <Feixe x={700} base={1900} topo={-200} i={0.6} t={t} l0={200} l1={600} />
      <g transform={`translate(0,${-k * 14})`}>
        <Figura pose={pose} x={500} chao={2080} t={t} s={2.6} traje="tunica" extra={armaduraGolias(40)} luz="dir" />
      </g>
      <Poeira t={t} i={0.6} />
    </Cam>
  );
};

const Mesa: React.FC<{ t: number }> = ({ t }) => (
  <Cam t={t} a={S[1]} b={C2b} z={[1.0, 1.08]} cy={1100}>
    <Feixe x={540} topo={300} base={1220} l0={50} l1={430} i={1.1} t={t} />
    <path d="M540,0 L540,290" stroke="#222" strokeWidth={6} />
    <Arq luz="cima">
      <path d="M460,330 Q540,250 620,330 Z" fill="#050505" />
    </Arq>
    <Figura pose={viva(POSES.sentado_mesa, t, 0.6)} x={520} chao={1250} t={t} s={1.1} traje="moderno" />
    <Arq luz="cima">
      <polygon points="120,1180 960,1180 1040,1260 40,1260" fill="#0A0907" />
      <rect x={80} y={1260} width={40} height={400} fill="#060504" />
      <rect x={960} y={1260} width={40} height={400} fill="#060504" />
    </Arq>
    {[
      [300, 1205, -8],
      [400, 1215, 6],
      [520, 1200, -3],
      [650, 1212, 9],
      [760, 1204, -6],
      [460, 1222, 14],
    ].map(([x, y, a], k) => (
      <g key={k} transform={`translate(${x},${y}) rotate(${a}) scale(1,0.38)`}>
        <rect x={-62} y={-80} width={124} height={160} fill="#1D1912" stroke={OURO} strokeWidth={3} opacity={0.95} />
        <text x={0} y={-10} textAnchor="middle" fontFamily="Anton" fontSize={54} fill={OURO}>
          R$
        </text>
        <rect x={-40} y={20} width={80} height={8} fill={OURO} opacity={0.5} />
        <rect x={-40} y={42} width={60} height={8} fill={OURO} opacity={0.5} />
      </g>
    ))}
  </Cam>
);

const Quarto: React.FC<{ t: number }> = ({ t }) => (
  <Cam t={t} a={C2b} b={C2c} z={[1.08, 1.0]} cy={1150}>
    <Arq luz="esq">
      <rect x={640} y={420} width={300} height={380} fill="#050505" />
    </Arq>
    <g style={{ mixBlendMode: "screen" }}>
      <rect x={660} y={440} width={260} height={340} fill={OURO_CLARO} opacity={0.18} />
      <circle cx={820} cy={540} r={50} fill="url(#lua)" opacity={0.85} />
      <polygon points="660,440 920,440 520,1380 -80,1380" fill="url(#feixe)" opacity={0.35} filter="url(#blur18)" />
    </g>
    <rect x={785} y={440} width={10} height={340} fill="#050505" />
    <rect x={660} y={605} width={260} height={10} fill="#050505" />
    <Arq luz="esq">
      <rect x={60} y={1080} width={760} height={180} rx={20} fill="#080706" />
      <rect x={60} y={940} width={50} height={320} fill="#080706" />
      <rect x={860} y={1130} width={140} height={130} fill="#080706" />
    </Arq>
    <text x={930} y={1115} textAnchor="middle" fontFamily="Anton" fontSize={52} fill={OURO} opacity={0.6 + 0.4 * (Math.floor(t * 2) % 2)} style={{ filter: "drop-shadow(0 0 10px #D4A24C)" }}>
      03:14
    </text>
    <Figura pose={viva(POSES.sentado_cama, t, 0.8)} x={470} chao={1250} t={t} s={1.1} traje="moderno" luz="esq" />
  </Cam>
);

const Corredor: React.FC<{ t: number }> = ({ t }) => {
  const vx = 540;
  const vy = 1000;
  const piscar = Math.sin(t * 37) > 0.6 ? 0.35 : 1;
  return (
    <Cam t={t} a={C2c} b={C2d} z={[1.0, 1.14]} cy={1050}>
      <rect width={W} height={H} fill="url(#corredor)" />
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const z = 1 / (1 + k * 0.7);
        const w = 300 * z;
        const y = vy - 760 * z;
        return <rect key={k} x={vx - w} y={y - 24 * z} width={w * 2} height={36 * z} fill={OURO_CLARO} opacity={(k === 2 ? piscar : 1) * (0.9 - k * 0.12)} style={{ filter: "blur(2px)" }} />;
      })}
      <g style={{ mixBlendMode: "screen" }}>
        <polygon points={`${vx - 300},236 ${vx + 300},236 ${vx + 700},1700 ${vx - 700},1700`} fill="url(#feixe)" opacity={0.25} filter="url(#blur18)" />
      </g>
      <Arq luz="cima" rim={0.6}>
        {[0, 1, 2, 3].map((k) => {
          const z1 = 1 / (1 + k * 0.9);
          const z2 = 1 / (1 + k * 0.9 + 0.35);
          const xa = vx - 620 * z1;
          const xb = vx - 620 * z2;
          return (
            <React.Fragment key={k}>
              <polygon points={`${xa},${vy - 560 * z1} ${xb},${vy - 560 * z2} ${xb},${vy + 620 * z2} ${xa},${vy + 620 * z1}`} fill="#060505" />
              <polygon points={`${W - xa},${vy - 560 * z1} ${W - xb},${vy - 560 * z2} ${W - xb},${vy + 620 * z2} ${W - xa},${vy + 620 * z1}`} fill="#060505" />
            </React.Fragment>
          );
        })}
      </Arq>
      <polygon points={`0,${H} ${W},${H} ${vx + 60},${vy + 40} ${vx - 60},${vy + 40}`} fill="#000" opacity={0.25} />
      <Figura pose={viva(POSES.cabisbaixo, t, 0.7)} x={540} chao={1560} t={t} s={1.15} traje="moderno" />
    </Cam>
  );
};

const GiganteGrita: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const grito = Math.sin((t - a) * 22) * 1.5;
  return (
    <Cam t={t} a={a} b={b} z={[1.0, 1.18]} cy={900}>
      <Fumaca t={t} i={1} />
      <Feixe x={540} base={1500} topo={-100} i={0.5} t={t} l0={300} l1={700} />
      <Figura pose={{ ...POSES.lanca, tronco: 6 + grito, cabeca: 20 }} x={380} chao={2250} t={t} s={3.0} traje="tunica" extra={armaduraGolias(20, false)} luz="dir" />
      <Poeira t={t} i={0.6} />
    </Cam>
  );
};

const Cena2: React.FC<{ t: number }> = ({ t }) => {
  if (t < C2b) return <Mesa t={t} />;
  if (t < C2c) return <Quarto t={t} />;
  if (t < C2d) return <Corredor t={t} />;
  return (
    <>
      <GiganteGrita t={t} a={C2d} b={S[2]} />
      <Estouro x={540} y={900} t0={T_PERDER} t={t} n={50} nuvem={false} seed={9} />
    </>
  );
};

const Cena3: React.FC<{ t: number }> = ({ t }) => {
  const perto = t >= C3b;
  const pulso = Math.max(0, 1 - Math.abs(t - T_PEDRA - 0.1) / 0.5);
  return (
    <Cam t={t} a={perto ? C3b : S[2]} b={perto ? S[3] : C3b} z={perto ? [1.6, 1.85] : [1.0, 1.3]} cy={1040}>
      <Fumaca t={t} i={0.8} />
      <Chao y={1080} brilho={1} />
      <Feixe x={540} base={1080} i={0.9 + pulso * 0.8} t={t} l0={40} l1={230} />
      <Pedra x={540} y={1052} s={1.5} brilho={1 + pulso} />
      <Estouro x={540} y={1052} t0={T_PEDRA} t={t} n={40} forca={0.35} nuvem={false} seed={12} />
      <Poeira t={t} i={0.9} />
    </Cam>
  );
};

const Cena4: React.FC<{ t: number }> = ({ t }) => {
  if (t < C4b)
    return (
      <Cam t={t} a={S[3]} b={C4b} z={[1.0, 1.1]} cy={1150}>
        <Vale t={t} />
        <Figura pose={viva(POSES.lanca, t, 1)} x={170} chao={1130} t={t} s={1.35} traje="tunica" extra={armaduraGolias(10)} luz="dir" />
        <Exercito t={t} x0={700} chao={1150} n={6} s={0.36} dir={-1} />
        <Poeira t={t} i={0.5} />
      </Cam>
    );
  if (t < C4c) {
    const grito = Math.sin((t - C4b) * 18) * 2;
    return (
      <Cam t={t} a={C4b} b={C4c} z={[1.12, 1.0]} cy={1500}>
        <Vale t={t} />
        <Figura pose={{ ...POSES.lanca, tronco: -10 + grito, cabeca: -6 }} x={420} chao={2100} t={t} s={2.6} traje="tunica" extra={armaduraGolias(30)} luz="dir" />
        <Poeira t={t} i={0.6} />
      </Cam>
    );
  }
  if (t < C4d) {
    const sol = lin(t, C4c, C4d, 0.15, 0.85, Easing.linear);
    return (
      <Cam t={t} a={C4c} b={C4d} z={[1.0, 1.06]} cy={1150}>
        <Vale t={t} sol={sol} luz={t > T_NOITE ? 0.6 : 1} />
        <Figura pose={viva(POSES.lanca, t, 1.5)} x={360} chao={1220} t={t} s={1.6} traje="tunica" extra={armaduraGolias(20)} luz="cima" />
        <Poeira t={t} i={0.5} />
      </Cam>
    );
  }
  const recua = lin(t, C4d, S[4], 0, 1, Easing.linear);
  return (
    <Cam t={t} a={C4d} b={S[4]} z={[1.15, 1.25]} cy={1250}>
      <Vale t={t} />
      <Exercito t={t} x0={-40} chao={1360} n={9} s={0.85} recua={recua} treme={1} dir={-1} />
      <Poeira t={t} i={0.5} />
    </Cam>
  );
};

const Cena5: React.FC<{ t: number }> = ({ t }) => {
  if (t < C5b) {
    // câmera desce do gigante até o menino
    const k = lin(t, S[4], S[4] + 1.0, 0, 1);
    return (
      <g transform={`translate(0,${-k * 1500})`}>
        <Vale t={t} />
        <Figura pose={viva(POSES.lanca, t, 1)} x={300} chao={2550} t={t} s={4.4} traje="tunica" extra={armaduraGolias(18)} luz="dir" />
        <rect x={-400} y={2560} width={W + 800} height={1500} fill="#040403" />
        <Feixe x={600} base={3150} topo={1600} i={0.8} t={t} l0={60} l1={240} />
        <Figura pose={caminhada(t * 6)} x={300 + (t - S[4]) * 150} chao={3150} t={t} s={0.75} traje="tunica" extra={apetrechosDavi(t, null)} />
        <Poeira t={t} i={0.5} />
      </g>
    );
  }
  if (t < C5c) {
    const par = (t - C5b) * 140;
    return (
      <Cam t={t} a={C5b} b={C5c} z={[1.0, 1.08]} cy={1250}>
        <rect x={-400} y={-400} width={W + 800} height={H + 800} fill="url(#ceuVale)" />
        <g transform={`translate(${-par * 0.3},0)`}>
          <Fumaca t={t} i={0.6} />
        </g>
        <g transform={`translate(${-par},0)`}>
          <Arq luz="cima" rim={0.7}>
            <path d="M-200,1240 Q300,1120 700,1200 Q1100,1280 1700,1180 L1700,2000 L-200,2000 Z" fill="#060504" />
          </Arq>
        </g>
        <Feixe x={540} base={1320} i={0.8} t={t} l0={70} l1={300} />
        <Figura pose={caminhada(t * 6)} x={480} chao={1320} t={t} s={1.3} traje="tunica" extra={apetrechosDavi(t, null)} />
        <Chao y={1320} brilho={0.6} />
        <Poeira t={t} i={0.7} />
      </Cam>
    );
  }
  if (t < C5d) {
    const acende = (k: number) => lin(t, C5c + 0.25 + k * 0.22, C5c + 0.45 + k * 0.22, 0.15, 1.3);
    return (
      <Cam t={t} a={C5c} b={C5d} z={[1.0, 1.12]} cy={1250}>
        <Fumaca t={t} i={0.8} />
        <Chao y={1150} brilho={0.8} />
        <Feixe x={540} base={1150} i={0.9} t={t} l0={90} l1={420} />
        <g transform="translate(540,700)">
          <path d={`M-30,-500 Q${-10 + Math.sin(t * 2) * 10},-200 0,${-40 + Math.sin(t * 2) * 6}`} stroke="#000" strokeWidth={8} fill="none" />
          <ellipse cx={0} cy={-30} rx={60} ry={34} fill="#050505" stroke={OURO_CLARO} strokeWidth={3} />
        </g>
        {[0, 1, 2, 3, 4].map((k) => (
          <Pedra key={k} x={300 + k * 120} y={1125 - (k % 2) * 10} s={0.95} brilho={acende(k)} seed={20 + k} />
        ))}
        <Poeira t={t} i={0.8} />
      </Cam>
    );
  }
  const k = Math.abs(Math.sin((t - C5d) * 15));
  return (
    <Cam t={t} a={C5d} b={S[5]} z={[1.0, 1.1]} cy={1250}>
      <Vale t={t} />
      <g transform={`translate(0,${-k * 10})`}>
        <Figura pose={misturar(POSES.de_pe, POSES.rindo, 0.7 + 0.3 * k)} x={300} chao={1250} t={t} s={1.9} traje="tunica" extra={armaduraGolias(30)} luz="dir" />
      </g>
      <Figura pose={viva(POSES.de_pe, t, 0.5)} x={820} chao={1330} t={t} s={0.55} dir={-1} traje="tunica" extra={apetrechosDavi(t, null)} />
      <Exercito t={t} x0={640} chao={1180} n={4} s={0.32} rindo={1} dir={-1} />
      <Poeira t={t} i={0.5} />
    </Cam>
  );
};

const Cena6: React.FC<{ t: number }> = ({ t }) => {
  const perto = t >= C6b;
  const luz = lin(t, S[5], S[5] + 1.2, 0.3, 1.25);
  return (
    <Cam t={t} a={perto ? C6b : S[5]} b={perto ? S[6] : C6b} z={perto ? [1.55, 1.7] : [1.15, 1.35]} cy={perto ? 900 : 1000} dx={perto ? [-60, -60] : [0, 0]}>
      <Fumaca t={t} i={0.9} />
      <Feixe x={540} topo={-300} base={1500} i={luz} t={t} l0={60} l1={360} />
      <Figura pose={viva(POSES.olhando_cima, t, 0.6)} x={520} chao={1500} t={t} s={1.6} traje="tunica" extra={apetrechosDavi(t, null)} />
      <Chao y={1500} brilho={luz} />
      <Poeira t={t} i={0.9} />
    </Cam>
  );
};

const Cena7: React.FC<{ t: number }> = ({ t }) => {
  if (t < C7b) {
    const giro = (t - S[6]) * (14 + (t - S[6]) * 10);
    const centro: P2 = [540, 760];
    const rastro = Array.from({ length: 14 }, (_, k) => giro - k * 0.16);
    return (
      <Cam t={t} a={S[6]} b={C7b} z={[1.0, 1.15]} cy={1000}>
        <Fumaca t={t} i={1} />
        <Feixe x={540} base={1500} i={1.1} t={t} l0={80} l1={380} />
        <Chao y={1500} brilho={1.2} />
        <Figura pose={viva(POSES.funda, t, 0.3)} x={480} chao={1500} t={t} s={1.55} traje="tunica" extra={apetrechosDavi(t, giro, false)} />
        <g style={{ mixBlendMode: "screen" }}>
          {rastro.map((g, k) => {
            const a: P2 = [centro[0] + Math.cos(g) * 150, centro[1] + Math.sin(g) * 62 - 46];
            return <circle key={k} cx={a[0]} cy={a[1]} r={18 - k} fill="url(#cisco)" opacity={1 - k / 14} />;
          })}
          <ellipse cx={centro[0]} cy={centro[1] - 46} rx={150} ry={62} fill="none" stroke={OURO_CLARO} strokeWidth={4} opacity={0.35} filter="url(#blur3)" />
        </g>
        <Estouro x={540} y={760} t0={S[6]} t={t} n={50} forca={0.8} nuvem={false} seed={14} />
        <Poeira t={t} i={1} />
      </Cam>
    );
  }
  if (t < C7c) {
    const k = lin(t, C7b, C7c, 0, 1, Easing.linear);
    const x = -100 + k * 1300;
    const y = 1000 - Math.sin(k * Math.PI) * 120;
    return (
      <g>
        <rect width={W} height={H} fill={PRETO} />
        <g transform={`translate(${-k * 200},0)`} opacity={0.6}>
          <Vale t={t} luz={0.6} />
        </g>
        <g style={{ mixBlendMode: "screen" }}>
          <polygon points={`${x - 760},${y - 4} ${x},${y - 28} ${x},${y + 28} ${x - 760},${y + 4}`} fill="url(#rastro)" filter="url(#blur6)" />
          <circle cx={x} cy={y} r={70} fill="url(#explosao)" opacity={0.7} />
        </g>
        <g transform={`translate(${x},${y}) rotate(${k * 720})`}>
          <Pedra x={0} y={0} s={0.8} brilho={1.6} />
        </g>
        <Poeira t={t} i={0.7} />
      </g>
    );
  }
  if (t < C7d) {
    const d = t - T_ACERTO;
    const recuo = d > 0 ? lin(d, 0, 0.5, 0, 1, Easing.out(Easing.cubic)) : 0;
    const k = lin(t, C7c, T_ACERTO, 0, 1, Easing.linear);
    return (
      <Cam t={t} a={C7c} b={C7d} z={[1.0, 1.05]} cy={800}>
        <Fumaca t={t} i={1} />
        <Figura pose={{ ...POSES.lanca, tronco: -6 - recuo * 18, cabeca: 4 - recuo * 30 }} x={430} chao={2250} t={t} s={3.0} traje="tunica" extra={armaduraGolias(28, false)} luz="dir" />
        {d < 0 && (
          <g>
            <g style={{ mixBlendMode: "screen" }}>
              <polygon points={`${1180 - k * 700 + 500},${700} ${1180 - k * 700},${680} ${1180 - k * 700},${720}`} fill="url(#rastro)" transform={`rotate(180 ${1180 - k * 700} 700)`} />
            </g>
            <Pedra x={1180 - k * 700} y={700} s={0.5} brilho={1.5} />
          </g>
        )}
        <Estouro x={480} y={700} t0={T_ACERTO} t={t} n={90} forca={1.2} nuvem={false} seed={16} />
      </Cam>
    );
  }
  // queda em câmera lenta
  const q = lin(t, C7d, T_CHAO, 0, 1, Easing.in(Easing.cubic));
  return (
    <Cam t={t} a={C7d} b={S[7]} z={[1.0, 1.08]} cy={1350}>
      <Vale t={t} />
      <Figura pose={{ ...POSES.de_pe, cabeca: -30, bracoA: [60 + q * 80, 40], bracoB: [-60 - q * 60, -40] }} x={330} chao={1330} t={t} s={1.9} traje="tunica" extra={armaduraGolias(60 + q * 80, false)} luz="dir" rotacao={-q * 84} />
      <Figura pose={viva(POSES.arremesso, t, 0.3)} x={900} chao={1340} t={t} s={0.6} dir={-1} traje="tunica" extra={apetrechosDavi(t, null, false)} />
      <Estouro x={100} y={1330} t0={T_CHAO} t={t} n={90} forca={1.3} abertura={[20, 160]} seed={18} />
      <Estouro x={-150} y={1330} t0={T_CHAO + 0.05} t={t} n={50} forca={1} abertura={[30, 150]} seed={19} />
      <Poeira t={t} i={0.6} />
    </Cam>
  );
};

const Cena8: React.FC<{ t: number }> = ({ t }) => {
  const levanta = lin(t, C8b, C8b + 1.6, 0, 1);
  const ergue = lin(t, C8c, C8c + 0.8, 0, 1);
  let pose = misturar(POSES.sentado_cama, POSES.de_pe, levanta);
  pose = misturar(pose, POSES.erguendo, ergue);
  if (t < C8b) pose = misturar(POSES.sentado_cama, { ...POSES.sentado_cama, cabeca: 10, tronco: 12 }, lin(t, S[7] + 0.8, C8b, 0, 1));
  const luz = lin(t, S[7], S[8] - 0.5, 0.25, 1.6);
  const largura = lin(t, S[7], C8c + 1, 80, 520);
  const z: [number, number] = t < C8b ? [1.3, 1.4] : t < C8c ? [1.15, 1.0] : [1.0, 0.92];
  const raios = t >= C8c ? lin(t, C8c, C8c + 0.8, 0, 1) : 0;
  return (
    <Cam t={t} a={t < C8b ? S[7] : t < C8c ? C8b : C8c} b={t < C8b ? C8b : t < C8c ? C8c : S[8]} z={z} cy={1150}>
      <Fumaca t={t} i={1} />
      {raios > 0 && (
        <g style={{ mixBlendMode: "screen" }} opacity={raios * 0.8}>
          {Array.from({ length: 14 }, (_, i) => {
            const a = ((i * 360) / 14 + t * 6) * R;
            const b = a + 0.06;
            return <polygon key={i} points={`540,700 ${540 + Math.cos(a) * 1800},${700 + Math.sin(a) * 1800} ${540 + Math.cos(b) * 1800},${700 + Math.sin(b) * 1800}`} fill={OURO} opacity={0.14} filter="url(#blur6)" />;
          })}
        </g>
      )}
      <Feixe x={540} topo={-400} base={1300} i={luz} t={t} l0={largura * 0.3} l1={largura} />
      <Chao y={1300} brilho={luz} />
      <Figura pose={viva(pose, t, 0.6)} x={520} chao={1300} t={t} s={1.15} traje="moderno" rim={Math.min(1, 0.4 + luz * 0.5)} />
      <Estouro x={540} y={900} t0={T_CAIR} t={t} n={90} forca={1.1} nuvem={false} seed={21} />
      <Poeira t={t} i={0.5 + luz * 0.4} />
    </Cam>
  );
};

const Cena9: React.FC<{ t: number }> = ({ t }) => (
  <Cam t={t} a={S[8]} b={DURACAO_S} z={[1.0, 1.1]} cy={1000}>
    <Fumaca t={t} i={1.3} />
    <Feixe x={540} topo={-400} base={1700} i={lin(t, S[8], S[8] + 1, 0.3, 0.7) * lin(t, FADE_A - 0.2, FADE_B, 1, 0)} t={t} l0={150} l1={520} />
    <Poeira t={t} i={0.9 * lin(t, FADE_A - 0.2, FADE_B, 1, 0)} />
  </Cam>
);

/* =================== sobreposições =================== */

const PAGINAS: Palavra[][] = (() => {
  const out: Palavra[][] = [];
  let cur: Palavra[] = [];
  PALAVRAS.forEach((p, i) => {
    cur.push(p);
    const prox = PALAVRAS[i + 1];
    const fimFrase = /[.,:!?…]$/.test(p.w);
    const dentroOuro = p.ouro && prox?.ouro && prox.cena === p.cena && !fimFrase;
    const chars = cur.map((c) => c.w).join(" ").length;
    if (!prox || prox.cena !== p.cena || fimFrase || (!dentroOuro && (cur.length >= 3 || chars >= 14))) {
      out.push(cur);
      cur = [];
    }
  });
  return out;
})();

const Legenda: React.FC<{ t: number }> = ({ t }) => {
  const i = PAGINAS.findIndex((pg, k) => {
    const prox = PAGINAS[k + 1];
    const fim = !prox ? FIM_FALA + 0.3 : Math.min(prox[0].t - 0.04, pg[pg.length - 1].f + 0.7);
    return t >= pg[0].t - 0.04 && t < fim;
  });
  if (i < 0) return null;
  const pg = PAGINAS[i];
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: 1320, display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline", gap: "0 32px" }}>
      {pg.map((p, k) => {
        const d = t - p.t;
        const txt = p.w.replace(/[,.:;…]+$/, "").toUpperCase();
        const tam = p.ouro ? 138 : 112;
        const base: React.CSSProperties = { fontFamily: "Anton, 'Bebas Neue', sans-serif", fontSize: tam, lineHeight: 1.15, display: "inline-block" };
        if (d < -0.04)
          return (
            <span key={k} style={{ ...base, visibility: "hidden" }}>
              {txt}
            </span>
          );
        const sc = interpolate(d, [0, 0.07, 0.16], [0.4, 1.18, 1], { extrapolateRight: "clamp" });
        const tr = p.impacto && d < 0.4 ? (1 - d / 0.4) ** 2 * 14 : 0;
        return (
          <span
            key={k}
            style={{
              ...base,
              color: p.ouro ? OURO : BRANCO,
              transform: `translate(${Math.sin(t * 95) * tr}px, ${Math.cos(t * 81) * tr}px) scale(${sc})`,
              opacity: interpolate(d, [0, 0.04], [0, 1], { extrapolateRight: "clamp" }),
              WebkitTextStroke: "3px rgba(0,0,0,0.85)",
              paintOrder: "stroke fill",
              textShadow: p.ouro ? "0 0 30px rgba(212,162,76,0.75), 0 6px 18px rgba(0,0,0,0.9)" : "0 6px 18px rgba(0,0,0,0.95)",
            }}
          >
            {txt}
          </span>
        );
      })}
    </div>
  );
};

const tremida = (t: number) => {
  let s = 0;
  for (const [ti, a] of IMPACTOS) {
    const d = t - ti;
    if (d >= 0 && d < 0.45) s += a * (1 - d / 0.45) ** 2;
  }
  // tremor do pé no loop final
  const u = t - T_LOOP;
  if (u > 0) s += 6 + u * 14;
  return [Math.sin(t * 91) * s, Math.cos(t * 77) * s];
};
const soco = (t: number) => {
  let z = 1;
  for (const [ti, a] of IMPACTOS) {
    const d = t - ti;
    if (d >= 0 && d < 0.35) z += (a / 400) * (1 - d / 0.35) ** 2;
  }
  return z;
};

const TextoCTA: React.FC<{ t: number; a: number; b: number; children: React.ReactNode; top?: number; tam?: number }> = ({ t, a, b, children, top = 560, tam = 132 }) => {
  if (t < a - 0.02 || t > b + 0.3) return null;
  const d = t - a;
  const sc = interpolate(d, [0, 0.1, 0.22], [2.2, 0.94, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sai = lin(t, b - 0.05, b + 0.25, 1, 0);
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top, textAlign: "center", fontFamily: "Anton", fontSize: tam, lineHeight: 1.04, color: BRANCO, opacity: sai, transform: `scale(${sc * (1 + (1 - sai) * 0.1)})`, textShadow: "0 8px 28px rgba(0,0,0,0.95)" }}>
      {children}
    </div>
  );
};

/* =================== vídeo =================== */

export const GiganteShort: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const cena = Math.max(0, S.findIndex((c, i) => t >= c && t < S[i + 1]));
  const palcos = [Cena1, Cena2, Cena3, Cena4, Cena5, Cena6, Cena7, Cena8, Cena9];
  const Palco = palcos[Math.min(cena, palcos.length - 1)];

  const flashCorte = Math.max(0, ...CORTES.map((c) => (t >= c && t < c + 0.14 ? 0.5 * (1 - (t - c) / 0.14) : 0)));
  const flashAcerto = t >= T_ACERTO ? Math.max(0, 1 - (t - T_ACERTO) / 0.35) ** 1.4 : 0;
  const preto = Math.max(
    ...MERGULHOS.map((c) => Math.max(0, 1 - Math.abs(t - c) / 0.22) ** 0.8),
    S[5] <= t && t < S[5] + 0.45 ? lin(t, S[5], S[5] + 0.45, 1, 0) : 0, // silêncio antes do versículo
    lin(t, FADE_A, FADE_B, 0, 1, Easing.linear),
  );
  const [sx, sy] = tremida(t);
  const z = soco(t);
  const marca = lin(t, C9c, C9c + 0.5, 0, 1) * lin(t, FADE_A, FADE_B, 1, 0);
  const ref = lin(t, S[5] + 0.8, S[5] + 1.4, 0, 1) * lin(t, S[6] - 0.2, S[6], 1, 0);

  return (
    <AbsoluteFill style={{ background: PRETO }}>
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px) scale(${z})` }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
          <Defs />
          <rect width={W} height={H} fill={PRETO} />
          <Palco t={t} />
          <rect width={W} height={H} fill="url(#vinheta)" />
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#FFF3D6", opacity: flashCorte, mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ background: "#FFFFFF", opacity: flashAcerto }} />

      {/* textos da cena 6 e da cena 9 */}
      <div style={{ position: "absolute", top: 300, left: 0, right: 0, textAlign: "center", opacity: ref, fontFamily: "'Cormorant Garamond', Georgia, serif", fontWeight: 600, fontSize: 84, color: OURO_CLARO, letterSpacing: 2, textShadow: "0 0 26px rgba(212,162,76,0.65)", transform: `translateY(${(1 - ref) * 20}px)` }}>
        {TEXTOS.versiculo}
      </div>
      <TextoCTA t={t} a={S[8] + 0.05} b={C9b}>
        {TEXTOS.cta1.split(" ").map((w, i, arr) => (
          <span key={i} style={{ color: i === arr.length - 1 ? OURO : BRANCO, textShadow: i === arr.length - 1 ? "0 0 34px rgba(212,162,76,0.8), 0 8px 28px rgba(0,0,0,0.95)" : undefined }}>
            {w}{" "}
          </span>
        ))}
      </TextoCTA>
      <TextoCTA t={t} a={C9b} b={C9c}>
        {TEXTOS.cta2.split(" ").map((w, i, arr) => (
          <span key={i} style={{ color: i >= arr.length - 1 ? OURO : BRANCO, textShadow: i >= arr.length - 1 ? "0 0 34px rgba(212,162,76,0.8), 0 8px 28px rgba(0,0,0,0.95)" : undefined }}>
            {w}{" "}
          </span>
        ))}
      </TextoCTA>
      <div style={{ position: "absolute", top: 600, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: marca, transform: `scale(${0.9 + 0.1 * marca})` }}>
        <div style={{ width: 160 * marca, height: 3, background: OURO, boxShadow: `0 0 16px ${OURO}` }} />
        <div style={{ fontFamily: "Anton", fontSize: 92, letterSpacing: 12, color: OURO, textShadow: `0 0 ${30 + 14 * Math.sin(t * 4)}px rgba(212,162,76,0.85)`, margin: "20px 0", textAlign: "center", lineHeight: 1.05 }}>
          {TEXTOS.marca}
        </div>
        <div style={{ width: 160 * marca, height: 3, background: OURO, boxShadow: `0 0 16px ${OURO}` }} />
      </div>

      <Legenda t={t} />

      {/* "Assista até o final." fixo no topo durante a cena 1 */}
      {t < S[1] && (
        <div style={{ position: "absolute", top: 250, left: 0, right: 0, textAlign: "center", fontFamily: "Anton", fontSize: 46, letterSpacing: 5, color: OURO, opacity: lin(t, 0.2, 0.4, 0, 0.95) * lin(t, S[1] - 0.15, S[1], 1, 0), textShadow: "0 0 18px rgba(212,162,76,0.6), 0 3px 10px #000" }}>
          {TEXTOS.topo.toUpperCase()}
        </div>
      )}

      <AbsoluteFill style={{ background: "#000", opacity: preto }} />

      {/* loop: o pé gigante volta a descer no preto */}
      {t >= T_LOOP && (
        <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px)` }}>
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
            <Defs />
            <g transform={`translate(540,1500) scale(1.04) translate(-540,-1500)`}>
              <PeGigante x={420} chao={1500} desc={descidaPe(t - DURACAO_S - T_PISA) * 1500} s={1.15} />
            </g>
          </svg>
        </AbsoluteFill>
      )}

      {/* barra de progresso dourada */}
      <div style={{ position: "absolute", top: 0, left: 0, height: 8, width: `${(t / DURACAO_S) * 100}%`, background: `linear-gradient(90deg, ${OURO}, ${OURO_CLARO})`, boxShadow: `0 0 14px ${OURO}` }} />

      <Audio src={staticFile(AUDIO)} />
    </AbsoluteFill>
  );
};

/* =================== capa do Short =================== */
export const CapaGigante: React.FC = () => {
  const t = 2.2;
  return (
    <AbsoluteFill style={{ background: PRETO }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <Defs />
        <rect width={W} height={H} fill={PRETO} />
        <Vale t={t} />
        <Figura pose={POSES.lanca} x={330} chao={1500} t={t} s={2.5} traje="tunica" extra={armaduraGolias(24)} luz="dir" />
        <Feixe x={820} topo={-300} base={1480} i={1.3} t={t} l0={40} l1={200} />
        <Figura pose={POSES.olhando_cima} x={810} chao={1480} t={t} s={0.55} dir={-1} traje="tunica" extra={apetrechosDavi(t, null)} />
        <Poeira t={t} i={1} />
        <rect width={W} height={H} fill="url(#vinheta)" />
      </svg>
      <div style={{ position: "absolute", top: 300, left: 50, right: 50, textAlign: "center", fontFamily: "Anton", lineHeight: 1.02 }}>
        <div style={{ fontSize: 140, color: BRANCO, textShadow: "0 8px 24px rgba(0,0,0,0.95)" }}>O SEU GIGANTE</div>
        <div style={{ fontSize: 160, color: OURO, textShadow: "0 0 34px rgba(212,162,76,0.8), 0 8px 24px rgba(0,0,0,0.9)" }}>VAI CAIR</div>
      </div>
      <div style={{ position: "absolute", top: 1600, left: 0, right: 0, textAlign: "center", fontFamily: "Anton", fontSize: 40, letterSpacing: 10, color: OURO, opacity: 0.9 }}>
        PALAVRA QUE LEVANTA
      </div>
    </AbsoluteFill>
  );
};
