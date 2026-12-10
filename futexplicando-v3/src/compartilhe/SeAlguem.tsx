/**
 * ============================================================================
 *  PALAVRA QUE LEVANTA · Shorts · "Se alguém te mandou esse vídeo..."
 *  1080×1920 · 30 fps · 50 s · animação 100% em código (Remotion/React + SVG)
 * ============================================================================
 *
 *  EXPORTAR EM MP4 (dentro de futexplicando-v3):
 *    com a narração-guia:  npx remotion render Short-SeAlguem videos/compartilhe/se_alguem_te_mandou.mp4 --codec=h264 --crf=18 --audio-bitrate=192k
 *    só trilha (p/ a sua voz):  npx remotion render Short-SeAlguem videos/compartilhe/se_alguem_SO_TRILHA.mp4 --props='{"narracao":false}' --codec=h264 --crf=18
 *    prévia rápida: acrescente --scale=0.5 · ver e ajustar ao vivo: npx remotion studio
 *
 *  AJUSTES (tudo no bloco LINHA DO TEMPO logo abaixo):
 *   - TEXTO: a narração. *palavra* = dourada e maior na legenda (vale para várias palavras).
 *   - TEMPOS: início de cada palavra (s, contado a partir de FALA_INICIO), tirado da narração-guia.
 *     Gravou a sua voz? Rode (com o .wav SEM o silêncio inicial):
 *       python3 tools/tempos_pregacao.py src/compartilhe/SeAlguem.tsx sua_narracao.wav
 *     (com TEMPOS = [] a legenda segue o ritmo de WPM palavras por minuto).
 *   - PLANOS: cada plano começa num trecho da fala ("em") ou num segundo (número) e vai até o
 *     próximo. img = imagem de public/compartilhe/imagens.json · cena = cena em código ·
 *     mov = aproxima | afasta | esq | dir | sobe | desce. Toda troca é uma fusão de luz dourada.
 *   - BENCAO, CHAMADAS, NOTIFICACAO, COMENTARIO, ENVIO_EM: textos e momentos da tela.
 *   - Trilha e efeitos: python3 tools/trilha_compartilhe.py [sua_narracao.wav] (lê este arquivo e põe
 *     os efeitos nas palavras certas) → public/compartilhe/trilha.wav e mix_com_narracao.wav.
 *     A sua narração deve começar em FALA_INICIO (0,9 s) — é assim que ela entra na mixagem.
 * ============================================================================
 */
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import manifesto from "../../public/compartilhe/imagens.json";

/* ============================ LINHA DO TEMPO ============================ */

export const FPS = 30;
export const DURACAO_S = 50;
export const FALA_INICIO = 0.9;
export const WPM = 150;

export const TEXTO = `
Se alguém *te mandou* esse vídeo, *para* tudo um instante.
Isso quer dizer que, no meio de tanta coisa, você passou pela cabeça de *alguém.* *Alguém* pensou em você hoje. E *orou por você.*
Talvez essa pessoa saiba o que você está passando. Talvez nem saiba. Mas *Deus sabe.*
Então receba agora esta *bênção,* que está na Palavra de Deus:
O Senhor te abençoe e te guarde. O Senhor faça resplandecer o seu rosto sobre ti, e tenha misericórdia de ti. O Senhor sobre ti levante o seu rosto, e te dê a paz.
*Paz* na sua mente. *Proteção* na sua casa. *Força* para o que você está enfrentando. Em nome de *Jesus.*
Agora é a sua vez. Pensa em uma pessoa que precisa dessa bênção hoje e manda pra ela. E escreve "eu recebo" aqui nos comentários.
`;

export const TEMPOS: number[] = [0.00, 0.28, 0.58, 0.86, 1.10, 1.32, 1.86, 2.20, 2.48, 2.72, 3.58, 3.78, 3.90, 4.18, 4.34, 4.48, 4.72, 5.00, 5.20, 5.81, 6.16, 6.56, 6.78, 7.16, 7.36, 7.92, 8.18, 8.62, 8.80, 9.08, 9.38, 9.72, 9.90, 10.18, 11.00, 11.38, 11.56, 11.92, 12.26, 12.40, 12.52, 12.74, 12.86, 13.62, 13.86, 14.10, 14.58, 14.90, 15.24, 15.98, 16.36, 16.82, 17.12, 17.34, 17.98, 18.16, 18.32, 18.46, 18.96, 19.14, 19.76, 20.00, 20.32, 20.56, 21.31, 21.50, 21.76, 22.44, 22.62, 22.92, 23.30, 24.06, 24.22, 24.36, 24.72, 24.98, 25.70, 25.94, 26.24, 27.00, 27.24, 27.59, 27.78, 28.22, 28.44, 28.80, 29.30, 29.46, 29.58, 30.31, 30.50, 30.70, 30.88, 31.06, 31.94, 32.16, 32.34, 32.50, 33.28, 33.66, 33.86, 33.98, 35.02, 35.20, 35.40, 35.48, 35.60, 35.86, 36.04, 36.77, 37.08, 37.38, 37.60, 38.44, 38.80, 39.04, 39.12, 39.26, 39.78, 40.06, 40.24, 40.38, 40.76, 41.16, 41.38, 41.64, 42.04, 42.34, 42.78, 43.06, 43.24, 43.68, 43.94, 44.42, 44.70, 45.40, 45.70, 45.88];

