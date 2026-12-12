/**
 * ============================================================================
 *  PALAVRA QUE LEVANTA · Shorts · "Escolhe um" PARTE 2 ("Esse vídeo não apareceu por acaso")
 *  1080×1920 · 30 fps · ~41 s · interativo + loop (o último quadro é igual ao primeiro)
 * ============================================================================
 *
 *  EXPORTAR EM MP4 (dentro de futexplicando-v3):
 *    com a narração-guia:     npx remotion render Short-Escolhe2 videos/compartilhe/escolhe_um_parte2.mp4 --codec=h264 --crf=18 --audio-bitrate=192k
 *    só trilha (p/ a sua voz): npx remotion render Short-Escolhe2 videos/compartilhe/escolhe_um_parte2_SO_TRILHA.mp4 --props='{"narracao":false}' --codec=h264 --crf=18
 *
 *  AJUSTES (bloco LINHA DO TEMPO):
 *   - TEXTO / TEMPOS: narração e início de cada palavra. Com a sua gravação:
 *       python3 tools/tempos_pregacao.py src/compartilhe/Escolhe2.tsx sua_narracao.wav
 *   - CARTAS: o que cada carta revela (número, trecho onde abre, citação, referência na tela).
 *   - PLANOS: fundo de cada trecho (foto ou cena em código).
 *   - COMENTARIOS: os balões que sobem no final.
 *   - Trilha/efeitos: python3 tools/trilha_escolhe.py src/compartilhe/Escolhe2.tsx [sua_narracao_com_silencio.wav]
 * ============================================================================
 */
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import manifesto from "../../public/compartilhe/imagens.json";

/* ============================ LINHA DO TEMPO ============================ */

export const FPS = 30;
export const FALA_INICIO = 0.2;
export const CAUDA = 0.6;
export const WPM = 160;

export const TEXTO = `
Para. Esse vídeo não apareceu pra você por acaso. Escolhe um: um, dois ou três. Não pensa... escolhe agora.
Escolheu? Então abre comigo.
Um. Jeremias vinte e nove, onze: "Porque sou eu que conheço os planos que tenho para vocês, diz o Senhor." Você *não está perdido.* Deus sabe exatamente pra onde está *te levando.*
Dois. Salmo trinta e quatro, dezoito: "Perto está o Senhor dos que têm o coração quebrantado." Se o seu coração está partido, Ele está *mais perto* do que *nunca.*
Três. Filipenses quatro, treze: "Tudo posso naquele que me fortalece." Você *vai conseguir.* Não pela sua força, mas pela *força dEle.*
Comenta o número que você escolheu. E manda pra alguém escolher também.
`;

export const TEMPOS: number[] = [0.00, 0.82, 1.08, 1.34, 1.64, 1.98, 2.12, 2.32, 2.50, 3.40, 3.60, 4.16, 4.62, 5.02, 5.20, 5.70, 5.84, 6.48, 6.68, 7.94, 8.66, 8.82, 8.94, 9.74, 10.30, 10.76, 11.14, 11.26, 11.67, 12.08, 12.20, 12.42, 12.70, 12.88, 13.18, 13.44, 13.66, 13.82, 13.90, 14.12, 14.80, 14.92, 15.06, 15.70, 15.94, 16.12, 16.24, 17.10, 17.26, 17.52, 18.24, 18.42, 18.54, 18.68, 18.86, 19.50, 20.46, 20.72, 21.24, 21.34, 21.73, 22.12, 22.40, 22.60, 22.74, 23.00, 23.16, 23.32, 23.42, 23.50, 23.78, 24.67, 24.86, 24.94, 25.04, 25.30, 25.50, 26.26, 26.42, 26.54, 26.82, 27.00, 27.18, 27.28, 27.83, 28.60, 29.10, 29.48, 30.26, 30.50, 30.82, 31.12, 31.20, 31.40, 32.42, 32.60, 32.80, 33.64, 33.78, 33.94, 34.14, 34.88, 35.00, 35.16, 35.44, 36.22, 36.40, 36.56, 36.72, 36.88, 37.12, 37.71, 37.84, 38.08, 38.18, 38.34, 38.58];

