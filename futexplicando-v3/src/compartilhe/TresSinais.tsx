/**
 * ============================================================================
 *  PALAVRA QUE LEVANTA · Shorts · "3 sinais de que Deus está te preparando"
 *  1080×1920 · 30 fps · ~52 s · loop perfeito (a última frase emenda na primeira)
 * ============================================================================
 *
 *  EXPORTAR EM MP4 (dentro de futexplicando-v3):
 *    com a narração-guia:     npx remotion render Short-TresSinais videos/compartilhe/tres_sinais.mp4 --codec=h264 --crf=18 --audio-bitrate=192k
 *    só trilha (p/ a sua voz): npx remotion render Short-TresSinais videos/compartilhe/tres_sinais_SO_TRILHA.mp4 --props='{"narracao":false}' --codec=h264 --crf=18
 *
 *  AJUSTES (bloco LINHA DO TEMPO):
 *   - TEXTO / TEMPOS: narração e início de cada palavra. Com a sua gravação:
 *       python3 tools/tempos_pregacao.py src/compartilhe/TresSinais.tsx sua_narracao.wav
 *   - PLANOS: cada plano começa num trecho da fala. img = foto (public/compartilhe/imagens.json),
 *     cena = cena em código, corte "flash" = corte seco com clarão.
 *   - SINAIS: os 3 sinais (número, título, trecho onde entra). O placar do topo acende um a um.
 *   - Trilha/efeitos: python3 tools/trilha_sinais.py [sua_narracao_com_silencio.wav]
 * ============================================================================
 */
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import manifesto from "../../public/compartilhe/imagens.json";
import { Defs as DefsFiguras } from "../pregacao/Filme";
import { Figura, POSES, misturar, viva } from "../palavra/Silhuetas";

/* ============================ LINHA DO TEMPO ============================ */

export const FPS = 30;
export const FALA_INICIO = 0.2;
export const CAUDA = 0.5;
export const WPM = 160;

export const TEXTO = `
*Deus* está te *preparando* pra algo *grande...* se essas *três coisas* estão acontecendo com você.
Primeira: você está sendo esquecido. Quando Samuel foi ungir o próximo rei, ninguém chamou Davi. Ele estava no campo, cuidando das ovelhas. E foi *exatamente ele* que *Deus escolheu.*
Segunda: as portas estão se fechando. O Espírito Santo impediu Paulo de pregar na Ásia. Não era rejeição. Era direção. Deus estava *abrindo* a *Macedônia.*
Terceira: você está sozinho. Jacó ficou só naquela noite. E foi sozinho que ele *encontrou Deus,* e saiu de lá com um *nome novo.*
Deus não te esqueceu. Ele te escondeu. Porque o que Ele está preparando pra você *ainda não cabe* onde você está.
Escreve "eu estou sendo preparado". Porque, se você está sendo *esquecido,* se as *portas* estão se fechando, e se você está *sozinho...*
`;

export const TEMPOS: number[] = [0.13, 0.56, 0.84, 1.10, 1.54, 1.76, 2.02, 2.86, 3.02, 3.30, 3.56, 3.90, 4.14, 4.68, 4.94, 5.80, 6.52, 6.84, 7.04, 7.72, 8.68, 8.86, 9.20, 9.44, 9.76, 9.90, 10.22, 11.02, 11.22, 11.56, 12.22, 12.48, 12.62, 12.84, 13.40, 13.64, 13.84, 14.64, 14.76, 14.96, 15.68, 16.12, 16.28, 16.52, 17.48, 18.30, 18.48, 18.86, 19.00, 19.24, 20.14, 20.30, 20.64, 20.90, 21.44, 21.74, 21.94, 22.22, 22.40, 23.16, 23.34, 23.54, 24.34, 24.56, 25.52, 25.88, 26.20, 26.56, 26.76, 27.92, 28.74, 29.00, 29.26, 30.42, 30.60, 30.86, 31.16, 31.46, 32.14, 32.26, 32.46, 32.88, 33.06, 33.28, 33.68, 34.34, 34.52, 34.72, 34.90, 35.04, 35.26, 35.32, 35.58, 36.44, 36.78, 37.02, 37.32, 38.12, 38.30, 38.66, 39.58, 39.80, 39.90, 40.02, 40.22, 40.36, 40.86, 41.06, 41.90, 42.06, 42.32, 42.54, 42.76, 43.18, 43.92, 44.30, 44.54, 44.86, 45.24, 46.14, 46.32, 46.50, 46.76, 46.90, 47.16, 48.04, 48.16, 48.32, 48.64, 48.78, 49.00, 49.70, 49.88, 50.04, 50.34, 50.50];

export const PLANOS: Plano[] = [
  { em: 0, cena: "gancho" },
  // SINAL 1
  { em: "Primeira", img: "c3_sozinho", mov: "aproxima", corte: "flash" },
  { em: "Quando Samuel", cena: "irmaos" },
  { em: "Ele estava", img: "s1_campo", mov: "esq" },
  { em: "E foi exatamente", cena: "coroa" },
  // SINAL 2
  { em: "Segunda", cena: "portas", corte: "flash" },
  { em: "O Espírito", img: "c3_estrada", mov: "aproxima" },
  { em: "Não era", cena: "direcao", corte: "flash" },
  { em: "Deus estava", cena: "mapa", corte: "flash" },
  // SINAL 3
  { em: "Terceira", img: "m2_rua", mov: "aproxima", corte: "flash" },
  { em: "Jacó ficou", img: "s3_tenda", mov: "afasta" },
  { em: "E foi sozinho", cena: "noite" },
  // FECHAMENTO
  { em: "Deus não te", img: "s4_caverna", mov: "aproxima", corte: "flash" },
  { em: "Porque o que", img: "s4_monte", mov: "sobe" },
  { em: "ainda não cabe", img: "s4_bracos", mov: "afasta" },
  // CHAMADO + recapitulação (emenda no gancho)
  { em: "Escreve", cena: "comentario", corte: "flash" },
  { em: "Porque, se você", cena: "recap" },
];

export const SINAIS = [
  { em: "Primeira", n: "1", titulo: ["VOCÊ ESTÁ SENDO", "ESQUECIDO"], curto: "ESQUECIDO", recap: "esquecido," },
  { em: "Segunda", n: "2", titulo: ["AS PORTAS ESTÃO", "SE FECHANDO"], curto: "PORTAS FECHADAS", recap: "portas" },
  { em: "Terceira", n: "3", titulo: ["VOCÊ ESTÁ", "SOZINHO"], curto: "SOZINHO", recap: "sozinho..." },
];
export const COMENTARIO = "Eu estou sendo preparado 🙏";

export const AUDIO_TRILHA = "compartilhe/sinais_trilha.wav";
export const AUDIO_MIX = "compartilhe/sinais_mix.wav";

/* ======================================================================== */

export const W = 1080;
export const H = 1920;
const PRETO = "#0B0B0B";
const OURO = "#D4A24C";
const OURO_CLARO = "#F1CF85";
const BRANCO = "#F5F5F5";
const VERMELHO = "#E0473C";

export type Mov = "aproxima" | "afasta" | "esq" | "dir" | "sobe" | "desce";
export type Plano = { em: string | number; n?: number; img?: string; cena?: string; mov?: Mov; corte?: "flash" | "luz" };

/* ------------------------------ utilidades ------------------------------ */

const ease = Easing.bezier(0.45, 0, 0.25, 1);
const lin = (t: number, a: number, b: number, va: number, vb: number, e: (x: number) => number = ease) =>
  b <= a ? (t < a ? va : vb) : interpolate(t, [a, b], [va, vb], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
};
const limpa = (w: string) => w.replace(/[^\wÀ-ú]/g, "").toLowerCase();
const mola = (t: number, ini: number, damping = 12, stiffness = 140) => (t < ini ? 0 : spring({ frame: (t - ini) * FPS, fps: FPS, config: { damping, stiffness } }));

/* ------------------------- fala: palavras com tempo ------------------------- */