export const PLANOS: Plano[] = [
  // CENA 1 · gancho: celular recebe a notificação
  { em: 0, cena: "recebe" },
  // CENA 2 · o significado de ter recebido
  { em: "Isso quer", img: "c2_casal2", mov: "aproxima" },
  { em: "você passou", img: "c2_casal", mov: "sobe" },
  { em: "Alguém pensou", img: "c2_maos", mov: "aproxima" },
  { em: "E orou", img: "c2_mae", mov: "afasta" },
  // CENA 3 · identificação
  { em: "Talvez essa", img: "c3_janela", mov: "aproxima", chuva: true },
  { em: "Talvez nem", img: "c3_estrada", mov: "sobe" },
  { em: "Mas Deus", img: "c3_sozinho", mov: "aproxima" },
  // CENA 4 · a bênção (as imagens ficam suaves atrás do feixe e do texto)
  { em: "Então receba", img: "c4_sol", mov: "aproxima", fundo: true },
  { em: "O Senhor te", img: "c4_campo", mov: "sobe", fundo: true },
  { em: "O Senhor faça", img: "c4_maos", mov: "aproxima", fundo: true },
  { em: "O Senhor sobre", img: "c4_nuvens", mov: "afasta", fundo: true },
  // CENA 5 · declaração pessoal: silhueta levanta a cabeça
  { em: "Paz na", cena: "levanta" },
  // CENA 6 · chamado para compartilhar
  { em: "Agora é", cena: "chamado" },
  { em: "ENVIO", cena: "envia" },
];

/** As 3 linhas da bênção (serifada dourada, uma por vez). "em" = trecho da fala onde entra. */
export const BENCAO = [
  { em: "O Senhor te", texto: "O Senhor te abençoe\ne te guarde." },
  { em: "O Senhor faça", texto: "O Senhor faça resplandecer\no seu rosto sobre ti,\ne tenha misericórdia de ti." },
  { em: "O Senhor sobre", texto: "O Senhor sobre ti\nlevante o seu rosto,\ne te dê a paz." },
];
export const REFERENCIA = "Números 6:24-26";

export const NOTIFICACAO = { app: "Mensagem", texto: "Te mandei um vídeo", hora: "21:47" };
/** Textos grandes da cena 6 (entram na palavra "em"). */
export const CHAMADAS = [
  { em: "Pensa em", linhas: ["QUEM VOCÊ VAI", "ABENÇOAR HOJE?"] },
  { em: "manda pra", linhas: ["MANDA", "PRA ELA"] },
];
export const LOGO_EM = "E escreve";
export const COMENTARIO = 'COMENTA "EU RECEBO"';
/** Segundo em que entra o celular enviando o vídeo (fecha o loop com a abertura). */
export const ENVIO_EM = 47.4;

/** Áudio: só trilha (para gravar a sua voz por cima) ou narração + trilha já mixadas (gerados por tools/trilha_compartilhe.py). */
export const AUDIO_TRILHA = "compartilhe/trilha.wav";
export const AUDIO_MIX = "compartilhe/mix_com_narracao.wav";

/* ======================================================================== */

export const W = 1080;
export const H = 1920;
export const DURACAO = Math.round(DURACAO_S * FPS);
const PRETO = "#0B0B0B";
const OURO = "#D4A24C";
const OURO_CLARO = "#F1CF85";
const BRANCO = "#F5F5F5";

export type Mov = "aproxima" | "afasta" | "esq" | "dir" | "sobe" | "desce";
export type Plano = { em: string | number; n?: number; img?: string; cena?: string; mov?: Mov; chuva?: boolean; fundo?: boolean };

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

/* ------------------------- fala: palavras com tempo ------------------------- */

type Palavra = { w: string; t: number; f: number; ouro: boolean };
const prepararFala = (): Palavra[] => {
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
};
const FALA = prepararFala();
const quando = (em: string | number, n = 0): number => {
  if (typeof em === "number") return em;
  if (em === "ENVIO") return ENVIO_EM;
  const alvo = em.split(/\s+/).map(limpa);
  let achou = 0;
  for (let i = 0; i + alvo.length <= FALA.length; i++) {
    if (alvo.every((a, k) => limpa(FALA[i + k].w) === a)) {
      if (achou === n) return FALA[i].t;
      achou++;
    }
  }
  throw new Error(`Trecho não encontrado na fala: "${em}"`);
};

type PlanoR = Plano & { ini: number; fim: number; idx: number };
const PLANOS_R: PlanoR[] = PLANOS.map((p, i) => ({ ...p, idx: i, ini: quando(p.em, p.n) - (i > 0 ? 0.12 : 0), fim: 0 })).map((p, i, arr) => ({
  ...p,
  fim: i + 1 < arr.length ? arr[i + 1].ini : DURACAO_S,
}));
const T_BENCAO = BENCAO.map((b) => quando(b.em));
const T_CENA4 = quando("Então receba");
const T_CENA5 = quando("Paz na");
const T_CENA6 = quando("Agora é");
const T_LOGO = quando(LOGO_EM);
const T_CHAMADAS = CHAMADAS.map((c) => quando(c.em));
const T_FIM_BENCAO = T_CENA5 - 0.6;

/* ------------------------------ defs SVG ------------------------------ */