export const CARTAS = [
  { n: "1", em: "Um. Jeremias", de: '"Porque sou', ate: 'Senhor."', ref: "JEREMIAS 29:11" },
  { n: "2", em: "Dois. Salmo", de: '"Perto está', ate: 'quebrantado."', ref: "SALMO 34:18" },
  { n: "3", em: "Três. Filipenses", de: '"Tudo posso', ate: 'fortalece."', ref: "FILIPENSES 4:13" },
];
/** Cabeçalho do quadro de escolha (1º e último quadro) e o selo da série. */
export const CABECALHO = ["ESSE VÍDEO NÃO É", "POR ACASO"];
export const SERIE = "PARTE 2";

export const PLANOS: Plano[] = [
  { em: 0, cena: "escolha" },
  { em: "Um. Jeremias", cena: "abre" },
  { em: '"Porque sou', img: "c4_nuvens", mov: "sobe", corte: "flash" },
  { em: "Você não está perdido.", img: "s2_estrada", mov: "aproxima" },
  { em: "Dois. Salmo", cena: "abre" },
  { em: '"Perto está', img: "m2_rosto", mov: "aproxima", corte: "flash" },
  { em: "Se o seu", img: "c4_maos", mov: "aproxima" },
  { em: "Três. Filipenses", cena: "abre" },
  { em: '"Tudo posso', img: "s4_monte", mov: "sobe", corte: "flash" },
  { em: "Você vai conseguir.", img: "s4_bracos", mov: "afasta" },
  { em: "Comenta", cena: "comenta", corte: "flash" },
];

export const COMENTARIOS = ["3 🙏", "Escolhi o 2 e chorei", "1 amém!!", "2 🙌", "O 3 era pra mim", "1 🙏🙏", "Escolhi o 2", "3, amém 🔥", "1 😭"];

export const AUDIO_TRILHA = "compartilhe/escolhe2_trilha.wav";
export const AUDIO_MIX = "compartilhe/escolhe2_mix.wav";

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

const FIM_FALA = FALA[FALA.length - 1].f;
export const DURACAO_S = Math.round((FIM_FALA + CAUDA) * 10) / 10;
export const DURACAO = Math.round(DURACAO_S * FPS);

type PlanoR = Plano & { ini: number; fim: number; idx: number };
const PLANOS_R: PlanoR[] = PLANOS.map((p, i) => ({ ...p, idx: i, ini: quando(p.em, p.n) - (i > 0 ? 0.08 : 0), fim: 0 })).map((p, i, arr) => ({
  ...p,
  fim: i + 1 < arr.length ? arr[i + 1].ini : DURACAO_S,
}));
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


/* ------------------------------ marcos da fala ------------------------------ */

const T_PARA = quando("Para.");
const T_NUMS = [quando("um, dois"), quando("dois ou"), FALA[idx("ou três.") + 1].t];
const T_PENSA = quando("Não pensa...");
const T_AGORA = quando("escolhe agora.");
const T_ESCOLHEU = quando("Escolheu?");
const T_ABRE = quando("Então abre");
const T_REV = CARTAS.map((c) => quando(c.em));
const T_Q = CARTAS.map((c) => quando(c.de));
const I_Q = CARTAS.map((c) => [idx(c.de), idx(c.ate)]);
const T_QF = I_Q.map(([, b]) => FALA[b].f);
const T_COMENTA = quando("Comenta");
const T_MANDA = quando("E manda");
const revAtual = (t: number) => T_REV.reduce((acc, a, k) => (t >= a - 0.1 ? k : acc), -1);
/** Impactos que tremem a câmera. */
const IMPACTOS: [number, number][] = [
  [T_PARA + 0.02, 22],
  ...T_NUMS.map((t) => [t, 8] as [number, number]),
  ...T_Q.map((t) => [t - 0.05, 18] as [number, number]),
  [T_COMENTA, 12],
];

/* ------------------------------ as 3 cartas ------------------------------ */

const CW = 290;
const CH = 400;
const XS = [70 + CW / 2, 540, 1010 - CW / 2];
const CY = 1000;

