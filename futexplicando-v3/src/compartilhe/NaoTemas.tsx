/**
 * ============================================================================
 *  PALAVRA QUE LEVANTA · Shorts · "Não tenha medo" (Isaías 41:10)
 *  1080×1920 · 30 fps · ~56 s · animação 100% em código (Remotion/React + SVG)
 * ============================================================================
 *
 *  EXPORTAR EM MP4 (dentro de futexplicando-v3):
 *    com a narração-guia:     npx remotion render Short-NaoTemas videos/compartilhe/nao_tenha_medo.mp4 --codec=h264 --crf=18 --audio-bitrate=192k
 *    só trilha (p/ a sua voz): npx remotion render Short-NaoTemas videos/compartilhe/nao_tenha_medo_SO_TRILHA.mp4 --props='{"narracao":false}' --codec=h264 --crf=18
 *    prévia rápida: acrescente --scale=0.5 · ajustar ao vivo: npx remotion studio
 *
 *  AJUSTES (bloco LINHA DO TEMPO logo abaixo):
 *   - TEXTO: a narração. *palavra* = dourada e maior na legenda.
 *   - TEMPOS: início de cada palavra (s, a partir de FALA_INICIO). Com a sua gravação (sem silêncio no início):
 *       python3 tools/tempos_pregacao.py src/compartilhe/NaoTemas.tsx sua_narracao.wav
 *   - PLANOS: cada plano começa num trecho da fala ("em"). img = foto de public/compartilhe/imagens.json,
 *     cena = cena em código, corte "flash" = corte seco com clarão (lista dos medos); o resto entra com
 *     um vazamento de luz dourada.
 *   - MEDOS, VERSICULO, DEUS_TEM, CHAMADAS, LOGO_EM: textos grandes e onde entram.
 *   - RAIOS: segundos dos relâmpagos (a tela treme e a silhueta acende).
 *   - Trilha/efeitos: python3 tools/trilha_naotemas.py [sua_narracao_com_silencio.wav]
 *     (a narração entra em FALA_INICIO; a guia já vem com esse silêncio no começo).
 * ============================================================================
 */
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import manifesto from "../../public/compartilhe/imagens.json";
import { Defs as DefsFiguras } from "../pregacao/Filme";
import { Figura, POSES, caminhada, misturar, viva } from "../palavra/Silhuetas";

/* ============================ LINHA DO TEMPO ============================ */

export const FPS = 30;
export const FALA_INICIO = 1.2;
export const CAUDA = 3.4; // segundos depois da última palavra (logo + volta para a tempestade)
export const WPM = 150;

export const TEXTO = `
Se você está com *medo* do que vem pela frente... esse vídeo é *pra você.*
Medo de não dar conta. Medo de um diagnóstico. Medo de perder quem você ama. Medo do amanhã.
Mas *escuta* o que *Deus* está dizendo pra você, agora:
Não temas, porque eu sou contigo; não te assombres, porque eu sou o teu Deus; eu te fortaleço, e te ajudo, e te sustento com a destra da minha justiça.
Você *não vai* atravessar essa tempestade *sozinho.* Ele está *segurando a sua mão.* O medo *não tem* a última palavra. Deus tem.
Se você *crê,* escreve "Deus está comigo" nos comentários. E manda esse vídeo pra alguém que está com medo hoje.
`;

export const TEMPOS: number[] = [0.00, 0.28, 0.62, 0.78, 1.00, 1.28, 1.46, 1.60, 1.78, 2.16, 3.04, 3.16, 3.48, 3.64, 3.82, 5.50, 5.76, 5.98, 6.10, 6.38, 7.66, 8.00, 8.16, 8.36, 9.94, 10.30, 10.48, 10.92, 11.16, 11.60, 12.68, 13.04, 13.20, 14.48, 14.72, 15.18, 15.36, 15.46, 15.70, 15.90, 16.28, 16.56, 17.58, 18.98, 19.26, 20.32, 20.62, 20.84, 21.02, 22.18, 22.40, 22.64, 23.74, 24.04, 24.36, 24.58, 24.74, 24.86, 25.72, 25.88, 26.16, 27.27, 27.46, 27.70, 28.49, 28.68, 28.90, 29.40, 29.66, 29.84, 30.22, 30.44, 30.68, 31.86, 32.06, 32.34, 32.60, 33.22, 33.40, 34.02, 35.04, 35.28, 35.56, 36.08, 36.22, 36.38, 37.16, 37.34, 37.56, 37.88, 38.08, 38.24, 38.46, 39.48, 39.80, 40.58, 40.76, 41.14, 42.00, 42.36, 42.70, 42.94, 43.34, 43.60, 44.78, 44.92, 45.20, 45.38, 45.68, 45.88, 46.08, 46.32, 46.44, 46.62, 46.82];