const Defs: React.FC = () => (
  <defs>
    <filter id="fumaca" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="70" />
    </filter>
    <filter id="blur24" x="-50%" y="-20%" width="200%" height="140%">
      <feGaussianBlur stdDeviation="24" />
    </filter>
    <filter id="blur8" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="8" />
    </filter>
    <filter id="blur3">
      <feGaussianBlur stdDeviation="3" />
    </filter>
    <linearGradient id="feixe" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={OURO_CLARO} stopOpacity="0.9" />
      <stop offset="0.55" stopColor={OURO} stopOpacity="0.32" />
      <stop offset="1" stopColor={OURO} stopOpacity="0" />
    </linearGradient>
    <radialGradient id="cisco">
      <stop offset="0" stopColor="#FFE6A8" stopOpacity="1" />
      <stop offset="0.35" stopColor={OURO_CLARO} stopOpacity="0.7" />
      <stop offset="1" stopColor={OURO} stopOpacity="0" />
    </radialGradient>
    <radialGradient id="tela">
      <stop offset="0" stopColor="#FFF1D6" stopOpacity="0.9" />
      <stop offset="0.4" stopColor={OURO_CLARO} stopOpacity="0.35" />
      <stop offset="1" stopColor={OURO} stopOpacity="0" />
    </radialGradient>
    <linearGradient id="vidro" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#1A1712" />
      <stop offset="1" stopColor="#0E0D0B" />
    </linearGradient>
    <linearGradient id="ombro" x1="1" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={OURO_CLARO} />
      <stop offset="1" stopColor={OURO} stopOpacity="0" />
    </linearGradient>
  </defs>
);

/* --------------------- atmosfera: fumaça, poeira, grão, vinheta --------------------- */