/** Envelope selado com lacre de cera e o número. abre: 0 fechado → 1 aberto (lacre parte, aba vira, papel sobe). */
const Carta: React.FC<{ n: string; t: number; seed: number; abre?: number; brilho?: number }> = ({ n, t, seed, abre = 0, brilho = 0 }) => {
  const parte = lin(abre, 0, 0.3, 0, 1);
  const aba = lin(abre, 0.2, 0.6, 1, -1);
  const papel = lin(abre, 0.5, 1, 0, 1);
  return (
    <svg width={CW + 120} height={CH + 260} viewBox={`${-60} ${-200} ${CW + 120} ${CH + 260}`} style={{ position: "absolute", left: -(CW + 120) / 2, top: -(CH + 260) / 2 - 70, overflow: "visible" }}>
      <defs>
        <linearGradient id={`pap${seed}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F3E7CB" />
          <stop offset="1" stopColor="#CDB98F" />
        </linearGradient>
        <radialGradient id={`cera${seed}`} cx="0.4" cy="0.35">
          <stop offset="0" stopColor="#C2342C" />
          <stop offset="0.7" stopColor="#7E1612" />
          <stop offset="1" stopColor="#4E0B08" />
        </radialGradient>
        <filter id={`gl${seed}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
      </defs>
      {/* brilho atrás */}
      <rect x={-20} y={-20} width={CW + 40} height={CH + 40} rx={30} fill={OURO_CLARO} opacity={0.18 + 0.6 * brilho + 0.5 * papel} filter={`url(#gl${seed})`} />
      {/* papel com luz saindo */}
      {papel > 0 && (
        <g transform={`translate(0 ${-papel * 190})`}>
          <rect x={22} y={20} width={CW - 44} height={CH - 60} rx={10} fill="#FFF8E6" />
          <rect x={22} y={20} width={CW - 44} height={CH - 60} rx={10} fill={OURO_CLARO} opacity={0.5 * papel} filter={`url(#gl${seed})`} />
          {[0, 1, 2, 3].map((k) => <rect key={k} x={50} y={60 + k * 34} width={CW - 100 - (k === 3 ? 60 : 0)} height={10} rx={5} fill="#C9B07A" opacity={0.6} />)}
        </g>
      )}
      {/* corpo do envelope */}
      <rect x={0} y={0} width={CW} height={CH} rx={18} fill={`url(#pap${seed})`} stroke={OURO} strokeWidth={5} />
      <path d={`M 0 ${CH} L ${CW / 2} ${CH * 0.56} L ${CW} ${CH}`} fill="none" stroke="#B59C6C" strokeWidth={3} />
      {/* aba (vira para cima ao abrir) */}
      <g transform={`translate(0 0) scale(1 ${aba})`}>
        <path d={`M 0 0 L ${CW / 2} ${CH * 0.5} L ${CW} 0 Z`} fill={aba < 0 ? "#BFA879" : "#E6D6B0"} stroke="#B59C6C" strokeWidth={3} />
      </g>
      {/* lacre de cera: parte em dois */}
      {parte < 1 && (
        <g opacity={1 - parte}>
          {[-1, 1].map((lado) => (
            <g key={lado} transform={`translate(${CW / 2 + lado * parte * 70} ${CH * 0.5 + parte * 60}) rotate(${lado * parte * 40})`}>
              <clipPath id={`m${seed}${lado}`}>
                <rect x={lado < 0 ? -90 : 0} y={-90} width={90} height={180} />
              </clipPath>
              <g clipPath={`url(#m${seed}${lado})`}>
                <circle r={74} fill={`url(#cera${seed})`} />
                <circle r={58} fill="none" stroke="#5B0E0A" strokeWidth={4} opacity={0.6} />
                <text x={0} y={36} textAnchor="middle" fontFamily="Anton" fontSize={104} fill={OURO_CLARO} style={{ filter: "drop-shadow(0 2px 2px rgba(0,0,0,0.6))" }}>{n}</text>
              </g>
            </g>
          ))}
        </g>
      )}
    </svg>
  );
};

/** Posição/estado de cada carta no tempo t. */
const estadoCarta = (k: number, t: number) => {
  const bob = Math.sin(t * 1.6 + k * 2.1) * 12;
  const rot = Math.sin(t * 1.1 + k) * 2.5;
  // pulsa quando o número é dito
  const d = t - T_NUMS[k];
  const pulso = d > -0.05 && d < 0.6 ? Math.sin(Math.min(1, (d + 0.05) / 0.5) * Math.PI) : 0;
  // tremem juntas no "escolhe agora"
  const treme = t > T_AGORA - 0.1 && t < T_ESCOLHEU ? Math.sin(t * 60 + k) * 4 : 0;
  // entrada no começo do loop e no fim (vêm de baixo)
  return { x: XS[k] + treme, y: CY + bob, rot: rot + treme * 0.4, s: 1 + 0.14 * pulso, brilho: pulso };
};

/** Fundo comum: breu dourado com fumaça e um feixe de luz. */
const Fundo: React.FC<{ t: number; luz?: number }> = ({ t, luz = 0.6 }) => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 45%, #2a1f12 0%, #0b0806 70%, #050403 100%)", overflow: "hidden" }}>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <Defs />
      <Fumaca t={t} i={1.3} />
      <Feixe x={540} base={1500} l0={120} l1={560} i={luz} t={t} />
      <Poeira t={t} i={0.9} />
    </svg>
  </AbsoluteFill>
);