export const PLANOS: Plano[] = [
  // CENA 1 · gancho: tempestade, alguém sozinho na chuva
  { em: 0, cena: "tempestade" },
  // CENA 2 · os medos (cortes secos com clarão)
  { em: "Medo de não", img: "m2_rosto", mov: "aproxima", corte: "flash" },
  { em: "Medo de um", img: "m2_corredor", mov: "aproxima", corte: "flash" },
  { em: "Medo de perder", img: "m2_hospital", mov: "esq", corte: "flash" },
  { em: "Medo do amanhã", img: "m2_rua", mov: "aproxima", corte: "flash" },
  // CENA 3 · virada
  { em: "Mas escuta", img: "m3_biblia", mov: "aproxima" },
  { em: "dizendo", img: "m3_biblia2", mov: "sobe" },
  // CENA 4 · o versículo: a tempestade abre e a luz rompe as nuvens
  { em: "Não temas", cena: "abre" },
  // CENA 5 · você não está sozinho
  { em: "Você não", img: "m5_mao_luz", mov: "sobe" },
  { em: "Ele está", img: "c2_maos", mov: "aproxima" },
  { em: "O medo não", cena: "caminha" },
  // CENA 6 · chamado
  { em: "Se você crê", cena: "chamado" },
];

/** Lista dos medos: a palavra MEDO bate na tela e o resto da frase entra palavra a palavra. */
export const MEDOS = ["Medo de não", "Medo de um", "Medo de perder", "Medo do amanhã"];
export const VERSICULO = { de: "Não temas", ate: "justiça.", referencia: "ISAÍAS 41:10" };
export const DEUS_TEM = { em: "Deus tem", texto: "DEUS TEM." };
export const CHAMADAS = [
  { em: "escreve", pre: "ESCREVE NOS COMENTÁRIOS", linhas: ['"DEUS ESTÁ', 'COMIGO"'] },
  { em: "E manda", pre: "E MANDA PRA QUEM", linhas: ["ESTÁ COM", "MEDO HOJE"] },
];
/** Logo entra este tanto depois da última palavra. */
export const LOGO_DEPOIS = 0.2;
/** Relâmpagos (s). "fala:<trecho>" = no começo desse trecho. */
export const RAIOS: (number | string)[] = [0.08, "fala:medo do", "fala:pra você", "fim"];

export const AUDIO_TRILHA = "compartilhe/naotemas_trilha.wav";
export const AUDIO_MIX = "compartilhe/naotemas_mix.wav";

/* ======================================================================== */

export const W = 1080;
export const H = 1920;
const PRETO = "#0B0B0B";
const OURO = "#D4A24C";
const OURO_CLARO = "#F1CF85";
const BRANCO = "#F5F5F5";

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
      if (/[.!?]$/.test(p.w)) t += 0.5;
      else if (/[:;,]$/.test(p.w)) t += 0.22;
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

const FIM_FALA = FALA[FALA.length - 1].f;
export const DURACAO_S = Math.round((FIM_FALA + CAUDA) * 10) / 10;
export const DURACAO = Math.round(DURACAO_S * FPS);

type PlanoR = Plano & { ini: number; fim: number; idx: number };
const PLANOS_R: PlanoR[] = PLANOS.map((p, i) => ({ ...p, idx: i, ini: quando(p.em, p.n) - (i > 0 ? 0.1 : 0), fim: 0 })).map((p, i, arr) => ({
  ...p,
  fim: i + 1 < arr.length ? arr[i + 1].ini : DURACAO_S,
}));

const T_MEDOS = MEDOS.map((m) => quando(m));
const I_MEDOS = MEDOS.map((m) => idx(m));
const T_VIRADA = quando("Mas escuta");
const I_VERSO = [idx(VERSICULO.de), idx(VERSICULO.ate)];
const T_VERSO = [FALA[I_VERSO[0]].t, FALA[I_VERSO[1]].f];
const T_DEUS_TEM = quando(DEUS_TEM.em);
const I_DEUS_TEM = idx(DEUS_TEM.em);
const T_CHAMADAS = CHAMADAS.map((c) => quando(c.em));
const T_LOGO = FIM_FALA + LOGO_DEPOIS;
const T_LOOP = DURACAO_S - 1.1; // a tempestade volta: o último quadro emenda no primeiro
const T_RAIOS = RAIOS.map((r) => (typeof r === "number" ? r : r === "fim" ? DURACAO_S - 0.45 : quando(r.slice(5))));
/** Impactos que tremem a câmera. */
const IMPACTOS: [number, number][] = [...T_RAIOS.map((t) => [t, 16] as [number, number]), ...T_MEDOS.map((t) => [t + 0.02, 22] as [number, number]), [T_DEUS_TEM, 20]];

/* ------------------------------ câmera ------------------------------ */