const NUVENS = (() => {
  const r = rng(7);
  return Array.from({ length: 9 }, () => ({ x: r() * W, y: 150 + r() * 1650, rx: 260 + r() * 260, ry: 160 + r() * 140, v: (r() - 0.5) * 40, f: r() * 6 }));
})();
const Fumaca: React.FC<{ t: number; i?: number }> = ({ t, i = 1 }) => (
  <g filter="url(#fumaca)" opacity={0.22 * i}>
    {NUVENS.map((n, k) => {
      const x = ((n.x + n.v * t + W * 3) % (W + 900)) - 450;
      return <ellipse key={k} cx={x} cy={n.y + Math.sin(t * 0.25 + n.f) * 60} rx={n.rx} ry={n.ry} fill="#8A7B66" opacity={0.5 + 0.5 * Math.sin(t * 0.3 + n.f)} />;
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
      return <circle key={k} cx={c.x + Math.sin(t * 0.4 * c.p + c.f) * c.a} cy={y} r={c.s * 2.6} fill="url(#cisco)" opacity={Math.min(1, o)} />;
    })}
  </g>
);
const Atmosfera: React.FC<{ t: number; fumaca?: number; poeira?: number }> = ({ t, fumaca = 1, poeira = 1 }) => (
  <>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <Defs />
      <Fumaca t={t} i={fumaca} />
      <Poeira t={t} i={poeira} />
    </svg>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 45% at ${40 + 25 * Math.sin(t * 0.08)}% ${18 + 8 * Math.cos(t * 0.06)}%, rgba(212,162,76,0.5), rgba(212,162,76,0) 70%)`, mixBlendMode: "soft-light", opacity: 0.6 }} />
    <AbsoluteFill style={{ background: "rgba(212,162,76,1)", mixBlendMode: "soft-light", opacity: 0.16 }} />
    <AbsoluteFill style={{ backgroundImage: `url(${staticFile("pregacao/grao.png")})`, backgroundPosition: `${Math.floor((t * 37) % 7) * 73}px ${Math.floor((t * 53) % 5) * 91}px`, mixBlendMode: "overlay", opacity: 0.09 }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 48%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.9) 100%)" }} />
  </>
);

/** Feixe de luz âmbar vindo de cima. */
const Feixe: React.FC<{ x: number; base: number; l0: number; l1: number; i: number; t: number; topo?: number }> = ({ x, base, l0, l1, i, t, topo = -80 }) => {
  if (i <= 0.001) return null;
  const tremor = 1 + Math.sin(t * 7.3) * 0.025 + Math.sin(t * 2.1) * 0.03;
  const poly = (a: number, b: number) => `${x - a},${topo} ${x + a},${topo} ${x + b},${base} ${x - b},${base}`;
  return (
    <g style={{ mixBlendMode: "screen" }} opacity={Math.min(1.6, i * tremor)}>
      <polygon points={poly(l0 * 1.6, l1 * 1.35)} fill="url(#feixe)" filter="url(#blur24)" opacity={0.45} />
      <polygon points={poly(l0, l1)} fill="url(#feixe)" filter="url(#blur24)" opacity={0.8} />
      <polygon points={poly(l0 * 0.35, l1 * 0.4)} fill="url(#feixe)" filter="url(#blur8)" opacity={0.55} />
      {[0, 1, 2, 3].map((k) => {
        const sx = (k - 1.5) * l0 * 0.5;
        const sb = (k - 1.5) * l1 * 0.5;
        return <polygon key={k} points={`${x + sx - 6},${topo} ${x + sx + 6},${topo} ${x + sb + 26},${base} ${x + sb - 26},${base}`} fill="url(#feixe)" opacity={Math.max(0, 0.12 + 0.1 * Math.sin(t * (0.7 + k * 0.31) + k * 2))} filter="url(#blur8)" />;
      })}
    </g>
  );
};

/* ------------------------------ fotos ------------------------------ */

const MAN = manifesto as Record<string, { arquivo: string }>;
const TRATAMENTO = "brightness(0.68) contrast(1.28) saturate(0.8) sepia(0.36)";
const movimento = (mov: Mov, k: number) => {
  switch (mov) {
    case "aproxima": return { s: 1.04 + 0.12 * k, x: 0, y: 0 };
    case "afasta": return { s: 1.16 - 0.12 * k, x: 0, y: 0 };
    case "esq": return { s: 1.14, x: 0.04 - 0.08 * k, y: 0 };
    case "dir": return { s: 1.14, x: -0.04 + 0.08 * k, y: 0 };
    case "sobe": return { s: 1.12, x: 0, y: 0.03 - 0.06 * k };
    case "desce": return { s: 1.12, x: 0, y: -0.03 + 0.06 * k };
  }
};
const Foto: React.FC<{ nome: string; t: number; ini: number; fim: number; mov: Mov; brilho?: number; seed: number }> = ({ nome, t, ini, fim, mov, brilho = 1, seed }) => {
  const item = MAN[nome];
  if (!item) throw new Error(`Imagem fora do manifesto: ${nome}`);
  const k = lin(t, ini - 0.5, fim + 0.5, 0, 1, Easing.linear);
  const m = movimento(mov, k);
  const fx = Math.sin(t * 0.6 + seed) * 0.003;
  const fy = Math.cos(t * 0.5 + seed) * 0.002;
  return (
    <AbsoluteFill style={{ filter: `${TRATAMENTO} brightness(${brilho})`, overflow: "hidden" }}>
      <Img src={staticFile(`compartilhe/${item.arquivo}`)} style={{ position: "absolute", inset: 0, width: W, height: H, objectFit: "cover", transform: `translate(${(m.x + fx) * W}px, ${(m.y + fy) * H}px) scale(${m.s})` }} />
    </AbsoluteFill>
  );
};

/** Chuva escorrendo no vidro (por cima da foto da janela). */
const GOTAS = (() => {
  const r = rng(11);
  return Array.from({ length: 70 }, () => ({ x: r() * W, y: r() * H, v: 60 + r() * 260, s: 2 + r() * 6, f: r() * 10 }));
})();
const Chuva: React.FC<{ t: number }> = ({ t }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    {GOTAS.map((g, k) => {
      const anda = Math.floor(t * 0.7 + g.f) % 3 === 0;
      const y = anda ? (g.y + ((t * g.v) % H)) % H : g.y;
      return (
        <g key={k} opacity={0.55}>
          {anda && <line x1={g.x} y1={y - g.s * 14} x2={g.x} y2={y} stroke="#C9B98F" strokeOpacity={0.25} strokeWidth={g.s * 0.6} />}
          <ellipse cx={g.x} cy={y} rx={g.s} ry={g.s * 1.3} fill="rgba(240,225,190,0.18)" stroke="rgba(255,240,205,0.45)" strokeWidth={1.2} />
        </g>
      );
    })}
  </svg>
);

/* ------------------------------ celular ------------------------------ */

const Coracao: React.FC<{ x: number; y: number; s: number; cor?: string }> = ({ x, y, s, cor = "#E0565B" }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 6 C0 -2 -12 -4 -12 4 C-12 10 -4 14 0 18 C4 14 12 10 12 4 C12 -4 0 -2 0 6 Z" fill={cor} />
);

/** Mão em silhueta segurando o celular. modo "recebe" (notificação chega) ou "envia" (polegar envia o vídeo). */
const Celular: React.FC<{ t: number; ini: number; fim: number; modo: "recebe" | "envia" }> = ({ t, ini, fim, modo }) => {
  const d = t - ini;
  const cx = 540, cy = 760, pw = 420, ph = 860;
  const x0 = cx - pw / 2, y0 = cy - ph / 2;
  // tela: liga (recebe) ou fica ligada e apaga no fim (envia) → o último quadro = o primeiro (loop)
  const luz = modo === "recebe" ? lin(d, 0.25, 0.55, 0, 1) : lin(t, fim - 0.75, fim - 0.05, 1, 0);
  const notif = modo === "recebe" ? spring({ frame: Math.max(0, (d - 0.55) * FPS), fps: FPS, config: { damping: 14, stiffness: 120 } }) : 0;
  const respira = Math.sin(t * 1.3) * 6;
  const polegar = modo === "envia" ? lin(d, 0.15, 0.75, 0, 1) - lin(d, 1.05, 1.45, 0, 1) : 0;
  const toque = modo === "envia" ? lin(d, 0.75, 0.9, 0, 1) * lin(d, 0.9, 1.6, 1, 0) : 0;
  const enviado = modo === "envia" ? lin(d, 0.95, 1.25, 0, 1) : 0;
  const voa = modo === "envia" ? lin(d, 0.8, 1.35, 0, 1, Easing.in(Easing.cubic)) : 0;
  return (
    <AbsoluteFill style={{ background: PRETO }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Defs />
        {/* a luz da tela ilumina a fumaça */}
        <g opacity={luz}>
          <ellipse cx={cx} cy={cy - 40} rx={720} ry={900} fill="url(#tela)" opacity={0.55} />
          <g style={{ mixBlendMode: "screen" }}>
            <Fumaca t={t + 20} i={2.6} />
          </g>
        </g>
        <g transform={`translate(0 ${respira}) rotate(-5 ${cx} ${cy})`}>
          {/* braço e palma (silhueta) */}
          <path d={`M ${cx - 250} ${H + 40} C ${cx - 230} 1500, ${cx - 200} 1300, ${cx - 150} ${y0 + ph - 120} L ${cx + 190} ${y0 + ph - 60} C ${cx + 230} 1350, ${cx + 260} 1600, ${cx + 300} ${H + 40} Z`} fill="#050505" />
          <ellipse cx={cx + 10} cy={y0 + ph - 50} rx={250} ry={150} fill="#050505" />
          {/* dedos por trás do celular: só as pontas aparecem à esquerda */}
          {[0, 1, 2, 3].map((k) => (
            <rect key={k} x={x0 - 44} y={y0 + ph - 420 + k * 84} width={120} height={70} rx={35} fill="#050505" stroke={OURO} strokeOpacity={0.12 + 0.3 * luz} strokeWidth={2.5} transform={`rotate(${-8 + k * 4} ${x0} ${y0 + ph - 385 + k * 84})`} />
          ))}
          {/* aro do celular com contorno de luz */}
          <rect x={x0 - 14} y={y0 - 14} width={pw + 28} height={ph + 28} rx={62} fill="#0A0A0A" stroke={OURO} strokeOpacity={0.25 + 0.5 * luz} strokeWidth={3} />
          <rect x={x0} y={y0} width={pw} height={ph} rx={50} fill="url(#vidro)" />
          {/* tela acesa */}
          <g opacity={luz}>
            <rect x={x0} y={y0} width={pw} height={ph} rx={50} fill="#2A2116" />
            <rect x={x0} y={y0} width={pw} height={ph} rx={50} fill="url(#tela)" opacity={0.35} />
            {modo === "recebe" ? (
              <>
                <text x={cx} y={y0 + 200} textAnchor="middle" fontFamily="Montserrat" fontWeight={300} fontSize={96} fill={BRANCO} opacity={0.92}>{NOTIFICACAO.hora}</text>
                <text x={cx} y={y0 + 246} textAnchor="middle" fontFamily="Montserrat" fontWeight={500} fontSize={24} fill={BRANCO} opacity={0.65}>quarta-feira</text>
                <g transform={`translate(0 ${(1 - notif) * -120})`} opacity={notif}>
                  <rect x={x0 + 22} y={y0 + 300} width={pw - 44} height={150} rx={30} fill="rgba(245,236,220,0.9)" />
                  <circle cx={x0 + 68} cy={y0 + 375} r={26} fill={OURO} />
                  <path d={`M ${x0 + 61} ${y0 + 362} L ${x0 + 81} ${y0 + 375} L ${x0 + 61} ${y0 + 388} Z`} fill="#fff" />
                  <text x={x0 + 108} y={y0 + 356} fontFamily="Montserrat" fontWeight={700} fontSize={26} fill="#2A2116">{NOTIFICACAO.app}</text>
                  <text x={x0 + pw - 40} y={y0 + 356} textAnchor="end" fontFamily="Montserrat" fontWeight={500} fontSize={20} fill="#6E6150">agora</text>
                  <text x={x0 + 108} y={y0 + 400} fontFamily="Montserrat" fontWeight={500} fontSize={21} fill="#2A2116">{NOTIFICACAO.texto}</text>
                  <Coracao x={x0 + pw - 56} y={y0 + 384} s={0.95} />
                </g>
              </>
            ) : (
              <>
                {/* conversa: o vídeo pronto para enviar */}
                <rect x={x0} y={y0} width={pw} height={110} rx={50} fill="rgba(0,0,0,0.35)" />
                <circle cx={x0 + 70} cy={y0 + 62} r={24} fill="#5A4A33" />
                <rect x={x0 + 110} y={y0 + 50} width={150} height={22} rx={11} fill="rgba(245,236,220,0.55)" />
                <g transform={`translate(${voa * 60} ${-voa * 380}) scale(${1 - voa * 0.25})`} opacity={1 - voa * 0.9} style={{ transformOrigin: `${cx}px ${y0 + 470}px` }}>
                  <rect x={x0 + 70} y={y0 + 250} width={pw - 110} height={430} rx={26} fill="#120F0B" stroke={OURO} strokeWidth={3} />
                  <rect x={x0 + 70} y={y0 + 250} width={pw - 110} height={330} rx={26} fill="#2B2116" />
                  <polygon points={`${cx - 60},${y0 + 250} ${cx + 30},${y0 + 250} ${cx + 110},${y0 + 580} ${cx - 140},${y0 + 580}`} fill={OURO} opacity={0.25} />
                  <circle cx={cx + 20} cy={y0 + 415} r={42} fill="rgba(255,255,255,0.85)" />
                  <path d={`M ${cx + 6} ${y0 + 392} L ${cx + 42} ${y0 + 415} L ${cx + 6} ${y0 + 438} Z`} fill="#2B2116" />
                  <text x={cx + 20} y={y0 + 625} textAnchor="middle" fontFamily="Anton" fontSize={30} letterSpacing={2} fill={OURO_CLARO}>PALAVRA QUE LEVANTA</text>
                  <text x={cx + 20} y={y0 + 660} textAnchor="middle" fontFamily="Montserrat" fontWeight={600} fontSize={19} fill={BRANCO} opacity={0.75}>Se alguém te mandou esse vídeo…</text>
                </g>
                {/* barra de digitação e botão enviar */}
                <rect x={x0 + 24} y={y0 + ph - 120} width={pw - 140} height={74} rx={37} fill="rgba(245,236,220,0.16)" />
                <circle cx={x0 + pw - 68} cy={y0 + ph - 83} r={44 + toque * 8} fill={OURO} />
                <circle cx={x0 + pw - 68} cy={y0 + ph - 83} r={44 + toque * 80} fill="none" stroke={OURO_CLARO} strokeWidth={4} opacity={toque} />
                <path d={`M ${x0 + pw - 90} ${y0 + ph - 103} L ${x0 + pw - 42} ${y0 + ph - 83} L ${x0 + pw - 90} ${y0 + ph - 63} L ${x0 + pw - 82} ${y0 + ph - 83} Z`} fill="#1A140C" />
                <g opacity={enviado} transform={`translate(0 ${(1 - enviado) * 20})`}>
                  <rect x={cx - 120} y={y0 + 380} width={240} height={70} rx={35} fill="rgba(245,236,220,0.92)" />
                  <text x={cx - 6} y={y0 + 427} textAnchor="middle" fontFamily="Montserrat" fontWeight={700} fontSize={28} fill="#2A2116">Enviado</text>
                  <path d={`M ${cx + 62} ${y0 + 414} l 12 12 l 22 -26`} stroke={OURO} strokeWidth={6} fill="none" strokeLinecap="round" />
                </g>
              </>
            )}
          </g>
          {/* polegar à direita, dedos à esquerda (silhueta com borda de luz) */}
          <g>
            <path
              d={`M ${x0 + pw + 30} ${y0 + ph + 40} C ${x0 + pw + 40} ${y0 + ph - 120}, ${x0 + pw - 10 - polegar * 40} ${y0 + ph - 200 - polegar * 30}, ${x0 + pw - 70 - polegar * 10} ${y0 + ph - 230 + polegar * 120} C ${x0 + pw - 120} ${y0 + ph - 250 + polegar * 120}, ${x0 + pw - 120} ${y0 + ph - 170 + polegar * 120}, ${x0 + pw - 80} ${y0 + ph - 130 + polegar * 60} C ${x0 + pw - 60} ${y0 + ph - 60}, ${x0 + pw - 80} ${y0 + ph + 20}, ${x0 + pw - 40} ${y0 + ph + 90} Z`}
              fill="#050505"
              stroke={OURO}
              strokeOpacity={0.15 + 0.35 * luz}
              strokeWidth={2.5}
            />
          </g>
        </g>
        <Poeira t={t} i={0.4 + 0.6 * luz} />
      </svg>
    </AbsoluteFill>
  );
};

/* -------------------- cena 5: silhueta levanta a cabeça -------------------- */

const CABECA = "M 0 -30 C -10 -120 30 -200 120 -215 C 200 -228 262 -180 270 -110 C 274 -80 270 -60 280 -40 C 292 -20 300 -5 292 4 C 284 12 276 14 278 24 C 280 36 274 42 270 52 C 268 66 262 80 240 84 C 214 88 200 96 196 120 L 0 120 Z";
const BUSTO = "M -520 760 C -500 520 -380 430 -170 400 C -100 390 -60 360 -50 300 L 150 300 C 160 360 200 390 270 400 C 480 430 600 520 620 760 Z";
const Levanta: React.FC<{ t: number; ini: number; fim: number }> = ({ t, ini, fim }) => {
  const k = lin(t, ini + 0.2, ini + 3.2, 0, 1, Easing.inOut(Easing.cubic));
  const ang = 28 - 40 * k; // graus: cabeça baixa → levantada
  const luz = 0.35 + 0.9 * k;
  const ox = 470, oy = 1180;
  const corpo = (dx: number, dy: number, cor: string, op = 1) => (
    <g transform={`translate(${ox + dx} ${oy + dy})`} opacity={op}>
      <path d={BUSTO} fill={cor} />
      <g transform={`translate(0 300) rotate(${ang} 50 0)`}>
        <rect x={-40} y={-90} width={190} height={140} fill={cor} />
        <path d={CABECA} transform="translate(-40 -110) scale(1.12)" fill={cor} />
      </g>
    </g>
  );
  return (
    <AbsoluteFill style={{ background: PRETO }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Defs />
        <Fumaca t={t} i={1.4} />
        <Feixe x={820} base={1500} l0={120} l1={520} i={0.25 + 0.55 * k} t={t} />
        <ellipse cx={760} cy={1200} rx={520} ry={700} fill="url(#tela)" opacity={0.18 + 0.3 * k} />
        {/* halo atrás da silhueta */}
        <g filter="url(#blur24)" opacity={0.5 * luz}>{corpo(0, 0, OURO)}</g>
        {/* borda de luz: cópia dourada por baixo e a silhueta preta deslocada por cima */}
        {corpo(0, 0, OURO_CLARO, Math.min(1, luz))}
        {corpo(-9, 9, "#060504")}
        {/* luz dourada nos ombros */}
        <g opacity={0.55 * k} style={{ mixBlendMode: "screen" }} filter="url(#blur8)">
          <path d={`M ${ox + 300} ${oy + 690} C ${ox + 420} ${oy + 720} ${ox + 560} ${oy + 800} ${ox + 600} ${oy + 980}`} stroke="url(#ombro)" strokeWidth={26} fill="none" />
        </g>
        <Poeira t={t} i={0.6 + 0.6 * k} />
      </svg>
      <AbsoluteFill style={{ opacity: lin(t, fim - 0.4, fim, 1, 0) * 0 }} />
    </AbsoluteFill>
  );
};

/* -------------------------- cena 6: chamado -------------------------- */

const Chamado: React.FC<{ t: number; ini: number; fim: number }> = ({ t }) => {
  const atual = T_CHAMADAS.map((a, i) => ({ a, b: i + 1 < T_CHAMADAS.length ? T_CHAMADAS[i + 1] : T_LOGO, i })).find((c) => t >= c.a - 0.1 && t < c.b);
  const logo = t >= T_LOGO - 0.1;
  return (
    <AbsoluteFill style={{ background: PRETO }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <Defs />
        <Fumaca t={t} i={1.3} />
        <Feixe x={540} base={1500} l0={150} l1={560} i={logo ? 0.8 : 0.45} t={t} />
      </svg>
      {atual && <TextoGrande t={t} ini={atual.a} fim={atual.b} linhas={CHAMADAS[atual.i].linhas} />}
      {logo && <Logo t={t} ini={T_LOGO} />}
    </AbsoluteFill>
  );
};
const TextoGrande: React.FC<{ t: number; ini: number; fim: number; linhas: string[] }> = ({ t, ini, fim, linhas }) => {
  const sai = lin(t, fim - 0.3, fim, 1, 0);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: sai }}>
      {linhas.map((l, k) => {
        const s = spring({ frame: Math.max(0, (t - ini - k * 0.18) * FPS), fps: FPS, config: { damping: 12, stiffness: 140 } });
        return (
          <div key={k} style={{ fontFamily: "Anton", fontSize: linhas.length > 1 && l.length > 9 ? 120 : 170, lineHeight: 1.08, letterSpacing: 3, color: k === linhas.length - 1 ? OURO : BRANCO, transform: `scale(${0.6 + 0.4 * s})`, opacity: Math.min(1, s * 1.4), textAlign: "center", WebkitTextStroke: "2px rgba(0,0,0,0.6)", textShadow: k === linhas.length - 1 ? "0 0 40px rgba(212,162,76,0.7), 0 6px 26px rgba(0,0,0,0.95)" : "0 6px 26px rgba(0,0,0,0.95)" }}>
            {l}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
const Logo: React.FC<{ t: number; ini: number }> = ({ t, ini }) => {
  const e = spring({ frame: Math.max(0, (t - ini) * FPS), fps: FPS, config: { damping: 16, stiffness: 90 } });
  const varre = lin(t, ini + 0.3, ini + 1.5, -30, 130, Easing.inOut(Easing.quad));
  const c = lin(t, ini + 0.8, ini + 1.3, 0, 1);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: Math.min(1, e * 1.3) }}>
      <div style={{ width: 520 * e, height: 3, background: OURO, boxShadow: `0 0 16px ${OURO}` }} />
      <div style={{ position: "relative", margin: "26px 0", textAlign: "center", transform: `scale(${0.85 + 0.15 * e})` }}>
        <div style={{ fontFamily: "Anton", fontSize: 150, lineHeight: 1.02, letterSpacing: 6, color: OURO, textShadow: `0 0 ${40 + 12 * Math.sin(t * 3)}px rgba(212,162,76,0.75), 0 8px 30px rgba(0,0,0,0.9)` }}>
          PALAVRA
          <br />
          QUE LEVANTA
        </div>
        {/* brilho que passa pelo logo (só dentro das letras) */}
        <div style={{ position: "absolute", inset: 0, fontFamily: "Anton", fontSize: 150, lineHeight: 1.02, letterSpacing: 6, color: "transparent", backgroundImage: `linear-gradient(105deg, rgba(255,250,235,0) ${varre - 10}%, rgba(255,250,235,0.95) ${varre}%, rgba(255,250,235,0) ${varre + 10}%)`, WebkitBackgroundClip: "text", backgroundClip: "text" }}>
          PALAVRA
          <br />
          QUE LEVANTA
        </div>
      </div>
      <div style={{ width: 520 * e, height: 3, background: OURO, boxShadow: `0 0 16px ${OURO}` }} />
      <div style={{ marginTop: 70, fontFamily: "Anton", fontSize: 72, letterSpacing: 3, color: BRANCO, opacity: c, transform: `translateY(${(1 - c) * 20}px)`, textShadow: "0 4px 20px rgba(0,0,0,0.95)" }}>{COMENTARIO}</div>
    </AbsoluteFill>
  );
};

/* -------------------------- cena 4: a bênção -------------------------- */

const Bencao: React.FC<{ t: number }> = ({ t }) => {
  if (t < T_CENA4 - 0.5 || t > T_FIM_BENCAO + 0.6) return null;
  const forca = lin(t, T_CENA4, T_BENCAO[0], 0.25, 0.45) + BENCAO.reduce((s, _, i) => s + lin(t, T_BENCAO[i], T_BENCAO[i] + 1.5, 0, 0.32), 0);
  const geral = lin(t, T_CENA4 - 0.5, T_CENA4, 0, 1) * lin(t, T_FIM_BENCAO, T_FIM_BENCAO + 0.6, 1, 0);
  const i = T_BENCAO.reduce((acc, a, k) => (t >= a - 0.15 ? k : acc), -1);
  return (
    <AbsoluteFill style={{ opacity: geral }}>
      <AbsoluteFill style={{ background: `rgba(11,11,11,${0.62 - 0.12 * Math.min(1, forca)})` }} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <Defs />
        <Fumaca t={t} i={1.2 + forca} />
        <Feixe x={540} base={1750} l0={110 + 60 * forca} l1={430 + 200 * forca} i={forca} t={t} />
      </svg>
      {i >= 0 &&
        BENCAO.map((b, k) => {
          if (k !== i && k !== i - 1) return null;
          const a = T_BENCAO[k];
          const fimL = k + 1 < T_BENCAO.length ? T_BENCAO[k + 1] : T_FIM_BENCAO + 0.6;
          const op = lin(t, a - 0.15, a + 0.6, 0, 1) * lin(t, fimL - 0.35, fimL, 1, 0);
          if (op <= 0.001) return null;
          return (
            <AbsoluteFill key={k} style={{ alignItems: "center", justifyContent: "center", opacity: op, transform: `translateY(${(1 - lin(t, a - 0.15, a + 0.8, 0, 1)) * 30 - 60}px)` }}>
              {b.texto.split("\n").map((l, j) => (
                <div key={j} style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 600, fontStyle: j === 0 ? "normal" : "italic", fontSize: 78, lineHeight: 1.3, color: OURO_CLARO, textAlign: "center", padding: "0 70px", textShadow: "0 0 30px rgba(212,162,76,0.6), 0 4px 18px rgba(0,0,0,0.95)" }}>
                  {l}
                </div>
              ))}
            </AbsoluteFill>
          );
        })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1420, textAlign: "center", fontFamily: "Montserrat", fontWeight: 700, fontSize: 36, letterSpacing: 8, color: BRANCO, opacity: 0.85 * lin(t, T_BENCAO[0] + 0.5, T_BENCAO[0] + 1.2, 0, 1) }}>
        {REFERENCIA.toUpperCase()}
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------- palco com fusão de luz dourada -------------------------- */

const FUNDE = 0.5;
const CENAS: Record<string, (t: number, ini: number, fim: number) => React.ReactNode> = {
  recebe: (t, ini, fim) => <Celular t={t} ini={ini} fim={fim} modo="recebe" />,
  envia: (t, ini, fim) => <Celular t={t} ini={ini} fim={fim} modo="envia" />,
  levanta: (t, ini, fim) => <Levanta t={t} ini={ini} fim={fim} />,
  chamado: (t, ini, fim) => <Chamado t={t} ini={ini} fim={fim} />,
};
const Palco: React.FC<{ t: number }> = ({ t }) => {
  const vis = PLANOS_R.filter((p) => t >= p.ini - FUNDE && t < p.fim + FUNDE);
  // fusão: o plano novo entra por cima; um clarão dourado aparece no meio da troca
  const clarao = Math.max(0, ...PLANOS_R.slice(1).map((p) => Math.max(0, 1 - Math.abs(t - p.ini) / FUNDE)));
  return (
    <>
      {vis.map((p) => {
        const op = p.idx === 0 ? 1 : lin(t, p.ini - FUNDE, p.ini + FUNDE * 0.4, 0, 1, Easing.linear);
        const conteudo = p.img ? (
          <>
            <Foto nome={p.img} t={t} ini={p.ini} fim={p.fim} mov={p.mov ?? "aproxima"} seed={p.idx} brilho={p.fundo ? 0.85 : 1} />
            {p.chuva && <Chuva t={t} />}
          </>
        ) : p.cena ? (
          CENAS[p.cena](t, p.ini, p.fim)
        ) : null;
        return (
          <AbsoluteFill key={p.idx} style={{ opacity: op }}>
            {conteudo}
          </AbsoluteFill>
        );
      })}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 60% at 50% 45%, rgba(255,226,160,0.9), rgba(212,162,76,0.35) 45%, rgba(212,162,76,0) 75%)`, mixBlendMode: "screen", opacity: 0.55 * Math.pow(clarao, 1.6) }} />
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
    const fimFrase = /[.!?:]$/.test(p.w);
    const chars = cur.map((c) => c.w).join(" ").length;
    const pausa = prox ? prox.t - p.f > 0.4 : true;
    if (!prox || fimFrase || /,$/.test(p.w) && cur.length >= 2 || (pausa && cur.length >= 2) || cur.length >= 4 || chars >= 18) {
      out.push(cur);
      cur = [];
    }
  });
  return out;
};
// a legenda some na bênção (já escrita na tela) e quando entram os textos grandes da cena 6
const FALA_LEG = FALA.filter((p) => !(p.t >= T_BENCAO[0] - 0.1 && p.t < T_CENA5 - 0.1) && p.t < T_CHAMADAS[0] - 0.1);
const PAGINAS = paginar(FALA_LEG);