const titulo = (extra: React.CSSProperties = {}): React.CSSProperties => ({ fontFamily: "Anton", textAlign: "center", WebkitTextStroke: "3px rgba(0,0,0,0.5)", paintOrder: "stroke fill", ...extra });

/** Cabeçalho do quadro de escolha (o mesmo no 1º e no último quadro). */
const Cabecalho: React.FC<{ t: number; linha2: string; cor2?: string; pulso?: number; op?: number }> = ({ t, linha2, cor2 = OURO, pulso = 0, op = 1 }) => (
  <div style={{ position: "absolute", top: 236, left: 40, right: 40, opacity: op }}>
    <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}>
      <div style={{ padding: "6px 22px", borderRadius: 30, background: OURO, fontFamily: "Montserrat", fontWeight: 900, fontSize: 30, letterSpacing: 4, color: PRETO }}>{SERIE}</div>
    </div>
    <div style={titulo({ fontSize: 74, lineHeight: 1.08, color: BRANCO, textShadow: "0 6px 24px rgba(0,0,0,0.95)" })}>
      {CABECALHO[0]}
      <br />
      {CABECALHO[1]}
    </div>
    <div style={titulo({ marginTop: 18, fontSize: linha2.length > 14 ? 112 : 150, lineHeight: 1, whiteSpace: "nowrap", color: cor2, transform: `scale(${1 + 0.08 * pulso + 0.015 * Math.sin(t * 6)})`, textShadow: "0 0 46px rgba(212,162,76,0.75), 0 8px 30px rgba(0,0,0,0.95)" })}>{linha2}</div>
  </div>
);

const Cartas: React.FC<{ t: number; op?: number; entra?: number }> = ({ t, op = 1, entra = 1 }) => (
  <>
    {[0, 1, 2].map((k) => {
      const e = estadoCarta(k, t);
      return (
        <div key={k} style={{ position: "absolute", left: e.x, top: e.y + (1 - entra) * (500 + 120 * k), opacity: op, transform: `rotate(${e.rot}deg) scale(${e.s})` }}>
          <Carta n={CARTAS[k].n} t={t} seed={k} brilho={e.brilho} />
        </div>
      );
    })}
  </>
);