const camera = (t: number) => {
  // mão na câmera (deriva lenta) + tremida dos impactos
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
    <filter id="b1">
      <feGaussianBlur stdDeviation="1.2" />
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
const Atmosfera: React.FC<{ t: number; fumaca: number; poeira: number }> = ({ t, fumaca, poeira }) => (
  <>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <Defs />
      <Fumaca t={t} i={fumaca} />
      <Poeira t={t} i={poeira} />
    </svg>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 45% at ${40 + 25 * Math.sin(t * 0.08)}% ${18 + 8 * Math.cos(t * 0.06)}%, rgba(212,162,76,0.5), rgba(212,162,76,0) 70%)`, mixBlendMode: "soft-light", opacity: 0.6 }} />
    <AbsoluteFill style={{ background: "rgba(212,162,76,1)", mixBlendMode: "soft-light", opacity: 0.14 }} />
    <AbsoluteFill style={{ backgroundImage: `url(${staticFile("pregacao/grao.png")})`, backgroundPosition: `${Math.floor((t * 37) % 7) * 73}px ${Math.floor((t * 53) % 5) * 91}px`, mixBlendMode: "overlay", opacity: 0.1 }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 48%, rgba(0,0,0,0) 48%, rgba(0,0,0,0.9) 100%)" }} />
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
    case "aproxima": return { s: 1.05 + 0.13 * k, x: 0, y: 0 };
    case "afasta": return { s: 1.18 - 0.13 * k, x: 0, y: 0 };
    case "esq": return { s: 1.15, x: 0.045 - 0.09 * k, y: 0 };
    case "dir": return { s: 1.15, x: -0.045 + 0.09 * k, y: 0 };
    case "sobe": return { s: 1.13, x: 0, y: 0.035 - 0.07 * k };
    case "desce": return { s: 1.13, x: 0, y: -0.035 + 0.07 * k };
  }
};
const Foto: React.FC<{ nome: string; t: number; ini: number; fim: number; mov: Mov; seed: number; brilho?: number; filtro?: string }> = ({ nome, t, ini, fim, mov, seed, brilho = 1, filtro = TRATAMENTO }) => {
  const item = MAN[nome];
  if (!item) throw new Error(`Imagem fora do manifesto: ${nome}`);
  const k = lin(t, ini - 0.5, fim + 0.5, 0, 1, Easing.linear);
  const m = movimento(mov, k);
  // leve rotação 3D (perspectiva) para a foto não parecer chapada
  const ry = Math.sin(t * 0.4 + seed) * 2.2;
  const rx = Math.cos(t * 0.33 + seed) * 1.4;
  return (
    <AbsoluteFill style={{ filter: `${filtro} brightness(${brilho})`, overflow: "hidden", perspective: 1400 }}>
      <Img src={staticFile(`compartilhe/${item.arquivo}`)} style={{ position: "absolute", inset: 0, width: W, height: H, objectFit: "cover", transform: `translate(${m.x * W}px, ${m.y * H}px) rotateY(${ry}deg) rotateX(${rx}deg) scale(${m.s * 1.03})` }} />
    </AbsoluteFill>
  );
};

/* -------------------- tempestade em camadas (cenas 1 e 4) -------------------- */

const r1 = rng(3);
const GOTAS = [0, 1, 2].map((camada) =>
  Array.from({ length: [140, 90, 40][camada] }, () => ({ x: r1() * (W + 400) - 200, y: r1() * H, v: [1700, 2400, 3200][camada] * (0.8 + r1() * 0.4), l: [26, 46, 90][camada] * (0.8 + r1() * 0.4), w: [1.2, 2.2, 4][camada] })),
);
const RESPINGOS = Array.from({ length: 36 }, () => ({ x: r1() * W, f: r1(), p: 0.35 + r1() * 0.5 }));
const raioClarao = (t: number) =>
  Math.max(
    0,
    ...T_RAIOS.map((ti) => {
      const d = t - ti;
      if (d < 0 || d > 0.7) return 0;
      // pisca duas vezes e some
      return Math.max(Math.exp(-d / 0.05), d > 0.12 ? 0.7 * Math.exp(-(d - 0.12) / 0.09) : 0);
    }),
  );
/** Relâmpago: caminho em zigue-zague com galhos. */
const raioCaminho = (seed: number) => {
  const r = rng(seed);
  let x = 200 + r() * 700;
  let y = -20;
  const pts: string[] = [`${x},${y}`];
  const galhos: string[] = [];
  while (y < 700) {
    x += (r() - 0.5) * 110;
    y += 40 + r() * 50;
    pts.push(`${x},${y}`);
    if (r() < 0.25) {
      let gx = x, gy = y;
      const g = [`${gx},${gy}`];
      for (let k = 0; k < 4; k++) {
        gx += (r() - 0.3) * 90;
        gy += 30 + r() * 40;
        g.push(`${gx},${gy}`);
      }
      galhos.push(g.join(" "));
    }
  }
  return { tronco: pts.join(" "), galhos };
};

/** De pé, cabeça baixa, ombros caídos. */
const CABISBAIXO = { tronco: 9, cabeca: 38, bracoA: [6, 2] as [number, number], bracoB: [-4, -2] as [number, number], pernaA: [4, 2] as [number, number], pernaB: [-4, -2] as [number, number] };

const Tempestade: React.FC<{ t: number; abre: number; local: number }> = ({ t, abre, local }) => {
  const clarao = raioClarao(t) * (1 - abre);
  const chuva = Math.max(0, 1 - abre * 1.6);
  const push = 1 + local * 0.012; // a câmera se aproxima devagar
  const raioAtivo = T_RAIOS.map((ti, k) => ({ d: t - ti, k })).find((r) => r.d >= 0 && r.d < 0.22);
  // a pessoa: cabeça baixa na chuva → de pé → braços abertos na luz
  const p1 = lin(abre, 0.15, 0.5, 0, 1);
  const p2 = lin(abre, 0.62, 0.95, 0, 1);
  const pose = viva(misturar(misturar(CABISBAIXO, POSES.de_pe, p1), POSES.bracos_abertos, p2), t, 0.7);
  const rim = 0.25 + clarao * 1.2 + abre * 0.9;
  const chao = 1235;
  return (
    <AbsoluteFill style={{ background: "#050608", overflow: "hidden" }}>
      {/* céu: foto escura, que vira luz dourada quando a tempestade abre */}
      <AbsoluteFill style={{ transform: `scale(${push * 1.08}) translateY(${-local * 2}px)` }}>
        <Foto nome="m4_ceu_escuro" t={t} ini={0} fim={60} mov="aproxima" seed={1} filtro={`brightness(${0.62 + clarao * 0.9}) contrast(1.3) saturate(0.45) sepia(0.15)`} />
        <AbsoluteFill style={{ opacity: lin(abre, 0.05, 0.75, 0, 1) }}>
          <Foto nome="m4_ceu_luz" t={t} ini={0} fim={60} mov="aproxima" seed={2} filtro="brightness(0.8) contrast(1.25) saturate(0.9) sepia(0.35)" />
        </AbsoluteFill>
      </AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <Defs />
        <DefsFiguras />
        {/* sol rompendo + raios de luz (god rays) */}
        <g opacity={lin(abre, 0.2, 0.85, 0, 1)}>
          <circle cx={560} cy={620} r={460 + 60 * abre} fill="url(#sol)" />
          {[-34, -20, -8, 4, 16, 30].map((a, k) => (
            <Feixe key={k} x={560} y={600} base={2400} l0={8} l1={150 + k * 22} i={(0.35 + 0.15 * Math.sin(t * 0.9 + k)) * abre} t={t} ang={a} />
          ))}
        </g>
        {/* relâmpago */}
        {raioAtivo && (() => {
          const c = raioCaminho(raioAtivo.k * 17 + 5);
          const o = 1 - raioAtivo.d / 0.22;
          return (
            <g opacity={o * (1 - abre)}>
              <polyline points={c.tronco} fill="none" stroke="#DDE6FF" strokeWidth={14} filter="url(#b24)" opacity={0.8} />
              <polyline points={c.tronco} fill="none" stroke="#FFFFFF" strokeWidth={4} />
              {c.galhos.map((g, k) => (
                <polyline key={k} points={g} fill="none" stroke="#EEF2FF" strokeWidth={2} opacity={0.8} />
              ))}
            </g>
          );
        })()}
        {/* morros ao longe (paralaxe 0.5×) */}
        <g transform={`translate(${-local * 1.5} 0)`}>
          <path d={`M -100 ${chao - 120} C 150 ${chao - 220} 350 ${chao - 160} 520 ${chao - 200} C 720 ${chao - 250} 900 ${chao - 150} 1200 ${chao - 190} L 1200 ${chao + 40} L -100 ${chao + 40} Z`} fill="#07080A" opacity={0.92} />
        </g>
        {/* chão molhado com reflexo da luz */}
        <rect x={-50} y={chao - 30} width={W + 100} height={H - chao + 60} fill="url(#chao)" />
        <ellipse cx={560} cy={chao + 60} rx={420} ry={40} fill={OURO} opacity={0.18 * abre + clarao * 0.15} filter="url(#b24)" />
        {/* reflexo da pessoa na poça */}
        <g transform={`translate(0 ${2 * chao + 4}) scale(1 -1)`} opacity={0.22} filter="url(#b3)">
          <Figura pose={pose} x={540} chao={chao} t={t} s={1.05} veu={false} rim={rim * 0.5} luz="cima" />
        </g>
        <Figura pose={pose} x={540} chao={chao} t={t} s={1.05} veu={false} rim={Math.min(1.4, rim)} luz="cima" />
        {/* chuva em 3 profundidades */}
        {GOTAS.map((camada, c) => (
          <g key={c} opacity={chuva * [0.35, 0.5, 0.42][c]} filter={c === 2 ? "url(#b3)" : c === 1 ? "url(#b1)" : undefined}>
            {camada.map((g, k) => {
              const y = ((g.y + t * g.v) % (H + 200)) - 100;
              const x = g.x - y * 0.12;
              return <line key={k} x1={x} y1={y} x2={x + g.l * 0.12} y2={y + g.l} stroke={clarao > 0.3 ? "#E8EEFF" : "#B9B4A6"} strokeWidth={g.w} strokeLinecap="round" />;
            })}
          </g>
        ))}
        {/* respingos no chão */}
        <g opacity={chuva * 0.6}>
          {RESPINGOS.map((r, k) => {
            const fase = (t / r.p + r.f) % 1;
            return <ellipse key={k} cx={r.x} cy={chao + 20 + (k % 6) * 40} rx={4 + fase * 26} ry={1.5 + fase * 5} fill="none" stroke="#C8C2B2" strokeWidth={1.6} opacity={1 - fase} />;
          })}
        </g>
        <Poeira t={t} i={abre * 0.9} />
      </svg>
      {/* clarão do relâmpago na tela toda */}
      <AbsoluteFill style={{ background: "#DCE6FF", mixBlendMode: "screen", opacity: clarao * 0.55 }} />
    </AbsoluteFill>
  );
};

/* -------------------- cena 5: caminha para a luz -------------------- */

const Caminha: React.FC<{ t: number; ini: number; fim: number }> = ({ t, ini }) => {
  const d = t - ini;
  const x = 230 + d * 52;
  const chao = 1240;
  return (
    <AbsoluteFill style={{ background: "#0A0805", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${1.06 + d * 0.01})` }}>
        <Foto nome="m4_raios" t={t} ini={ini} fim={ini + 8} mov="aproxima" seed={4} filtro="brightness(0.85) contrast(1.25) saturate(0.85) sepia(0.4)" />
      </AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <Defs />
        <DefsFiguras />
        <circle cx={760} cy={chao - 140} r={520} fill="url(#sol)" opacity={0.75} />
        {[-26, -12, 0, 12, 26].map((a, k) => (
          <Feixe key={k} x={760} y={chao - 160} base={-900} l0={6} l1={140 + k * 20} i={0.4 + 0.12 * Math.sin(t + k)} t={t} ang={a} />
        ))}
        <path d={`M -50 ${chao + 10} C 300 ${chao - 20} 700 ${chao - 10} 1130 ${chao + 20} L 1130 ${H} L -50 ${H} Z`} fill="#050403" />
        <ellipse cx={760} cy={chao + 30} rx={460} ry={28} fill={OURO} opacity={0.35} filter="url(#b24)" />
        <Figura pose={caminhada(d * 5.4)} x={x} chao={chao + 6} t={t} s={0.95} dir={1} veu={false} rim={1.2} luz="dir" />
        <Poeira t={t} i={1} />
      </svg>
    </AbsoluteFill>
  );
};