type Palavra = { w: string; t: number; f: number; ouro: boolean };
const FALA: Palavra[] = (() => {
  const brutas: { w: string; ouro: boolean }[] = [];
  let ouro = false;
  TEXTO.trim().split(/\s+/).forEach((tok) => {
    if (tok.startsWith("*")) ouro = true;
    brutas.push({ w: tok.replace(/\*/g, ""), ouro });
    if (/\*[.,:;!?…"]*$/.test(tok)) ouro = false;
  });
  let ts = TEMPOS.slice();
  if (ts.length !== brutas.length) {
    let t = 0;
    ts = brutas.map((p) => {
      const ini = t;
      t += (60 / WPM) * (0.55 + (0.45 * Math.min(p.w.length, 10)) / 5);
      if (/[.!?]$/.test(p.w)) t += 0.4;
      else if (/[:;,]$/.test(p.w)) t += 0.18;
      return ini;
    });
  }
  return brutas.map((p, i) => ({ ...p, t: FALA_INICIO + ts[i], f: FALA_INICIO + (i + 1 < ts.length ? Math.min(ts[i + 1], ts[i] + 0.9) : ts[i] + 0.6) }));
})();
const idx = (em: string, n = 0): number => {
  const alvo = em.split(/\s+/).map(limpa);
  let achou = 0;
  for (let i = 0; i + alvo.length <= FALA.length; i++) {
    if (alvo.every((a, k) => limpa(FALA[i + k].w) === a)) {
      if (achou === n) return i;
      achou++;
    }
  }
  throw new Error(`Trecho não encontrado na fala: "${em}"`);
};
const quando = (em: string | number, n = 0): number => (typeof em === "number" ? em : FALA[idx(em, n)].t);
const fimDe = (em: string, n = 0) => {
  const i = idx(em, n) + em.split(/\s+/).length - 1;
  return FALA[i].f;
};

const FIM_FALA = FALA[FALA.length - 1].f;
export const DURACAO_S = Math.round((FIM_FALA + CAUDA) * 10) / 10;
export const DURACAO = Math.round(DURACAO_S * FPS);

type PlanoR = Plano & { ini: number; fim: number; idx: number };
const PLANOS_R: PlanoR[] = PLANOS.map((p, i) => ({ ...p, idx: i, ini: quando(p.em, p.n) - (i > 0 ? 0.08 : 0), fim: 0 })).map((p, i, arr) => ({
  ...p,
  fim: i + 1 < arr.length ? arr[i + 1].ini : DURACAO_S,
}));
const plano = (cena: string) => PLANOS_R.find((p) => p.cena === cena)!;

const T_SINAIS = SINAIS.map((s) => quando(s.em));
const T_FIM_TITULO = SINAIS.map((s, k) => fimDe(["você está sendo esquecido.", "as portas estão se fechando.", "você está sozinho."][k], 0) + 0.25);
const T_TRES = quando("três coisas");
const T_ESCOLHEU = quando("Deus escolheu.");
const T_REJ = quando("rejeição.");
const T_DIR = quando("Era direção.") + 0.05;
const T_ABRINDO = quando("abrindo");
const T_NOME = quando("nome novo.");
const T_ENCONTROU = quando("encontrou Deus,");
const T_ESQUECEU = quando("Deus não te esqueceu.");
const T_ESCONDEU = quando("escondeu.");
const T_CABE = quando("ainda não cabe");
const T_ESCREVE = quando("Escreve");
const T_RECAP = [quando("esquecido,", 1), quando("portas", 1), quando("sozinho...", 2)];
/** Impactos que tremem a câmera. */
const IMPACTOS: [number, number][] = [
  [quando("grande..."), 14],
  ...T_SINAIS.map((t) => [t + 0.02, 24] as [number, number]),
  [T_ESCOLHEU, 18],
  [T_DIR, 18],
  [T_NOME, 16],
  [T_ESCONDEU, 18],
  ...T_RECAP.map((t) => [t, 8] as [number, number]),
];

/* ------------------------------ câmera ------------------------------ */

const camera = (t: number) => {
  let x = Math.sin(t * 0.73) * 4 + Math.sin(t * 1.91 + 1) * 2.2;
  let y = Math.cos(t * 0.61) * 3.5 + Math.sin(t * 2.3 + 2) * 1.8;
  let r = Math.sin(t * 0.37) * 0.25;
  IMPACTOS.forEach(([ti, a]) => {
    const d = t - ti;
    if (d >= 0 && d < 0.6) {
      const k = a * Math.exp(-d / 0.14);
      x += Math.sin(d * 63) * k;
      y += Math.cos(d * 51) * k * 0.8;
      r += Math.sin(d * 40) * k * 0.02;
    }
  });
  return `translate(${x}px, ${y}px) rotate(${r}deg) scale(1.03)`;
};

/* ------------------------------ defs SVG ------------------------------ */

const Defs: React.FC = () => (
  <defs>
    <filter id="fum" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="70" />
    </filter>
    <filter id="b24" x="-50%" y="-20%" width="200%" height="140%">
      <feGaussianBlur stdDeviation="24" />
    </filter>
    <filter id="b8" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="8" />
    </filter>
    <filter id="b3">
      <feGaussianBlur stdDeviation="3" />
    </filter>
    <linearGradient id="raio" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={OURO_CLARO} stopOpacity="0.95" />
      <stop offset="0.6" stopColor={OURO} stopOpacity="0.3" />
      <stop offset="1" stopColor={OURO} stopOpacity="0" />
    </linearGradient>
    <radialGradient id="cis">
      <stop offset="0" stopColor="#FFE6A8" stopOpacity="1" />
      <stop offset="0.35" stopColor={OURO_CLARO} stopOpacity="0.7" />
      <stop offset="1" stopColor={OURO} stopOpacity="0" />
    </radialGradient>
    <radialGradient id="sol">
      <stop offset="0" stopColor="#FFF6DE" stopOpacity="1" />
      <stop offset="0.25" stopColor={OURO_CLARO} stopOpacity="0.75" />
      <stop offset="0.6" stopColor={OURO} stopOpacity="0.22" />
      <stop offset="1" stopColor={OURO} stopOpacity="0" />
    </radialGradient>
    <linearGradient id="chao" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#0d0c0a" />
      <stop offset="1" stopColor="#030303" />
    </linearGradient>
    <linearGradient id="ouroMetal" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFF1C4" />
      <stop offset="0.45" stopColor={OURO_CLARO} />
      <stop offset="1" stopColor="#8E6420" />
    </linearGradient>
    <linearGradient id="madeira" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#1a120b" />
      <stop offset="0.5" stopColor="#2a1d12" />
      <stop offset="1" stopColor="#140e08" />
    </linearGradient>
  </defs>
);

/* --------------------- atmosfera: fumaça, poeira, grão, vinheta --------------------- */

const NUVENS = (() => {
  const r = rng(7);
  return Array.from({ length: 9 }, () => ({ x: r() * W, y: 150 + r() * 1650, rx: 260 + r() * 260, ry: 160 + r() * 140, v: (r() - 0.5) * 40, f: r() * 6 }));
})();
const Fumaca: React.FC<{ t: number; i?: number; cor?: string }> = ({ t, i = 1, cor = "#8A7B66" }) => (
  <g filter="url(#fum)" opacity={0.22 * i}>
    {NUVENS.map((n, k) => {
      const x = ((n.x + n.v * t + W * 3) % (W + 900)) - 450;
      return <ellipse key={k} cx={x} cy={n.y + Math.sin(t * 0.25 + n.f) * 60} rx={n.rx} ry={n.ry} fill={cor} opacity={0.5 + 0.5 * Math.sin(t * 0.3 + n.f)} />;
    })}
  </g>
);
const CISCOS = (() => {
  const r = rng(42);
  return Array.from({ length: 80 }, () => ({ x: r() * W, y: r() * H, v: 10 + r() * 26, a: 20 + r() * 50, f: r() * 6.28, s: 1.2 + r() * 3.4, p: 0.4 + r() * 1.6 }));
})();
const Poeira: React.FC<{ t: number; i?: number }> = ({ t, i = 1 }) => (
  <g style={{ mixBlendMode: "screen" }}>
    {CISCOS.map((c, k) => {
      const y = (((c.y - c.v * t) % H) + H) % H;
      const o = (0.3 + 0.7 * Math.abs(Math.sin(t * c.p + c.f))) * i;
      return <circle key={k} cx={c.x + Math.sin(t * 0.4 * c.p + c.f) * c.a} cy={y} r={c.s * 2.6} fill="url(#cis)" opacity={Math.min(1, o)} />;
    })}
  </g>
);
const Atmosfera: React.FC<{ t: number }> = ({ t }) => (
  <>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <Defs />
      <Fumaca t={t} i={0.7} />
      <Poeira t={t} i={0.7} />
    </svg>
    <AbsoluteFill style={{ background: "rgba(212,162,76,1)", mixBlendMode: "soft-light", opacity: 0.12 }} />
    <AbsoluteFill style={{ backgroundImage: `url(${staticFile("pregacao/grao.png")})`, backgroundPosition: `${Math.floor((t * 37) % 7) * 73}px ${Math.floor((t * 53) % 5) * 91}px`, mixBlendMode: "overlay", opacity: 0.1 }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 48%, rgba(0,0,0,0) 48%, rgba(0,0,0,0.88) 100%)" }} />
  </>
);

/** Feixe de luz âmbar vindo de um ponto. */
const Feixe: React.FC<{ x: number; y?: number; base: number; l0: number; l1: number; i: number; t: number; ang?: number }> = ({ x, y = -80, base, l0, l1, i, t, ang = 0 }) => {
  if (i <= 0.001) return null;
  const tremor = 1 + Math.sin(t * 7.3) * 0.025 + Math.sin(t * 2.1) * 0.03;
  const poly = (a: number, b: number) => `${x - a},${y} ${x + a},${y} ${x + b},${base} ${x - b},${base}`;
  return (
    <g style={{ mixBlendMode: "screen" }} opacity={Math.min(1.6, i * tremor)} transform={`rotate(${ang} ${x} ${y})`}>
      <polygon points={poly(l0 * 1.6, l1 * 1.35)} fill="url(#raio)" filter="url(#b24)" opacity={0.45} />
      <polygon points={poly(l0, l1)} fill="url(#raio)" filter="url(#b24)" opacity={0.8} />
      <polygon points={poly(l0 * 0.35, l1 * 0.4)} fill="url(#raio)" filter="url(#b8)" opacity={0.55} />
    </g>
  );
};

/* ------------------------------ fotos ------------------------------ */

const MAN = manifesto as Record<string, { arquivo: string }>;
const TRATAMENTO = "brightness(0.66) contrast(1.3) saturate(0.78) sepia(0.36)";
const movimento = (mov: Mov, k: number) => {
  switch (mov) {
    case "aproxima": return { s: 1.05 + 0.15 * k, x: 0, y: 0 };
    case "afasta": return { s: 1.2 - 0.15 * k, x: 0, y: 0 };
    case "esq": return { s: 1.15, x: 0.05 - 0.1 * k, y: 0 };
    case "dir": return { s: 1.15, x: -0.05 + 0.1 * k, y: 0 };
    case "sobe": return { s: 1.13, x: 0, y: 0.035 - 0.07 * k };
    case "desce": return { s: 1.13, x: 0, y: -0.035 + 0.07 * k };
  }
};
const Foto: React.FC<{ nome: string; t: number; ini: number; fim: number; mov: Mov; seed: number; brilho?: number; filtro?: string }> = ({ nome, t, ini, fim, mov, seed, brilho = 1, filtro = TRATAMENTO }) => {
  const item = MAN[nome];
  if (!item) throw new Error(`Imagem fora do manifesto: ${nome}`);
  const k = lin(t, ini - 0.4, fim + 0.4, 0, 1, Easing.linear);
  const m = movimento(mov, k);
  const ry = Math.sin(t * 0.4 + seed) * 2.2;
  const rx = Math.cos(t * 0.33 + seed) * 1.4;
  return (
    <AbsoluteFill style={{ filter: `${filtro} brightness(${brilho})`, overflow: "hidden", perspective: 1400 }}>
      <Img src={staticFile(`compartilhe/${item.arquivo}`)} style={{ position: "absolute", inset: 0, width: W, height: H, objectFit: "cover", transform: `translate(${m.x * W}px, ${m.y * H}px) rotateY(${ry}deg) rotateX(${rx}deg) scale(${m.s * 1.03})` }} />
    </AbsoluteFill>
  );
};

/* ------------------------------ poses ------------------------------ */

const CABISBAIXO = { tronco: 9, cabeca: 38, bracoA: [6, 2] as [number, number], bracoB: [-4, -2] as [number, number], pernaA: [4, 2] as [number, number], pernaB: [-4, -2] as [number, number] };
const AJOELHADO = { tronco: 6, cabeca: 22, bracoA: [28, 40] as [number, number], bracoB: [22, 34] as [number, number], pernaA: [92, -88] as [number, number], pernaB: [-4, -92] as [number, number] };

/* ------------------- palco escuro (gancho = fim, para o loop emendar) ------------------- */

/** Fundo comum do gancho e da recapitulação: breu, um feixe dourado e alguém de cabeça baixa. */
const Breu: React.FC<{ t: number; luz: number; ergue?: number }> = ({ t, luz, ergue = 0 }) => {
  const chao = 1200;
  const pose = viva(misturar(CABISBAIXO, POSES.de_pe, ergue), t, 0.7);
  return (
    <AbsoluteFill style={{ background: "#060504", overflow: "hidden" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <Defs />
        <DefsFiguras />
        <Fumaca t={t} i={1.3} />
        <Feixe x={540} base={chao + 80} l0={60} l1={330} i={0.55 + 0.5 * luz} t={t} />
        <rect x={-50} y={chao - 10} width={W + 100} height={H - chao + 60} fill="url(#chao)" />
        <ellipse cx={540} cy={chao + 18} rx={300 + 80 * luz} ry={34} fill={OURO} opacity={0.28 + 0.3 * luz} filter="url(#b24)" />
        <Figura pose={pose} x={540} chao={chao} t={t} s={0.85} veu={false} rim={0.7 + 0.8 * luz} luz="cima" />
        <Poeira t={t} i={0.6 + 0.6 * luz} />
      </svg>
    </AbsoluteFill>
  );
};

/** Os 3 espaços do gancho: aparecem vazios em "três coisas". */
const Slots: React.FC<{ t: number; ini: number; cheios: number[]; y: number; escala?: number }> = ({ t, ini, cheios, y, escala = 1 }) => (
  <div style={{ position: "absolute", top: y, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 34 * escala }}>
    {[0, 1, 2].map((k) => {
      const e = mola(t, ini + k * 0.12, 11, 170);
      const c = cheios[k];
      return (
        <div key={k} style={{ width: 200 * escala, height: 200 * escala, borderRadius: 30 * escala, border: `${6 * escala}px solid ${c > 0 ? OURO : "rgba(245,245,245,0.75)"}`, background: c > 0 ? `rgba(212,162,76,${0.25 * c})` : "rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${e * (1 + 0.15 * Math.max(0, c - 0.6) * Math.exp(-0))})`, opacity: Math.min(1, e * 1.4), boxShadow: c > 0 ? `0 0 ${40 * c}px rgba(212,162,76,0.8)` : "0 6px 24px rgba(0,0,0,0.8)" }}>
          <span style={{ fontFamily: "Anton", fontSize: 120 * escala, color: c > 0 ? OURO_CLARO : "rgba(245,245,245,0.85)", textShadow: "0 4px 18px rgba(0,0,0,0.9)" }}>{c > 0.5 ? "✓" : k + 1}</span>
        </div>
      );
    })}
  </div>
);

/** Gancho: "DEUS ESTÁ TE PREPARANDO" bate palavra a palavra; "PRA ALGO GRANDE" em ouro; 3 espaços vazios. */
const Gancho: React.FC<{ t: number }> = ({ t }) => {
  const linhas: { w: string; i: number; tam: number; cor: string }[][] = [
    [{ w: "DEUS", i: 0, tam: 210, cor: OURO }, { w: "ESTÁ", i: 1, tam: 150, cor: BRANCO }],
    [{ w: "TE", i: 2, tam: 150, cor: BRANCO }, { w: "PREPARANDO", i: 3, tam: 150, cor: BRANCO }],
  ];
  const g = quando("pra algo grande...");
  const tres = T_TRES;
  const sai = lin(t, T_SINAIS[0] - 0.25, T_SINAIS[0], 1, 0);
  // quadro 0 já com o título inteiro (miniatura + loop): o "bater" só vale depois do 1º quadro do loop
  const bate = (ti: number) => mola(t, ti - 0.06, 10, 220);
  return (
    <AbsoluteFill style={{ opacity: sai }}>
      <Breu t={t} luz={lin(t, g, g + 0.6, 0, 1)} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.65), rgba(0,0,0,0) 55%)" }} />
      <div style={{ position: "absolute", top: 270, left: 0, right: 0, textAlign: "center" }}>
        {linhas.map((l, k) => (
          <div key={k} style={{ display: "flex", justifyContent: "center", alignItems: "baseline", gap: 26 }}>
            {l.map((p) => {
              const s = p.i === 0 ? 1 : bate(FALA[p.i].t);
              return (
                <span key={p.i} style={{ fontFamily: "Anton", fontSize: p.tam, lineHeight: 1.02, color: p.cor, display: "inline-block", transform: `scale(${0.4 + 0.6 * s})`, opacity: Math.min(1, s * 2), WebkitTextStroke: "3px rgba(0,0,0,0.5)", paintOrder: "stroke fill", textShadow: p.cor === OURO ? "0 0 40px rgba(212,162,76,0.8), 0 8px 30px rgba(0,0,0,0.95)" : "0 8px 30px rgba(0,0,0,0.95)" }}>
                  {p.w}
                </span>
              );
            })}
          </div>
        ))}
        {(() => {
          const s = bate(g);
          return (
            <div style={{ marginTop: 10, fontFamily: "Anton", fontSize: 128, lineHeight: 1.05, color: OURO_CLARO, transform: `scale(${s < 0.01 ? 0 : 0.5 + 0.5 * s})`, opacity: Math.min(1, s * 2), textShadow: "0 0 50px rgba(241,207,133,0.85), 0 8px 30px rgba(0,0,0,0.95)" }}>PRA ALGO GRANDE</div>
          );
        })()}
      </div>
      {t >= tres - 0.1 && (
        <>
          <div style={{ position: "absolute", top: 1236, left: 0, right: 0, textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: 44, letterSpacing: 4, color: BRANCO, opacity: lin(t, tres - 0.1, tres + 0.2, 0, 1), textShadow: "0 4px 16px rgba(0,0,0,0.95)" }}>SE ESSAS 3 COISAS ESTÃO</div>
          <div style={{ position: "absolute", top: 1290, left: 0, right: 0, textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: 44, letterSpacing: 4, color: BRANCO, opacity: lin(t, tres + 0.3, tres + 0.6, 0, 1), textShadow: "0 4px 16px rgba(0,0,0,0.95)" }}>ACONTECENDO COM VOCÊ</div>
          <Slots t={t} ini={tres} cheios={[0, 0, 0]} y={1380} escala={0.85} />
        </>
      )}
    </AbsoluteFill>
  );
};

/* ------------------------------ sinal 1 ------------------------------ */

/** Os 7 filhos de Jessé passam diante de Samuel; a luz passa por todos e nenhum é o escolhido. */
const Irmaos: React.FC<{ t: number; ini: number; fim: number }> = ({ t, ini, fim }) => {
  const d = t - ini;
  const chao = 1300;
  const L = fim - ini;
  const varre = lin(d, 0.2, L - 0.1, 120, 960, Easing.inOut(Easing.sin));
  const xs = [140, 270, 400, 540, 680, 810, 940];
  return (
    <AbsoluteFill style={{ background: "#070605", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${1.04 + d * 0.012})` }}>
        <Foto nome="s1_duna" t={t} ini={ini} fim={fim} mov="dir" seed={3} filtro="brightness(0.38) contrast(1.3) saturate(0.6) sepia(0.5) blur(3px)" />
      </AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <Defs />
        <DefsFiguras />
        <rect x={-50} y={chao - 10} width={W + 100} height={H - chao + 60} fill="url(#chao)" />
        <Feixe x={varre} base={chao + 60} l0={20} l1={120} i={0.9} t={t} />
        {xs.map((x, k) => {
          const perto = Math.exp(-(((x - varre) / 90) ** 2));
          const passou = varre > x + 60;
          return (
            <g key={k} opacity={passou ? 0.55 : 1}>
              <Figura pose={viva(passou ? CABISBAIXO : POSES.de_pe, t + k, 0.6)} x={x} chao={chao} t={t + k * 0.7} s={0.62 + (k % 2) * 0.05} veu={false} rim={0.25 + perto * 1.2} luz="cima" />
            </g>
          );
        })}
      </svg>
      {/* contador: nenhum dos 7 */}
      <div style={{ position: "absolute", top: 330, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 18 }}>
        {xs.map((x, k) => {
          const on = varre > x + 60;
          return <div key={k} style={{ width: 70, height: 70, borderRadius: 35, border: `4px solid ${on ? VERMELHO : "rgba(245,245,245,0.4)"}`, color: VERMELHO, fontFamily: "Anton", fontSize: 50, lineHeight: "62px", textAlign: "center", transform: `scale(${on ? 1 : 0.85})` }}>{on ? "✕" : ""}</div>;
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Um pastor sozinho no monte; a coroa de luz desce sobre ele: "Deus escolheu". */
const Coroa: React.FC<{ t: number; ini: number; fim: number }> = ({ t, ini }) => {
  const d = t - ini;
  const chao = 1290;
  const desce = lin(t, T_ESCOLHEU - 0.9, T_ESCOLHEU, 0, 1, Easing.out(Easing.cubic));
  const pousa = t >= T_ESCOLHEU;
  const brilho = pousa ? Math.exp(-(t - T_ESCOLHEU) / 0.5) : 0;
  const yC = interpolate(desce, [0, 1], [-200, chao - 520]);
  const pose = viva(misturar(POSES.de_pe, POSES.bracos_abertos, lin(t, T_ESCOLHEU, T_ESCOLHEU + 0.6, 0, 1)), t, 0.6);
  return (
    <AbsoluteFill style={{ background: "#0A0805", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${1.08 + d * 0.015})` }}>
        <Foto nome="m4_raios" t={t} ini={ini} fim={ini + 6} mov="aproxima" seed={6} filtro="brightness(0.6) contrast(1.3) saturate(0.8) sepia(0.45)" />
      </AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <Defs />
        <DefsFiguras />
        <circle cx={540} cy={chao - 330} r={420 + 260 * brilho} fill="url(#sol)" opacity={0.25 + 0.6 * desce + 0.4 * brilho} />
        <Feixe x={540} base={chao + 40} l0={30} l1={220} i={0.4 + 0.8 * desce} t={t} />
        <path d={`M -50 ${chao + 20} C 250 ${chao - 60} 420 ${chao - 30} 540 ${chao - 8} C 680 ${chao + 10} 860 ${chao - 50} 1130 ${chao + 30} L 1130 ${H} L -50 ${H} Z`} fill="#040302" />
        {/* cajado */}
        <path d={`M 612 ${chao} L 618 ${chao - 340} q 4 -40 -30 -42`} stroke="#050403" strokeWidth={9} fill="none" strokeLinecap="round" />
        <Figura pose={pose} x={540} chao={chao} t={t} s={1.0} veu={false} rim={0.7 + 1.2 * desce} luz="cima" />
        {/* coroa */}
        <g transform={`translate(540 ${yC}) scale(${1 + 0.15 * brilho})`} opacity={lin(desce, 0, 0.15, 0, 1)}>
          <g filter="url(#b24)" opacity={0.8}>
            <path d="M -80 0 L -90 -70 L -45 -30 L 0 -95 L 45 -30 L 90 -70 L 80 0 Z" fill={OURO_CLARO} />
          </g>
          <path d="M -80 0 L -90 -70 L -45 -30 L 0 -95 L 45 -30 L 90 -70 L 80 0 Z" fill="url(#ouroMetal)" stroke="#6E4A12" strokeWidth={3} />
          <rect x={-82} y={-6} width={164} height={18} rx={4} fill="url(#ouroMetal)" stroke="#6E4A12" strokeWidth={3} />
          {[-90, 0, 90].map((x, k) => <circle key={k} cx={x} cy={k === 1 ? -95 : -70} r={9} fill="#FFF6DE" />)}
        </g>
        <Poeira t={t} i={0.6 + desce} />
      </svg>
      <AbsoluteFill style={{ background: "#FFF1D2", mixBlendMode: "screen", opacity: brilho * 0.5 }} />
    </AbsoluteFill>
  );
};

/* ------------------------------ sinal 2 ------------------------------ */

/** Duas portas pesadas se fechando sobre uma luz; sobra uma fresta. */
const Portas: React.FC<{ t: number; ini: number; fim: number }> = ({ t, ini, fim }) => {
  const fecha = lin(t, ini + 0.4, fim - 0.3, 0, 1, Easing.in(Easing.quad));
  const fol = 540 * (1 - fecha) + 14; // metade da abertura
  const bateu = t > fim - 0.3 ? Math.exp(-(t - (fim - 0.3)) / 0.1) : 0;
  return (
    <AbsoluteFill style={{ background: "#050403", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${1.05 + fecha * 0.06})` }}>
        <Foto nome="s2_estrada" t={t} ini={ini} fim={fim} mov="aproxima" seed={8} filtro="brightness(0.95) contrast(1.2) saturate(0.85) sepia(0.4)" />
      </AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <Defs />
        {/* luz escapando pela fresta */}
        <rect x={540 - fol} y={0} width={fol * 2} height={H} fill={OURO_CLARO} opacity={0.12 + 0.3 * fecha} filter="url(#b24)" style={{ mixBlendMode: "screen" }} />
        {[-1, 1].map((lado) => {
          const x0 = lado < 0 ? 540 - fol - 600 : 540 + fol;
          return (
            <g key={lado}>
              <rect x={x0} y={-20} width={600} height={H + 40} fill="url(#madeira)" />
              {Array.from({ length: 6 }, (_, k) => <rect key={k} x={x0 + 20 + k * 98} y={-20} width={3} height={H + 40} fill="#000" opacity={0.5} />)}
              {[380, 1520].map((y) => (
                <g key={y}>
                  <rect x={x0} y={y} width={600} height={46} fill="#16120e" stroke="#000" strokeWidth={3} />
                  {Array.from({ length: 5 }, (_, k) => <circle key={k} cx={x0 + 60 + k * 120} cy={y + 23} r={9} fill="#3a3128" />)}
                </g>
              ))}
              <circle cx={lado < 0 ? x0 + 540 : x0 + 60} cy={960} r={34} fill="none" stroke="#6b5838" strokeWidth={9} />
            </g>
          );
        })}
      </svg>
      <AbsoluteFill style={{ background: "#000", opacity: bateu * 0.4 }} />
    </AbsoluteFill>
  );
};

/** "REJEIÇÃO" é riscado em vermelho e "DIREÇÃO" bate em ouro. */
const Direcao: React.FC<{ t: number; ini: number; fim: number }> = ({ t, ini, fim }) => {
  const risca = lin(t, T_REJ + 0.35, T_REJ + 0.6, 0, 1);
  const dirS = mola(t, T_DIR - 0.05, 10, 200);
  const sobe = lin(t, T_DIR - 0.1, T_DIR + 0.25, 0, 1);
  return (
    <AbsoluteFill style={{ background: "#070605", overflow: "hidden" }}>
      <AbsoluteFill style={{ opacity: 0.55 }}>
        <Foto nome="s2_porta" t={t} ini={ini} fim={fim} mov="aproxima" seed={9} filtro="brightness(0.6) contrast(1.3) saturate(0.6) sepia(0.4) blur(4px)" />
      </AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <Defs />
        <Feixe x={540} base={1500} l0={80} l1={400} i={0.3 + 0.7 * sobe} t={t} />
      </svg>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 260 }}>
        <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 52, letterSpacing: 8, color: BRANCO, opacity: lin(t, ini, ini + 0.2, 0, 1) * (1 - sobe * 0.6) }}>NÃO ERA</div>
        <div style={{ position: "relative", fontFamily: "Anton", fontSize: 190, color: "#bdb6aa", opacity: lin(t, T_REJ - 0.1, T_REJ + 0.1, 0, 1) * (1 - sobe * 0.55), transform: `scale(${1 - 0.25 * sobe}) translateY(${-sobe * 30}px)`, textShadow: "0 8px 30px rgba(0,0,0,0.95)" }}>
          REJEIÇÃO
          <div style={{ position: "absolute", left: -20, right: -20, top: "52%", height: 22, background: VERMELHO, borderRadius: 11, transform: `scaleX(${risca}) rotate(-4deg)`, transformOrigin: "left center", boxShadow: "0 0 18px rgba(224,71,60,0.8)" }} />
        </div>
        <div style={{ height: 30 }} />
        <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 52, letterSpacing: 8, color: OURO_CLARO, opacity: Math.min(1, dirS * 2) }}>ERA</div>
        <div style={{ fontFamily: "Anton", fontSize: 230, color: OURO, transform: `scale(${dirS < 0.01 ? 0 : 0.4 + 0.6 * dirS})`, opacity: Math.min(1, dirS * 2), textShadow: `0 0 ${50 + 30 * Math.exp(-(t - T_DIR) / 0.3)}px rgba(241,207,133,0.9), 0 8px 34px rgba(0,0,0,0.9)` }}>DIREÇÃO</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Mapa: a Ásia ganha um X e a seta dourada atravessa o mar até a Macedônia. */
const Mapa: React.FC<{ t: number; ini: number; fim: number }> = ({ t, ini }) => {
  const d = t - ini;
  const asia = { x: 760, y: 960 };
  const mac = { x: 290, y: 620 };
  const seta = lin(t, T_ABRINDO - 0.35, T_ABRINDO + 0.7, 0, 1, Easing.inOut(Easing.cubic));
  const chega = t > T_ABRINDO + 0.7 ? Math.exp(-(t - T_ABRINDO - 0.7) / 0.4) : 0;
  const cx = (asia.x + mac.x) / 2 + 40, cy = 560;
  const pt = (k: number) => ({ x: (1 - k) ** 2 * asia.x + 2 * (1 - k) * k * cx + k * k * mac.x, y: (1 - k) ** 2 * asia.y + 2 * (1 - k) * k * cy + k * k * mac.y });
  const pts = Array.from({ length: 41 }, (_, k) => pt((k / 40) * seta));
  const ponta = pt(Math.max(0.001, seta));
  const ant = pt(Math.max(0, seta - 0.03));
  const ang = (Math.atan2(ponta.y - ant.y, ponta.x - ant.x) * 180) / Math.PI;
  const x = mola(t, ini + 0.1, 12, 200);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #2a2116 0%, #0c0906 75%)", overflow: "hidden" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, transform: `scale(${1.02 + d * 0.02})` }}>
        <Defs />
        {/* "pergaminho": linhas de grade e mar */}
        {Array.from({ length: 12 }, (_, k) => <line key={k} x1={0} y1={200 + k * 120} x2={W} y2={200 + k * 120} stroke={OURO} strokeOpacity={0.07} strokeWidth={2} />)}
        {Array.from({ length: 9 }, (_, k) => <line key={k} x1={60 + k * 120} y1={0} x2={60 + k * 120} y2={H} stroke={OURO} strokeOpacity={0.07} strokeWidth={2} />)}
        {/* Macedônia/Grécia (esquemático) */}
        <path d="M 60 420 C 200 380 330 430 420 470 C 450 560 400 640 430 720 C 380 760 360 840 300 900 C 260 860 250 800 200 780 C 160 720 120 700 60 680 Z" fill="#3a2d1d" stroke={OURO} strokeOpacity={0.55 + 0.45 * chega} strokeWidth={4} />
        {/* Ásia Menor (esquemático) */}
        <path d="M 600 700 C 720 640 880 660 1080 640 L 1080 1240 C 960 1260 840 1220 760 1240 C 700 1200 640 1150 600 1080 C 560 1000 590 900 560 820 Z" fill="#2c2318" stroke="#8a7b66" strokeOpacity={0.5} strokeWidth={4} />
        {/* mar Egeu: ondinhas */}
        {Array.from({ length: 10 }, (_, k) => {
          const xx = 440 + (k % 3) * 50 + Math.sin(t * 1.2 + k) * 8, yy = 760 + Math.floor(k / 3) * 120;
          return <path key={k} d={`M ${xx} ${yy} q 12 -10 24 0 q 12 10 24 0`} stroke={OURO} strokeOpacity={0.25} strokeWidth={3} fill="none" />;
        })}
        <circle cx={mac.x} cy={mac.y} r={200 + 120 * chega} fill="url(#sol)" opacity={0.25 + 0.75 * Math.max(chega, seta > 0.95 ? 0.6 : 0)} />
        {/* X na Ásia */}
        <g transform={`translate(${asia.x} ${asia.y}) scale(${x})`} opacity={1 - 0.4 * seta}>
          <path d="M -70 -70 L 70 70 M 70 -70 L -70 70" stroke={VERMELHO} strokeWidth={22} strokeLinecap="round" />
        </g>
        {/* seta */}
        {seta > 0.01 && (
          <g>
            <polyline points={pts.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke={OURO_CLARO} strokeWidth={26} strokeLinecap="round" filter="url(#b8)" opacity={0.7} />
            <polyline points={pts.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke={OURO} strokeWidth={14} strokeLinecap="round" strokeDasharray="1 0" />
            <path d="M 0 -30 L 46 0 L 0 30 Z" fill={OURO_CLARO} transform={`translate(${ponta.x} ${ponta.y}) rotate(${ang})`} />
          </g>
        )}
        <Poeira t={t} i={0.5 + chega} />
      </svg>
      <div style={{ position: "absolute", left: asia.x - 220, width: 440, top: asia.y + 120, textAlign: "center", fontFamily: "Anton", fontSize: 92, color: "#c9c0b2", opacity: 0.85, textShadow: "0 6px 20px rgba(0,0,0,0.95)" }}>ÁSIA</div>
      <div style={{ position: "absolute", left: 20, width: 560, top: mac.y - 250, textAlign: "center", fontFamily: "Anton", fontSize: 104, color: OURO, opacity: lin(seta, 0.6, 1, 0, 1), transform: `scale(${1 + 0.12 * chega})`, textShadow: "0 0 36px rgba(212,162,76,0.8), 0 6px 20px rgba(0,0,0,0.95)" }}>MACEDÔNIA</div>
      <div style={{ position: "absolute", top: 300, left: 0, right: 0, textAlign: "center", fontFamily: "Montserrat", fontWeight: 800, fontSize: 34, letterSpacing: 6, color: BRANCO, opacity: 0.8 }}>ATOS 16:6-10</div>
    </AbsoluteFill>
  );
};

/* ------------------------------ sinal 3 ------------------------------ */

const ESTRELAS = (() => {
  const r = rng(91);
  return Array.from({ length: 140 }, () => ({ x: r() * W, y: r() * 1200, s: 0.8 + r() * 2.4, f: r() * 6.28 }));
})();
/** Noite de Jacó: céu estrelado, alguém de joelhos; a luz desce. "JACÓ" vira "ISRAEL". */
const Noite: React.FC<{ t: number; ini: number; fim: number }> = ({ t, ini }) => {
  const d = t - ini;
  const chao = 1300;
  const luz = lin(t, T_ENCONTROU - 0.2, T_ENCONTROU + 0.6, 0, 1);
  const nome = lin(t, T_NOME - 0.25, T_NOME + 0.05, 0, 1);
  const pose = viva(misturar(AJOELHADO, POSES.bracos_abertos, lin(t, T_NOME - 0.3, T_NOME + 0.4, 0, 1)), t, 0.5);
  const jaS = mola(t, ini + 0.15, 12, 160);
  const isS = mola(t, T_NOME - 0.05, 10, 200);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #05070d 0%, #0b0d14 60%, #050403 100%)", overflow: "hidden" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, transform: `scale(${1.03 + d * 0.012})` }}>
        <Defs />
        <DefsFiguras />
        {ESTRELAS.map((s, k) => <circle key={k} cx={s.x} cy={s.y} r={s.s} fill="#F3EEDF" opacity={0.35 + 0.5 * Math.abs(Math.sin(t * 1.3 + s.f))} />)}
        <circle cx={540} cy={420} r={500 + 200 * luz} fill="url(#sol)" opacity={0.15 + 0.8 * luz} />
        {[-14, -5, 5, 14].map((a, k) => <Feixe key={k} x={540} y={300} base={chao + 80} l0={10} l1={160 + 20 * k} i={luz * (0.5 + 0.2 * Math.sin(t + k))} t={t} ang={a} />)}
        <path d={`M -50 ${chao + 10} C 300 ${chao - 30} 760 ${chao - 20} 1130 ${chao + 20} L 1130 ${H} L -50 ${H} Z`} fill="#040302" />
        {/* pedra (Jacó dormiu com a cabeça numa pedra) */}
        <ellipse cx={330} cy={chao + 4} rx={60} ry={28} fill="#0b0907" />
        <Figura pose={pose} x={560} chao={chao} t={t} s={1.0} veu={false} rim={0.4 + 1.2 * luz} luz="cima" />
        <Poeira t={t} i={luz * 1.2} />
      </svg>
      {/* JACÓ → ISRAEL */}
      <div style={{ position: "absolute", top: 370, left: 0, right: 0, height: 260, textAlign: "center" }}>
        <div style={{ position: "absolute", left: 0, right: 0, fontFamily: "Anton", fontSize: 190, letterSpacing: 10, color: "#d8d2c6", opacity: Math.min(1, jaS * 1.5) * (1 - nome), filter: `blur(${nome * 14}px)`, transform: `scale(${(0.6 + 0.4 * jaS) * (1 + 0.3 * nome)})`, textShadow: "0 8px 30px rgba(0,0,0,0.95)" }}>JACÓ</div>
        <div style={{ position: "absolute", left: 0, right: 0, fontFamily: "Anton", fontSize: 200, letterSpacing: 10, color: OURO, opacity: Math.min(1, isS * 2), transform: `scale(${isS < 0.01 ? 0 : 0.4 + 0.6 * isS})`, textShadow: `0 0 ${50 + 30 * Math.exp(-Math.max(0, t - T_NOME) / 0.3)}px rgba(241,207,133,0.9), 0 8px 34px rgba(0,0,0,0.9)` }}>ISRAEL</div>
      </div>
      <div style={{ position: "absolute", top: 300, left: 0, right: 0, textAlign: "center", fontFamily: "Montserrat", fontWeight: 800, fontSize: 34, letterSpacing: 6, color: BRANCO, opacity: 0.75 }}>GÊNESIS 32:24-28</div>
    </AbsoluteFill>
  );
};

/* ------------------------------ fechamento ------------------------------ */

/** "ESQUECEU" se desfaz e "ESCONDEU" surge em ouro (troca de letras). */
const Escondeu: React.FC<{ t: number }> = ({ t }) => {
  const fim = quando("Porque o que") - 0.1;
  if (t < T_ESQUECEU - 0.1 || t > fim) return null;
  const a = "ESQUECEU".split("");
  const b = "ESCONDEU".split("");
  const pre = mola(t, T_ESQUECEU, 12, 160);
  const k = lin(t, T_ESCONDEU - 0.3, T_ESCONDEU + 0.15, 0, 1);
  const bateu = t > T_ESCONDEU ? Math.exp(-(t - T_ESCONDEU) / 0.3) : 0;
  return (
    <AbsoluteFill style={{ opacity: lin(t, fim - 0.25, fim, 1, 0) }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.6), rgba(0,0,0,0.1) 45%, rgba(0,0,0,0.5))" }} />
      <div style={{ position: "absolute", top: 380, left: 0, right: 0, textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: 60, letterSpacing: 8, color: BRANCO, opacity: Math.min(1, pre * 1.5), textShadow: "0 4px 18px rgba(0,0,0,0.95)" }}>
        {k < 0.5 ? "DEUS NÃO TE" : "ELE TE"}
      </div>
      <div style={{ position: "absolute", top: 470, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        {a.map((ch, i) => {
          const troca = ch !== b[i];
          const ki = lin(k, i * 0.06, i * 0.06 + 0.45, 0, 1);
          const c = ki > 0.5 ? b[i] : ch;
          const rot = troca ? Math.sin(ki * Math.PI) * 90 : 0;
          return (
            <span key={i} style={{ fontFamily: "Anton", fontSize: 176, display: "inline-block", color: ki > 0.5 ? OURO : BRANCO, transform: `rotateX(${rot}deg) scale(${(0.6 + 0.4 * pre) * (1 + 0.08 * bateu)})`, opacity: Math.min(1, pre * 1.6), textShadow: ki > 0.5 ? "0 0 40px rgba(241,207,133,0.85), 0 8px 30px rgba(0,0,0,0.95)" : "0 8px 30px rgba(0,0,0,0.95)" }}>
              {c}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** "AINDA NÃO CABE ONDE VOCÊ ESTÁ": a caixa fica pequena demais para a luz. */
const NaoCabe: React.FC<{ t: number }> = ({ t }) => {
  const fim = T_ESCREVE - 0.1;
  if (t < T_CABE - 0.1 || t > fim) return null;
  const s = mola(t, T_CABE - 0.05, 12, 170);
  const cresce = lin(t, T_CABE + 0.3, fim - 0.2, 0, 1);
  return (
    <AbsoluteFill style={{ opacity: lin(t, fim - 0.2, fim, 1, 0) }}>
      <div style={{ position: "absolute", top: 330, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ position: "relative", padding: "30px 40px", border: `6px solid ${BRANCO}`, borderRadius: 18, transform: `scale(${s})`, boxShadow: "0 10px 40px rgba(0,0,0,0.6)" }}>
          <div style={{ fontFamily: "Anton", fontSize: 130, lineHeight: 1.02, textAlign: "center", color: OURO, transform: `scale(${1 + 0.22 * cresce})`, textShadow: "0 0 40px rgba(241,207,133,0.8), 0 8px 30px rgba(0,0,0,0.95)" }}>
            AINDA
            <br />
            NÃO CABE
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------ chamado ------------------------------ */

/** Caixa de comentário digitando a frase. */
const Comentario: React.FC<{ t: number; ini: number; fim: number }> = ({ t, ini, fim }) => {
  const e = mola(t, ini, 14, 150);
  const txt = COMENTARIO;
  const n = Math.floor(lin(t, ini + 0.45, fimDe('"eu estou sendo preparado".') - 0.1, 0, txt.length, Easing.linear));
  const cursor = Math.floor(t * 3) % 2 === 0;
  const enviado = t > fim - 0.35;
  const coracao = mola(t, fim - 0.35, 8, 220);
  return (
    <AbsoluteFill style={{ background: PRETO }}>
      <Breu t={t} luz={0.6} ergue={0.3} />
      <AbsoluteFill style={{ background: "rgba(0,0,0,0.55)" }} />
      <div style={{ position: "absolute", top: 360, left: 0, right: 0, textAlign: "center", opacity: Math.min(1, e * 1.5) }}>
        <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 48, letterSpacing: 8, color: BRANCO, textShadow: "0 4px 18px rgba(0,0,0,0.95)" }}>ESCREVE NOS COMENTÁRIOS</div>
      </div>
      <div style={{ position: "absolute", top: 520, left: 70, right: 70, transform: `translateY(${(1 - e) * 80}px) scale(${0.9 + 0.1 * e})`, opacity: Math.min(1, e * 1.4) }}>
        <div style={{ background: "rgba(20,18,15,0.92)", border: `3px solid ${OURO}`, borderRadius: 34, padding: "34px 36px", boxShadow: `0 0 50px rgba(212,162,76,0.45), 0 20px 50px rgba(0,0,0,0.8)` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 22 }}>
            <div style={{ width: 70, height: 70, borderRadius: 35, background: `linear-gradient(135deg, ${OURO_CLARO}, ${OURO})` }} />
            <div style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: 32, color: "#cfc8bb" }}>você · agora</div>
          </div>
          <div style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: 62, lineHeight: 1.2, color: BRANCO, minHeight: 150 }}>
            {txt.slice(0, n)}
            {!enviado && <span style={{ opacity: cursor ? 1 : 0, color: OURO }}>|</span>}
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 20, marginTop: 10 }}>
            <div style={{ fontSize: 60, transform: `scale(${enviado ? 0.6 + 0.6 * coracao : 0})`, color: VERMELHO }}>❤</div>
            <div style={{ padding: "14px 34px", borderRadius: 40, background: enviado ? OURO : "rgba(212,162,76,0.35)", fontFamily: "Montserrat", fontWeight: 900, fontSize: 32, color: PRETO }}>ENVIAR</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Recapitulação: os 3 sinais acendem com ✓ e a cena vira o gancho (loop). */
const Recap: React.FC<{ t: number; ini: number }> = ({ t, ini }) => {
  const cheios = T_RECAP.map((tr) => lin(t, tr - 0.1, tr + 0.15, 0, 1));
  const some = lin(t, DURACAO_S - 0.4, DURACAO_S - 0.05, 1, 0); // o último quadro fica igual ao primeiro (loop)
  return (
    <AbsoluteFill>
      <Breu t={t} luz={lin(t, ini, DURACAO_S, 0.2, 0)} />
      <AbsoluteFill style={{ opacity: some }}>
      <Slots t={t} ini={ini - 0.2} cheios={cheios} y={1380} escala={0.85} />
      <div style={{ position: "absolute", top: 330, left: 60, right: 60 }}>
        {SINAIS.map((s, k) => {
          const on = cheios[k];
          return (
            <div key={k} style={{ display: "flex", alignItems: "center", gap: 24, margin: "16px 0", opacity: 0.25 + 0.75 * on, transform: `translateX(${(1 - on) * -40}px)` }}>
              <span style={{ fontFamily: "Anton", fontSize: 92, color: on > 0.5 ? OURO : BRANCO, width: 70 }}>{s.n}</span>
              <span style={{ fontFamily: "Anton", fontSize: 92, color: BRANCO, textShadow: "0 6px 22px rgba(0,0,0,0.95)" }}>{s.curto}</span>
            </div>
          );
        })}
      </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* -------------------------- número do sinal -------------------------- */

const Numero: React.FC<{ t: number }> = ({ t }) => {
  const i = T_SINAIS.findIndex((a, k) => t >= a - 0.05 && t < T_FIM_TITULO[k]);
  if (i < 0) return null;
  const a = T_SINAIS[i];
  const d = t - a;
  const bate = lin(d, 0, 0.16, 2.6, 1, Easing.out(Easing.cubic));
  const sep = 24 * Math.exp(-d / 0.12);
  const sai = lin(t, T_FIM_TITULO[i] - 0.2, T_FIM_TITULO[i], 1, 0);
  const s = SINAIS[i];
  const tit0 = quando(["você está sendo", "as portas estão", "você está sozinho."][i], i === 2 ? 0 : 0);
  const est: React.CSSProperties = { fontFamily: "Anton", fontSize: 560, lineHeight: 1, position: "absolute", left: 0, right: 0, textAlign: "center" };
  return (
    <AbsoluteFill style={{ opacity: sai }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55), rgba(0,0,0,0.15) 45%, rgba(0,0,0,0.7))" }} />
      <div style={{ position: "absolute", top: 300, left: 0, right: 0, height: 580, transform: `scale(${bate})` }}>
        <div style={{ ...est, color: "#FF3B3B", opacity: 0.5, transform: `translateX(${-sep}px)`, mixBlendMode: "screen" }}>{s.n}</div>
        <div style={{ ...est, color: "#3BE0FF", opacity: 0.5, transform: `translateX(${sep}px)`, mixBlendMode: "screen" }}>{s.n}</div>
        <div style={{ ...est, color: OURO, WebkitTextStroke: "5px rgba(0,0,0,0.5)", textShadow: "0 0 70px rgba(212,162,76,0.75), 0 12px 40px rgba(0,0,0,0.9)" }}>{s.n}</div>
      </div>
      <div style={{ position: "absolute", top: 930, left: 40, right: 40, textAlign: "center" }}>
        {s.titulo.map((l, k) => {
          const m = mola(t, tit0 + k * 0.35 - 0.05, 12, 180);
          return (
            <div key={k} style={{ fontFamily: "Anton", fontSize: k === 1 ? 150 : 96, lineHeight: 1.06, color: k === 1 ? BRANCO : "#e9e3d7", opacity: Math.min(1, m * 1.6), transform: `translateY(${(1 - m) * 40}px)`, WebkitTextStroke: "2.5px rgba(0,0,0,0.5)", paintOrder: "stroke fill", textShadow: "0 8px 28px rgba(0,0,0,0.95)" }}>
              {l}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Placar do topo: 3 sinais, o atual acende. Prende até o 3º. */
const Placar: React.FC<{ t: number }> = ({ t }) => {
  if (t < T_SINAIS[0] - 0.05 || t >= T_ESQUECEU - 0.1) return null;
  const atual = T_SINAIS.reduce((acc, a, k) => (t >= a - 0.05 ? k : acc), 0);
  const e = mola(t, T_SINAIS[0], 14, 160);
  return (
    <div style={{ position: "absolute", top: 210, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 18, opacity: Math.min(1, e * 1.5) * lin(t, T_ESQUECEU - 0.4, T_ESQUECEU - 0.1, 1, 0) }}>
      {SINAIS.map((s, k) => {
        const on = k <= atual;
        const agora = k === atual;
        const p = agora ? mola(t, T_SINAIS[k], 9, 220) : 1;
        return (
          <div key={k} style={{ padding: "10px 22px", borderRadius: 40, background: agora ? OURO : on ? "rgba(212,162,76,0.3)" : "rgba(0,0,0,0.5)", border: `3px solid ${on ? OURO : "rgba(245,245,245,0.4)"}`, fontFamily: "Montserrat", fontWeight: 900, fontSize: 28, letterSpacing: 2, color: agora ? PRETO : on ? OURO_CLARO : "rgba(245,245,245,0.6)", transform: `scale(${0.9 + 0.1 * p + (agora ? 0.08 : 0)})` }}>
            {s.n} · {s.curto}
          </div>
        );
      })}
    </div>
  );
};

/** "ESCOLHIDO" bate em ouro sobre a coroa. */
const Escolhido: React.FC<{ t: number }> = ({ t }) => {
  const fim = quando("Segunda") - 0.05;
  if (t < T_ESCOLHEU - 0.05 || t > fim) return null;
  const d = t - T_ESCOLHEU;
  const bate = lin(d, 0, 0.18, 2.3, 1, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 330, opacity: lin(t, fim - 0.2, fim, 1, 0) }}>
      <div style={{ fontFamily: "Anton", fontSize: 190, letterSpacing: 6, color: OURO, transform: `scale(${bate})`, opacity: lin(d, 0, 0.08, 0, 1), textShadow: `0 0 ${50 + 20 * Math.exp(-d / 0.3)}px rgba(241,207,133,0.85), 0 8px 34px rgba(0,0,0,0.9)` }}>ESCOLHIDO</div>
    </AbsoluteFill>
  );
};

/* -------------------------- palco: transições -------------------------- */

const FUNDE = 0.3;
const Palco: React.FC<{ t: number }> = ({ t }) => {
  const vis = PLANOS_R.filter((p, i) => {
    const prox = PLANOS_R[i + 1];
    const ext = prox && prox.corte !== "flash" ? FUNDE : 0;
    return t >= p.ini - (p.corte === "flash" ? 0 : FUNDE) && t < p.fim + ext;
  });
  return (
    <>
      {vis.map((p) => {
        const op = p.idx === 0 || p.corte === "flash" ? 1 : lin(t, p.ini - FUNDE, p.ini + FUNDE * 0.4, 0, 1, Easing.linear);
        const punch = p.corte === "flash" ? 1 + 0.08 * Math.exp(-(t - p.ini) / 0.18) : 1;
        let conteudo: React.ReactNode = null;
        if (p.img) conteudo = <Foto nome={p.img} t={t} ini={p.ini} fim={p.fim} mov={p.mov ?? "aproxima"} seed={p.idx} brilho={p.corte === "flash" ? 0.85 : 1} />;
        else if (p.cena === "gancho") conteudo = <Gancho t={t} />;
        else if (p.cena === "irmaos") conteudo = <Irmaos t={t} ini={p.ini} fim={p.fim} />;
        else if (p.cena === "coroa") conteudo = <Coroa t={t} ini={p.ini} fim={p.fim} />;
        else if (p.cena === "portas") conteudo = <Portas t={t} ini={p.ini} fim={p.fim} />;
        else if (p.cena === "direcao") conteudo = <Direcao t={t} ini={p.ini} fim={p.fim} />;
        else if (p.cena === "mapa") conteudo = <Mapa t={t} ini={p.ini} fim={p.fim} />;
        else if (p.cena === "noite") conteudo = <Noite t={t} ini={p.ini} fim={p.fim} />;
        else if (p.cena === "comentario") conteudo = <Comentario t={t} ini={p.ini} fim={p.fim} />;
        else if (p.cena === "recap") conteudo = <Recap t={t} ini={p.ini} />;
        return (
          <AbsoluteFill key={p.idx} style={{ opacity: op, transform: `scale(${punch})` }}>
            {conteudo}
          </AbsoluteFill>
        );
      })}
      {/* clarão branco nos cortes secos */}
      <AbsoluteFill style={{ background: "#FFF1D2", mixBlendMode: "screen", opacity: Math.max(0, ...PLANOS_R.filter((p) => p.corte === "flash").map((p) => (t >= p.ini && t < p.ini + 0.2 ? 0.75 * (1 - (t - p.ini) / 0.2) : 0))) }} />
      {/* vazamento de luz dourada nas fusões */}
      {PLANOS_R.slice(1)
        .filter((p) => p.corte !== "flash")
        .map((p) => {
          const k = (t - (p.ini - FUNDE)) / (FUNDE * 2.2);
          if (k < 0 || k > 1) return null;
          const x = -40 + 180 * k;
          return <AbsoluteFill key={p.idx} style={{ background: `linear-gradient(115deg, rgba(212,162,76,0) ${x - 35}%, rgba(255,214,140,0.75) ${x - 8}%, rgba(255,244,214,0.95) ${x}%, rgba(212,162,76,0) ${x + 30}%)`, mixBlendMode: "screen", opacity: Math.sin(Math.PI * k) * 0.8 }} />;
        })}
    </>
  );
};

/* -------------------------- legenda palavra a palavra -------------------------- */

const paginar = (fala: Palavra[]) => {
  const out: Palavra[][] = [];
  let cur: Palavra[] = [];
  fala.forEach((p, i) => {
    cur.push(p);
    const prox = fala[i + 1];
    const pausa = prox ? prox.t - p.f > 0.4 : true;
    const chars = cur.map((c) => c.w).join(" ").length;
    if (!prox || /[.!?:…]$/.test(p.w) || (/,$/.test(p.w) && cur.length >= 2) || (pausa && cur.length >= 2) || cur.length >= 4 || chars >= 18) {
      out.push(cur);
      cur = [];
    }
  });
  return out;
};
/** Trechos sem legenda (já têm texto grande na tela). */
const SEM_LEGENDA: [string, string][] = [
  ["Deus", "você."],
  ["Primeira:", "esquecido."],
  ["Segunda:", "fechando."],
  ["Não era", "direção."],
  ["Terceira:", "sozinho."],
  ["Deus não te", "escondeu."],
  ["ainda não cabe", "está."],
  ["Escreve", "sozinho..."],
];
const OCULTAS = new Set<number>();
SEM_LEGENDA.forEach(([a, b]) => {
  const i0 = idx(a);
  let i1 = i0;
  while (i1 < FALA.length - 1 && limpa(FALA[i1].w) !== limpa(b)) i1++;
  for (let i = i0; i <= i1; i++) OCULTAS.add(i);
});
const FALA_LEG = FALA.filter((_, i) => !OCULTAS.has(i));
const PAGINAS = paginar(FALA_LEG);

const Legenda: React.FC<{ t: number }> = ({ t }) => {
  const i = PAGINAS.findIndex((pg, k) => {
    const prox = PAGINAS[k + 1];
    const ult = FALA.indexOf(pg[pg.length - 1]);
    const seguinte = ult + 1 < FALA.length ? FALA[ult + 1].t - 0.08 : 1e9; // não invade o texto grande seguinte
    const fim = Math.min(!prox ? 1e9 : prox[0].t - 0.04, pg[pg.length - 1].f + 0.5, seguinte);
    return t >= pg[0].t - 0.06 && t < fim;
  });
  if (i < 0) return null;
  const pg = PAGINAS[i];
  // no plano do mapa e da noite o texto grande fica embaixo: legenda sobe
  const top = 1400;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top, transform: "translateY(-50%)", display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline", gap: "0 22px" }}>
      {pg.map((p, k) => {
        const s = mola(t, p.t - 0.04, 11, 190);
        const ativa = t >= p.t - 0.04 && t < p.f;
        return (
          <span key={k} style={{ position: "relative", display: "inline-block", fontFamily: "Anton", fontSize: p.ouro ? 112 : 90, lineHeight: 1.12, letterSpacing: 1.5, textTransform: "uppercase", color: p.ouro ? OURO : BRANCO, opacity: Math.min(1, s * 1.6), transform: `scale(${0.55 + 0.45 * s})`, WebkitTextStroke: "2.5px rgba(0,0,0,0.55)", paintOrder: "stroke fill", textShadow: p.ouro ? "0 0 30px rgba(212,162,76,0.65), 0 5px 18px rgba(0,0,0,0.95)" : "0 5px 18px rgba(0,0,0,0.95), 0 0 3px rgba(0,0,0,0.9)" }}>
            {p.w.replace(/\.\.\.$/, "")}
            <span style={{ position: "absolute", left: "8%", right: "8%", bottom: 4, height: 7, borderRadius: 4, background: OURO, boxShadow: `0 0 14px ${OURO}`, transform: `scaleX(${ativa ? lin(t, p.t - 0.04, p.t + 0.12, 0, 1) : 0})`, opacity: 0.9 }} />
          </span>
        );
      })}
    </div>
  );
};

/* -------------------------------- vídeo -------------------------------- */

export const TresSinais: React.FC<{ narracao?: boolean }> = ({ narracao = true }) => {
  const t = useCurrentFrame() / FPS;
  void plano;
  return (
    <AbsoluteFill style={{ background: PRETO, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: camera(t) }}>
        <Palco t={t} />
        <Atmosfera t={t} />
        <Numero t={t} />
        <Escolhido t={t} />
        <Escondeu t={t} />
        <NaoCabe t={t} />
        <Legenda t={t} />
      </AbsoluteFill>
      <Placar t={t} />
      <div style={{ position: "absolute", bottom: 250, left: 0, right: 0, textAlign: "center", fontFamily: "Anton", fontSize: 30, letterSpacing: 6, color: OURO, opacity: 0.55 }}>PALAVRA QUE LEVANTA</div>
      <Audio src={staticFile(narracao ? AUDIO_MIX : AUDIO_TRILHA)} />
    </AbsoluteFill>
  );
};