/** Cena 1: escolha. */
const Escolha: React.FC<{ t: number }> = ({ t }) => {
  // "PARA." bate na tela por cima de tudo
  const dPara = t - T_PARA;
  const para = dPara > -0.05 && dPara < 0.75 ? lin(dPara, 0.5, 0.75, 1, 0) : 0;
  const bate = lin(dPara, -0.05, 0.12, 2.4, 1, Easing.out(Easing.cubic));
  const pensa = t >= T_PENSA - 0.05 && t < T_ESCOLHEU - 0.05;
  const linha2 = t >= T_ESCOLHEU - 0.05 ? (t >= T_ABRE - 0.05 ? "ABRE COMIGO" : "ESCOLHEU?") : pensa ? (t >= T_AGORA - 0.05 ? "ESCOLHE AGORA!" : "NÃO PENSA...") : "ESCOLHE UM";
  const trocas = [T_PENSA, T_AGORA, T_ESCOLHEU, T_ABRE];
  const ult = trocas.reduce((acc, a) => (t >= a - 0.05 ? a : acc), -10);
  const pulso = Math.exp(-Math.max(0, t - ult) / 0.25) * (t >= ult ? 1 : 0);
  // ampulheta: barra que esvazia entre "não pensa" e "escolheu?"
  const barra = lin(t, T_PENSA, T_ESCOLHEU - 0.1, 1, 0, Easing.linear);
  return (
    <AbsoluteFill>
      <Fundo t={t} luz={0.55 + 0.3 * pulso} />
      <Cabecalho t={t} linha2={linha2} cor2={t >= T_AGORA - 0.05 && t < T_ESCOLHEU - 0.05 ? "#FF6A4D" : OURO} pulso={pulso} />
      <Cartas t={t} />
      {pensa && (
        <div style={{ position: "absolute", top: 1330, left: 190, right: 190, height: 24, borderRadius: 12, background: "rgba(255,255,255,0.15)", overflow: "hidden" }}>
          <div style={{ width: `${barra * 100}%`, height: "100%", borderRadius: 12, background: `linear-gradient(90deg, #FF6A4D, ${OURO})`, boxShadow: "0 0 18px rgba(255,106,77,0.8)" }} />
        </div>
      )}
      {para > 0 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: `rgba(0,0,0,${0.55 * para})` }}>
          <div style={titulo({ fontSize: 330, color: BRANCO, opacity: para, transform: `scale(${bate})`, textShadow: "0 0 60px rgba(255,255,255,0.35), 0 12px 40px rgba(0,0,0,0.95)" })}>PARA!</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/** Cena: a carta escolhida vai para o centro e abre; as outras saem. */
const Abre: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  const ini = T_REV[k];
  const vem = lin(t, ini - 0.1, ini + 0.45, 0, 1, Easing.inOut(Easing.cubic));
  const abre = lin(t, T_Q[k] - 0.75, T_Q[k] - 0.05, 0, 1, Easing.inOut(Easing.quad));
  const e = estadoCarta(k, t);
  const x = interpolate(vem, [0, 1], [e.x, 540]);
  const y = interpolate(vem, [0, 1], [e.y, 1060]);
  const s = interpolate(vem, [0, 1], [1, 1.75]);
  const flash = lin(t, T_Q[k] - 0.35, T_Q[k] - 0.05, 0, 1, Easing.in(Easing.quad));
  const refS = mola(t, ini + 0.35, 12, 170);
  return (
    <AbsoluteFill>
      <Fundo t={t} luz={0.6 + 0.8 * abre} />
      {/* as outras cartas saem para os lados */}
      {[0, 1, 2]
        .filter((j) => j !== k)
        .map((j) => {
          const ej = estadoCarta(j, t);
          const lado = j < k ? -1 : j > k ? 1 : 0;
          return (
            <div key={j} style={{ position: "absolute", left: ej.x + lado * vem * 700, top: ej.y + vem * 200, opacity: 1 - vem, transform: `rotate(${ej.rot + lado * vem * 30}deg) scale(${1 - 0.3 * vem})` }}>
              <Carta n={CARTAS[j].n} t={t} seed={j} />
            </div>
          );
        })}
      <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${e.rot * (1 - vem)}deg) scale(${s})` }}>
        <Carta n={CARTAS[k].n} t={t} seed={k} abre={abre} brilho={0.6} />
      </div>
      <div style={{ position: "absolute", top: 1470, left: 0, right: 0, textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: 52, letterSpacing: 10, color: OURO_CLARO, opacity: Math.min(1, refS * 1.5), transform: `translateY(${(1 - refS) * 30}px)`, textShadow: "0 4px 18px rgba(0,0,0,0.95)" }}>{CARTAS[k].ref}</div>
      <AbsoluteFill style={{ background: "#FFF6E0", opacity: flash * 0.95 }} />
    </AbsoluteFill>
  );
};

/** Etiqueta do topo durante cada revelação: "VOCÊ ESCOLHEU O 1?" */
const Etiqueta: React.FC<{ t: number }> = ({ t }) => {
  const k = revAtual(t);
  if (k < 0 || t >= T_COMENTA - 0.1) return null;
  const e = mola(t, T_REV[k] - 0.05, 10, 200);
  return (
    <div style={{ position: "absolute", top: 225, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "14px 34px", borderRadius: 60, background: "rgba(11,11,11,0.78)", border: `4px solid ${OURO}`, transform: `scale(${0.6 + 0.4 * e})`, opacity: Math.min(1, e * 1.5), boxShadow: "0 0 30px rgba(212,162,76,0.45)" }}>
        <span style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 40, letterSpacing: 3, color: BRANCO }}>VOCÊ ESCOLHEU O</span>
        <span style={{ fontFamily: "Anton", fontSize: 76, lineHeight: 1, color: OURO }}>{CARTAS[k].n}</span>
        <span style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 40, color: BRANCO }}>?</span>
      </div>
    </div>
  );
};

/** Versículo palavra a palavra (cada palavra acende quando é dita). */
const Versiculo: React.FC<{ t: number }> = ({ t }) => {
  const k = CARTAS.findIndex((_, j) => t >= T_Q[j] - 0.1 && t < T_QF[j] + 0.5);
  if (k < 0) return null;
  const palavras = FALA.slice(I_Q[k][0], I_Q[k][1] + 1);
  const op = lin(t, T_Q[k] - 0.1, T_Q[k] + 0.15, 0, 1) * lin(t, T_QF[k] + 0.25, T_QF[k] + 0.5, 1, 0);
  const longo = palavras.length > 9;
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 45% at 50% 50%, rgba(0,0,0,0.55), rgba(0,0,0,0) 80%)" }} />
      <div style={{ position: "absolute", top: 420, left: 60, right: 60, height: 820, display: "flex", flexWrap: "wrap", alignContent: "center", justifyContent: "center", gap: "0 28px" }}>
        {palavras.map((p, j) => {
          const d = t - p.t;
          const ac = lin(d, -0.08, 0.18, 0, 1);
          const brilha = d > -0.08 && d < 0.7 ? lin(d, -0.08, 0.1, 0, 1) * lin(d, 0.25, 0.7, 1, 0) : 0;
          return (
            <span key={j} style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 700, fontStyle: "italic", fontSize: longo ? 92 : 116, lineHeight: 1.25, display: "inline-block", color: brilha > 0.3 ? "#FFF4D6" : OURO_CLARO, opacity: 0.1 + 0.9 * ac, filter: `blur(${(1 - ac) * 6}px)`, transform: `translateY(${(1 - ac) * 18}px) scale(${1 + brilha * 0.06})`, textShadow: `0 0 ${20 + 30 * brilha}px rgba(241,207,133,${0.45 + 0.5 * brilha}), 0 4px 18px rgba(0,0,0,0.95)` }}>
              {p.w.replace(/"/g, "")}
            </span>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: 1300, left: 0, right: 0, textAlign: "center", fontFamily: "Montserrat", fontWeight: 800, fontSize: 40, letterSpacing: 10, color: BRANCO, opacity: 0.9, textShadow: "0 3px 14px rgba(0,0,0,0.9)" }}>{CARTAS[k].ref}</div>
    </AbsoluteFill>
  );
};

/** Final: as cartas voltam, "COMENTA 1, 2 OU 3", balões de comentário sobem. Termina igual ao 1º quadro. */
const BALOES = (() => {
  const r = rng(77);
  return COMENTARIOS.map((c, k) => ({ c, dt: 0.15 + k * 0.32 + r() * 0.1, x: 60 + r() * 90, dir: k % 2 === 1, w: r() }));
})();
const Comenta: React.FC<{ t: number }> = ({ t }) => {
  const ini = T_COMENTA - 0.1;
  const entra = mola(t, ini, 14, 120);
  const fimLoop = lin(t, DURACAO_S - 0.55, DURACAO_S - 0.1, 0, 1);
  const manda = t >= T_MANDA - 0.05;
  const linha2 = fimLoop > 0.5 ? "ESCOLHE UM" : manda ? "MANDA PRA ALGUÉM" : "COMENTA 1, 2 OU 3";
  const pulso = Math.exp(-Math.max(0, t - (manda ? T_MANDA : ini)) / 0.25);
  return (
    <AbsoluteFill>
      <Fundo t={t} luz={0.6} />
      <Cabecalho t={t} linha2={linha2} cor2={OURO} pulso={fimLoop > 0.5 ? 0 : pulso} />
      <Cartas t={t} entra={entra} />
      {BALOES.map((b, k) => {
        const d = t - (ini + b.dt);
        if (d < 0 || d > 1.8) return null;
        const y = 1640 - d * 260;
        const op = lin(d, 0, 0.2, 0, 1) * lin(d, 1.3, 1.8, 1, 0) * (1 - fimLoop);
        const s = mola(t, ini + b.dt, 10, 220);
        return (
          <div key={k} style={{ position: "absolute", ...(b.dir ? { right: b.x } : { left: b.x }), top: y, opacity: op, transform: `scale(${0.5 + 0.5 * s})`, transformOrigin: b.dir ? "right center" : "left center", display: "flex", alignItems: "center", gap: 14, padding: "14px 24px", borderRadius: 40, background: "rgba(245,245,245,0.95)", boxShadow: "0 8px 26px rgba(0,0,0,0.6)" }}>
            <div style={{ width: 56, height: 56, borderRadius: 28, background: `hsl(${30 + b.w * 40}, 45%, ${45 + b.w * 20}%)` }} />
            <span style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: 44, color: "#151515", whiteSpace: "nowrap" }}>{b.c}</span>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* -------------------------- palco: transições -------------------------- */

const FUNDE = 0.3;
const Palco: React.FC<{ t: number }> = ({ t }) => {
  const vis = PLANOS_R.filter((p, i) => {
    const prox = PLANOS_R[i + 1];
    const ext = prox && prox.corte !== "flash" && prox.cena !== "abre" ? FUNDE : 0;
    return t >= p.ini - (p.corte === "flash" || p.cena === "abre" ? 0 : FUNDE) && t < p.fim + ext;
  });
  let nAbre = -1;
  const abreIdx = new Map<number, number>();
  PLANOS_R.forEach((p) => {
    if (p.cena === "abre") abreIdx.set(p.idx, ++nAbre);
  });
  return (
    <>
      {vis.map((p) => {
        const op = p.idx === 0 || p.corte === "flash" || p.cena === "abre" ? 1 : lin(t, p.ini - FUNDE, p.ini + FUNDE * 0.4, 0, 1, Easing.linear);
        const punch = p.corte === "flash" ? 1 + 0.08 * Math.exp(-(t - p.ini) / 0.18) : 1;
        let conteudo: React.ReactNode = null;
        if (p.img) conteudo = <Foto nome={p.img} t={t} ini={p.ini} fim={p.fim} mov={p.mov ?? "aproxima"} seed={p.idx} brilho={0.9} />;
        else if (p.cena === "escolha") conteudo = <Escolha t={t} />;
        else if (p.cena === "abre") conteudo = <Abre t={t} k={abreIdx.get(p.idx)!} />;
        else if (p.cena === "comenta") conteudo = <Comenta t={t} />;
        return (
          <AbsoluteFill key={p.idx} style={{ opacity: op, transform: `scale(${punch})` }}>
            {conteudo}
          </AbsoluteFill>
        );
      })}
      {/* clarão que sai da carta aberta (continua o flash da cena Abre) */}
      <AbsoluteFill style={{ background: "#FFF6E0", opacity: Math.max(0, ...T_Q.map((q) => (t >= q - 0.05 && t < q + 0.35 ? 0.95 * (1 - (t - q + 0.05) / 0.4) : 0))) }} />
      <AbsoluteFill style={{ background: "#FFF1D2", mixBlendMode: "screen", opacity: t >= T_COMENTA - 0.1 && t < T_COMENTA + 0.1 ? 0.7 * (1 - (t - T_COMENTA + 0.1) / 0.2) : 0 }} />
      {/* vazamento de luz dourada nas fusões */}
      {PLANOS_R.slice(1)
        .filter((p) => p.corte !== "flash" && p.cena !== "abre")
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
  ["Para.", "comigo."],
  ["Um. Jeremias", 'Senhor."'],
  ["Dois. Salmo", 'quebrantado."'],
  ["Três. Filipenses", 'fortalece."'],
  ["Comenta", "também."],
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

export const Escolhe2: React.FC<{ narracao?: boolean }> = ({ narracao = true }) => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ background: PRETO, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: camera(t) }}>
        <Palco t={t} />
        <Atmosfera t={t} />
        <Versiculo t={t} />
        <Legenda t={t} />
      </AbsoluteFill>
      <Etiqueta t={t} />
      <div style={{ position: "absolute", bottom: 250, left: 0, right: 0, textAlign: "center", fontFamily: "Anton", fontSize: 30, letterSpacing: 6, color: OURO, opacity: 0.55 }}>PALAVRA QUE LEVANTA</div>
      <Audio src={staticFile(narracao ? AUDIO_MIX : AUDIO_TRILHA)} />
    </AbsoluteFill>
  );
};