/* -------------------------- cena 6: chamado + logo -------------------------- */

const Chamado: React.FC<{ t: number }> = ({ t }) => {
  const atual = T_CHAMADAS.map((a, i) => ({ a, b: i + 1 < T_CHAMADAS.length ? T_CHAMADAS[i + 1] : T_LOGO, i })).find((c) => t >= c.a - 0.1 && t < c.b);
  const logo = t >= T_LOGO - 0.1;
  return (
    <AbsoluteFill style={{ background: PRETO }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <Defs />
        <Fumaca t={t} i={1.4} />
        <Feixe x={540} base={1550} l0={150} l1={580} i={logo ? 0.85 : 0.5} t={t} />
      </svg>
      {atual && <Cartao t={t} ini={atual.a} fim={atual.b} pre={CHAMADAS[atual.i].pre} linhas={CHAMADAS[atual.i].linhas} />}
      {logo && <Logo t={t} ini={T_LOGO} />}
    </AbsoluteFill>
  );
};
const Cartao: React.FC<{ t: number; ini: number; fim: number; pre: string; linhas: string[] }> = ({ t, ini, fim, pre, linhas }) => {
  const sai = lin(t, fim - 0.3, fim, 1, 0);
  const p = mola(t, ini - 0.05, 16, 120);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: sai, paddingBottom: 140 }}>
      <div style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: 40, letterSpacing: 8, color: BRANCO, opacity: p, marginBottom: 26, transform: `translateY(${(1 - p) * 20}px)` }}>{pre}</div>
      {linhas.map((l, k) => {
        const s = mola(t, ini + 0.1 + k * 0.16, 11, 150);
        return (
          <div key={k} style={{ fontFamily: "Anton", fontSize: 150, lineHeight: 1.06, letterSpacing: 3, color: OURO, transform: `scale(${0.55 + 0.45 * s})`, opacity: Math.min(1, s * 1.4), textAlign: "center", textShadow: "0 0 44px rgba(212,162,76,0.7), 0 6px 26px rgba(0,0,0,0.95)" }}>
            {l}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
const Logo: React.FC<{ t: number; ini: number }> = ({ t, ini }) => {
  const e = mola(t, ini, 16, 90);
  const varre = lin(t, ini + 0.3, ini + 1.5, -30, 130, Easing.inOut(Easing.quad));
  const txt = (extra: React.CSSProperties) => (
    <div style={{ fontFamily: "Anton", fontSize: 150, lineHeight: 1.02, letterSpacing: 6, ...extra }}>
      PALAVRA
      <br />
      QUE LEVANTA
    </div>
  );
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: Math.min(1, e * 1.3), paddingBottom: 140 }}>
      <div style={{ width: 520 * e, height: 3, background: OURO, boxShadow: `0 0 16px ${OURO}` }} />
      <div style={{ position: "relative", margin: "26px 0", textAlign: "center", transform: `scale(${0.85 + 0.15 * e})` }}>
        {txt({ color: OURO, textShadow: `0 0 ${40 + 12 * Math.sin(t * 3)}px rgba(212,162,76,0.75), 0 8px 30px rgba(0,0,0,0.9)` })}
        <div style={{ position: "absolute", inset: 0 }}>
          {txt({ color: "transparent", backgroundImage: `linear-gradient(105deg, rgba(255,250,235,0) ${varre - 10}%, rgba(255,250,235,0.95) ${varre}%, rgba(255,250,235,0) ${varre + 10}%)`, WebkitBackgroundClip: "text", backgroundClip: "text" })}
        </div>
      </div>
      <div style={{ width: 520 * e, height: 3, background: OURO, boxShadow: `0 0 16px ${OURO}` }} />
      <div style={{ marginTop: 40, fontFamily: "Montserrat", fontWeight: 700, fontSize: 30, letterSpacing: 6, color: BRANCO, opacity: 0.8 * lin(t, ini + 0.8, ini + 1.3, 0, 1) }}>UMA PALAVRA NOVA TODO DIA</div>
    </AbsoluteFill>
  );
};

/* -------------------------- textos cinéticos -------------------------- */

/** MEDO bate na tela (escala + separação de cor) e o resto da frase entra palavra a palavra. */
const Medos: React.FC<{ t: number }> = ({ t }) => {
  const i = T_MEDOS.reduce((acc, a, k) => (t >= a - 0.05 ? k : acc), -1);
  if (i < 0 || t >= T_VIRADA - 0.15) return null;
  const a = T_MEDOS[i];
  const fim = i + 1 < T_MEDOS.length ? T_MEDOS[i + 1] : T_VIRADA;
  const d = t - a;
  const bate = lin(d, 0, 0.16, 2.4, 1, Easing.out(Easing.cubic));
  const sep = 26 * Math.exp(-d / 0.12);
  const resto = FALA.slice(I_MEDOS[i] + 1, i + 1 < I_MEDOS.length ? I_MEDOS[i + 1] : idx("Mas escuta"));
  const sai = lin(t, fim - 0.2, fim, 1, 0);
  const estilo: React.CSSProperties = { fontFamily: "Anton", fontSize: 300, lineHeight: 1, letterSpacing: 8, position: "absolute", left: 0, right: 0, textAlign: "center" };
  return (
    <AbsoluteFill style={{ opacity: sai }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55), rgba(0,0,0,0.1) 45%, rgba(0,0,0,0.6))" }} />
      <div style={{ position: "absolute", top: 520, left: 0, right: 0, height: 320, transform: `scale(${bate})` }}>
        <div style={{ ...estilo, color: "#FF3B3B", opacity: 0.6, transform: `translateX(${-sep}px)`, mixBlendMode: "screen" }}>MEDO</div>
        <div style={{ ...estilo, color: "#3BE0FF", opacity: 0.6, transform: `translateX(${sep}px)`, mixBlendMode: "screen" }}>MEDO</div>
        <div style={{ ...estilo, color: BRANCO, WebkitTextStroke: "3px rgba(0,0,0,0.5)", textShadow: "0 10px 40px rgba(0,0,0,0.9)" }}>MEDO</div>
      </div>
      <div style={{ position: "absolute", top: 870, left: 60, right: 60, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 22px" }}>
        {resto.map((p, k) => {
          const s = mola(t, p.t - 0.04, 12, 180);
          return (
            <span key={k} style={{ fontFamily: "Anton", fontSize: 100, lineHeight: 1.1, color: k === resto.length - 1 ? OURO : BRANCO, textTransform: "uppercase", display: "inline-block", opacity: Math.min(1, s * 1.5), transform: `translateY(${(1 - s) * 40}px)`, textShadow: k === resto.length - 1 ? "0 0 30px rgba(212,162,76,0.7), 0 6px 22px rgba(0,0,0,0.95)" : "0 6px 22px rgba(0,0,0,0.95)" }}>
              {p.w.replace(/[.,]/g, "")}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Versículo palavra a palavra, no ritmo da voz: cada palavra acende quando é dita e fica dourada. */
const Versiculo: React.FC<{ t: number }> = ({ t }) => {
  if (t < T_VERSO[0] - 0.3 || t > T_VERSO[1] + 0.6) return null;
  const palavras = FALA.slice(I_VERSO[0], I_VERSO[1] + 1);
  // blocos separados por ";"
  const blocos: Palavra[][] = [[]];
  palavras.forEach((p) => {
    blocos[blocos.length - 1].push(p);
    if (/;$/.test(p.w)) blocos.push([]);
  });
  const b = blocos.reduce((acc, bl, k) => (bl.length && t >= bl[0].t - 0.25 ? k : acc), 0);
  const bloco = blocos[b];
  const fimB = b + 1 < blocos.length ? blocos[b + 1][0].t - 0.25 : T_VERSO[1] + 0.6;
  const op = lin(t, bloco[0].t - 0.3, bloco[0].t, 0, 1) * lin(t, fimB - 0.3, fimB, 1, 0);
  const ref = lin(t, T_VERSO[0] + 0.8, T_VERSO[0] + 1.6, 0, 1) * lin(t, T_VERSO[1] + 0.2, T_VERSO[1] + 0.6, 1, 0);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.25) 40%, rgba(0,0,0,0) 60%)" }} />
      <div style={{ position: "absolute", top: 250, left: 70, right: 70, height: 560, display: "flex", flexWrap: "wrap", alignContent: "center", justifyContent: "center", gap: "0 30px", opacity: op }}>
        {bloco.map((p, k) => {
          const d = t - p.t;
          const ac = lin(d, -0.08, 0.18, 0, 1);
          const brilha = d > -0.08 && d < 0.7 ? lin(d, -0.08, 0.1, 0, 1) * lin(d, 0.25, 0.7, 1, 0) : 0;
          return (
            <span key={k} style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 700, fontStyle: k === 0 ? "normal" : "italic", fontSize: 84, lineHeight: 1.28, display: "inline-block", color: brilha > 0.3 ? "#FFF4D6" : OURO_CLARO, opacity: 0.08 + 0.92 * ac, filter: `blur(${(1 - ac) * 6}px)`, transform: `translateY(${(1 - ac) * 18}px) scale(${1 + brilha * 0.06})`, textShadow: `0 0 ${20 + 30 * brilha}px rgba(241,207,133,${0.45 + 0.5 * brilha}), 0 4px 18px rgba(0,0,0,0.95)` }}>
              {p.w}
            </span>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: 830, left: 0, right: 0, textAlign: "center", fontFamily: "Montserrat", fontWeight: 800, fontSize: 38, letterSpacing: 10, color: BRANCO, opacity: 0.9 * ref, textShadow: "0 3px 14px rgba(0,0,0,0.9)" }}>{VERSICULO.referencia}</div>
    </AbsoluteFill>
  );
};

/** "DEUS TEM." bate em dourado. */
const DeusTem: React.FC<{ t: number }> = ({ t }) => {
  const fim = quando("Se você crê") - 0.1;
  if (t < T_DEUS_TEM - 0.05 || t > fim) return null;
  const d = t - T_DEUS_TEM;
  const bate = lin(d, 0, 0.18, 2.2, 1, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 380, opacity: lin(t, fim - 0.3, fim, 1, 0) }}>
      <div style={{ fontFamily: "Anton", fontSize: 230, letterSpacing: 6, color: OURO, transform: `scale(${bate})`, opacity: lin(d, 0, 0.08, 0, 1), textShadow: `0 0 ${50 + 20 * Math.exp(-d / 0.3)}px rgba(241,207,133,0.85), 0 8px 34px rgba(0,0,0,0.9)` }}>{DEUS_TEM.texto}</div>
    </AbsoluteFill>
  );
};

/* -------------------------- palco: transições -------------------------- */

const FUNDE = 0.45;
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
        else if (p.cena === "tempestade") conteudo = <Tempestade t={t} abre={0} local={t - p.ini} />;
        else if (p.cena === "abre") conteudo = <Tempestade t={t} abre={lin(t, T_VERSO[0] + 0.4, T_VERSO[1] - 0.5, 0, 1, Easing.inOut(Easing.sin))} local={t - p.ini} />;
        else if (p.cena === "caminha") conteudo = <Caminha t={t} ini={p.ini} fim={p.fim} />;
        else if (p.cena === "chamado") conteudo = <Chamado t={t} />;
        return (
          <AbsoluteFill key={p.idx} style={{ opacity: op, transform: `scale(${punch})` }}>
            {conteudo}
          </AbsoluteFill>
        );
      })}
      {/* volta para a tempestade no fim (loop) */}
      {t >= T_LOOP && (
        <AbsoluteFill style={{ opacity: lin(t, T_LOOP, DURACAO_S - 0.15, 0, 1) }}>
          <Tempestade t={t - DURACAO_S} abre={0} local={0} />
        </AbsoluteFill>
      )}
      {/* clarão branco nos cortes secos */}
      <AbsoluteFill style={{ background: "#FFF1D2", mixBlendMode: "screen", opacity: Math.max(0, ...PLANOS_R.filter((p) => p.corte === "flash").map((p) => (t >= p.ini && t < p.ini + 0.2 ? 0.75 * (1 - (t - p.ini) / 0.2) : 0))) }} />
      {/* vazamento de luz dourada que atravessa a tela nas fusões */}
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
// a legenda some onde já há texto grande na tela: medos, versículo, "Deus tem", chamadas
const FALA_LEG = FALA.filter((p, i) => {
  if (p.t >= T_MEDOS[0] - 0.1 && p.t < T_VIRADA - 0.1) return false;
  if (i >= I_VERSO[0] && i <= I_VERSO[1]) return false;
  if (i >= I_DEUS_TEM && i <= I_DEUS_TEM + 1) return false;
  return p.t < T_CHAMADAS[0] - 0.1;
});
const PAGINAS = paginar(FALA_LEG);