const Legenda: React.FC<{ t: number }> = ({ t }) => {
  const i = PAGINAS.findIndex((pg, k) => {
    const prox = PAGINAS[k + 1];
    const fim = !prox ? pg[pg.length - 1].f + 0.5 : Math.min(prox[0].t - 0.04, pg[pg.length - 1].f + 0.8);
    return t >= pg[0].t - 0.06 && t < fim;
  });
  if (i < 0) return null;
  const pg = PAGINAS[i];
  const y = t < quando("Isso quer") ? 1360 : 1180;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: y, transform: "translateY(-50%)", display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline", gap: "0 22px" }}>
      {pg.map((p, k) => {
        const d = t - p.t;
        const s = d < -0.04 ? 0 : spring({ frame: Math.max(0, (d + 0.04) * FPS), fps: FPS, config: { damping: 11, stiffness: 190, mass: 0.6 } });
        return (
          <span
            key={k}
            style={{
              fontFamily: "Anton",
              fontSize: p.ouro ? 118 : 92,
              lineHeight: 1.12,
              letterSpacing: 1.5,
              textTransform: "uppercase",
              color: p.ouro ? OURO : BRANCO,
              opacity: Math.min(1, s * 1.6),
              transform: `scale(${0.55 + 0.45 * s})`,
              display: "inline-block",
              WebkitTextStroke: "2.5px rgba(0,0,0,0.55)",
              paintOrder: "stroke fill",
              textShadow: p.ouro ? "0 0 30px rgba(212,162,76,0.65), 0 5px 18px rgba(0,0,0,0.95)" : "0 5px 18px rgba(0,0,0,0.95), 0 0 3px rgba(0,0,0,0.9)",
            }}
          >
            {p.w}
          </span>
        );
      })}
    </div>
  );
};

/* -------------------------------- vídeo -------------------------------- */

export const SeAlguem: React.FC<{ narracao?: boolean }> = ({ narracao = true }) => {
  const t = useCurrentFrame() / FPS;
  const naCena5 = t >= T_CENA5 - 0.5 && t < T_CENA6;
  return (
    <AbsoluteFill style={{ background: PRETO }}>
      <Palco t={t} />
      <Bencao t={t} />
      <Atmosfera t={t} fumaca={naCena5 ? 0.6 : 1} />
      <Legenda t={t} />
      <div style={{ position: "absolute", top: 0, left: 0, height: 8, width: `${(t / DURACAO_S) * 100}%`, background: `linear-gradient(90deg, ${OURO}, ${OURO_CLARO})`, boxShadow: `0 0 14px ${OURO}` }} />
      <Audio src={staticFile(narracao ? AUDIO_MIX : AUDIO_TRILHA)} />
    </AbsoluteFill>
  );
};