const Legenda: React.FC<{ t: number }> = ({ t }) => {
  const i = PAGINAS.findIndex((pg, k) => {
    const prox = PAGINAS[k + 1];
    const fim = !prox ? pg[pg.length - 1].f + 0.5 : Math.min(prox[0].t - 0.04, pg[pg.length - 1].f + 0.8);
    return t >= pg[0].t - 0.06 && t < fim;
  });
  if (i < 0 || t > T_CHAMADAS[0] - 0.05) return null;
  const pg = PAGINAS[i];
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 1380, transform: "translateY(-50%)", display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline", gap: "0 22px" }}>
      {pg.map((p, k) => {
        const s = mola(t, p.t - 0.04, 11, 190);
        const ativa = t >= p.t - 0.04 && t < p.f;
        return (
          <span key={k} style={{ position: "relative", display: "inline-block", fontFamily: "Anton", fontSize: p.ouro ? 116 : 92, lineHeight: 1.12, letterSpacing: 1.5, textTransform: "uppercase", color: p.ouro ? OURO : BRANCO, opacity: Math.min(1, s * 1.6), transform: `scale(${0.55 + 0.45 * s})`, WebkitTextStroke: "2.5px rgba(0,0,0,0.55)", paintOrder: "stroke fill", textShadow: p.ouro ? "0 0 30px rgba(212,162,76,0.65), 0 5px 18px rgba(0,0,0,0.95)" : "0 5px 18px rgba(0,0,0,0.95), 0 0 3px rgba(0,0,0,0.9)" }}>
            {p.w}
            {/* traço dourado sob a palavra que está sendo dita */}
            <span style={{ position: "absolute", left: "8%", right: "8%", bottom: 4, height: 7, borderRadius: 4, background: OURO, boxShadow: `0 0 14px ${OURO}`, transform: `scaleX(${ativa ? lin(t, p.t - 0.04, p.t + 0.12, 0, 1) : 0})`, opacity: 0.9 }} />
          </span>
        );
      })}
    </div>
  );
};

/* -------------------------------- vídeo -------------------------------- */

export const NaoTemas: React.FC<{ narracao?: boolean }> = ({ narracao = true }) => {
  const t = useCurrentFrame() / FPS;
  const naTempestade = t < T_MEDOS[0] || (t >= T_VERSO[0] && t < T_VERSO[1]);
  const fimLoop = lin(t, T_LOOP, DURACAO_S - 0.2, 1, 0); // atmosfera igual à do primeiro quadro
  return (
    <AbsoluteFill style={{ background: PRETO, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: camera(t) }}>
        <Palco t={t} />
        <Atmosfera t={t} fumaca={naTempestade ? 0.5 : 0.5 + 0.5 * fimLoop} poeira={naTempestade ? 0 : 0.8 * fimLoop} />
        <Medos t={t} />
        <Versiculo t={t} />
        <DeusTem t={t} />
        <Legenda t={t} />
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 0, left: 0, height: 8, width: `${(t / DURACAO_S) * 100}%`, background: `linear-gradient(90deg, ${OURO}, ${OURO_CLARO})`, boxShadow: `0 0 14px ${OURO}` }} />
      <Audio src={staticFile(narracao ? AUDIO_MIX : AUDIO_TRILHA)} />
    </AbsoluteFill>
  );
};
