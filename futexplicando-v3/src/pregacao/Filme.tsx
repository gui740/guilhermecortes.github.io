/**
 * PALAVRA QUE LEVANTA · "Deus não desistiu de você" — motor visual comum aos 6 atos.
 * Tudo o que dá a "cara de filme único" mora aqui: tratamento de cor, Ken Burns/paralaxe,
 * fumaça, poeira dourada, grão, vinheta, legenda palavra a palavra, título de capítulo,
 * tela de versículo, barra de progresso e as cenas em código (vela, feixe, silhuetas, título).
 * Cada ato (Ato1.tsx, Ato2.tsx...) só define a linha do tempo dele e chama estas peças.
 */
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import manifesto from "../../public/pregacao/imagens.json";
import { Figura, Luz, POSES, viva } from "../palavra/Silhuetas";

export const W = 1920;
export const H = 1080;
export const FPS = 30;
export const PRETO = "#0B0B0B";
export const OURO = "#D4A24C";
export const OURO_CLARO = "#F1CF85";
export const BRANCO = "#F5F5F5";

/** Duração do filme inteiro (para a barra de progresso contínua entre os atos). */
export const FILME_TOTAL = 444.9;

/* ------------------------------------------------------------------ */
/* utilidades                                                          */
/* ------------------------------------------------------------------ */

export const ease = Easing.bezier(0.45, 0, 0.25, 1);
export const lin = (t: number, a: number, b: number, va: number, vb: number, e: (x: number) => number = ease) =>
  b <= a ? (t < a ? va : vb) : interpolate(t, [a, b], [va, vb], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
export const rng = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
};
const limpa = (w: string) => w.replace(/[^\wÀ-ú]/g, "").toLowerCase();

/* ------------------------------------------------------------------ */
/* fala: palavras com tempo                                            */
/* ------------------------------------------------------------------ */

export type Palavra = { w: string; t: number; f: number; ouro: boolean };

/**
 * Monta as palavras da narração com tempo. *palavra* (ou *várias palavras*) = dourada.
 * tempos: início de cada palavra (s, relativo ao início da fala). Se a contagem não bater
 * com o texto, usa o modelo de ~wpm palavras por minuto com pausas na pontuação.
 */
export const prepararFala = (texto: string, tempos: number[], inicio: number, wpm = 140): Palavra[] => {
  const brutas: { w: string; ouro: boolean; par: boolean }[] = [];
  texto
    .trim()
    .split(/\n+/)
    .forEach((par, ip) => {
      let ouro = false;
      par
        .split(/\s+/)
        .filter(Boolean)
        .forEach((tok, k) => {
          if (tok.startsWith("*")) ouro = true;
          brutas.push({ w: tok.replace(/\*/g, ""), ouro, par: ip > 0 && k === 0 });
          if (/\*[.,:;!?…]*$/.test(tok)) ouro = false;
        });
    });
  let ts: number[];
  if (tempos.length === brutas.length) ts = tempos.slice();
  else {
    const base = 60 / wpm;
    let t = 0;
    ts = brutas.map((p, i) => {
      if (p.par) t += 0.6;
      const ini = t;
      t += base * (0.55 + 0.45 * Math.min(p.w.length, 10) / 5);
      const fim = p.w;
      if (/\.\.\.|…$/.test(fim)) t += 0.8;
      else if (/[.!?]$/.test(fim)) t += 0.6;
      else if (/[:;]$/.test(fim)) t += 0.35;
      else if (/,$/.test(fim)) t += 0.25;
      void i;
      return ini;
    });
  }
  return brutas.map((p, i) => ({
    w: p.w,
    ouro: p.ouro,
    t: inicio + ts[i],
    f: inicio + (i + 1 < ts.length ? Math.min(ts[i + 1], ts[i] + 1.0) : ts[i] + 0.6),
  }));
};

/** Tempo (s) em que começa um trecho da fala (n-ésima ocorrência). "fim" = fim da fala. */
export const quando = (fala: Palavra[], em: string | number, n = 0): number => {
  if (typeof em === "number") return em;
  if (em === "fim") return fala[fala.length - 1].f;
  const alvo = em.split(/\s+/).map(limpa);
  let achou = 0;
  for (let i = 0; i + alvo.length <= fala.length; i++) {
    if (alvo.every((a, k) => limpa(fala[i + k].w) === a)) {
      if (achou === n) return fala[i].t;
      achou++;
    }
  }
  throw new Error(`Trecho não encontrado na fala: "${em}" (#${n})`);
};

/* ------------------------------------------------------------------ */
/* planos                                                              */
/* ------------------------------------------------------------------ */

export type Mov = "aproxima" | "afasta" | "esq" | "dir" | "sobe" | "desce";
export type Corte = "funde" | "flash" | "seco" | "preto";
export type Plano = {
  /** onde o plano começa: trecho da fala, segundos, ou "fim" (fim da fala) */
  em: string | number;
  /** ocorrência do trecho (0 = primeira) */
  n?: number;
  /** atraso (s) somado ao ponto de entrada */
  mais?: number;
  /** imagem do manifesto (public/pregacao/imagens.json) */
  img?: string;
  /** cena em código (nome definido no ato) */
  cena?: string;
  mov?: Mov;
  corte?: Corte;
  /** brilho relativo da imagem (1 = padrão) */
  brilho?: number;
};
export type PlanoR = Plano & { ini: number; fim: number; idx: number };

const MOVS: Mov[] = ["aproxima", "esq", "afasta", "dir", "sobe", "desce"];

/** Resolve os pontos de entrada e divide planos longos (> maxDur) trocando o enquadramento. */
export const resolverPlanos = (planos: Plano[], fala: Palavra[], duracao: number, maxDur = 5.2): PlanoR[] => {
  const ini = planos.map((p) => quando(fala, p.em, p.n ?? 0) + (p.mais ?? 0));
  const out: PlanoR[] = [];
  planos.forEach((p, i) => {
    const a = ini[i];
    const b = i + 1 < planos.length ? ini[i + 1] : duracao;
    const partes = p.img ? Math.max(1, Math.ceil((b - a) / maxDur)) : 1;
    for (let k = 0; k < partes; k++) {
      const mov = k === 0 ? p.mov ?? MOVS[i % MOVS.length] : MOVS[(MOVS.indexOf(p.mov ?? "aproxima") + k * 2 + 1) % MOVS.length];
      out.push({ ...p, mov, corte: k === 0 ? p.corte : "seco", ini: a + ((b - a) * k) / partes, fim: a + ((b - a) * (k + 1)) / partes, idx: out.length });
    }
  });
  return out;
};

/* ------------------------------------------------------------------ */
/* imagem com Ken Burns, paralaxe 2.5D e tratamento de cor              */
/* ------------------------------------------------------------------ */

type Item = { arquivo: string; parallax?: boolean };
const MAN = manifesto as Record<string, Item>;
export const TRATAMENTO = "brightness(0.70) contrast(1.30) saturate(0.78) sepia(0.38)";

const movimento = (mov: Mov, k: number) => {
  // escala e deslocamento (fração da tela) ao longo do plano
  switch (mov) {
    case "aproxima":
      return { s: 1.04 + 0.12 * k, x: 0, y: 0 };
    case "afasta":
      return { s: 1.17 - 0.12 * k, x: 0, y: 0 };
    case "esq":
      return { s: 1.14, x: 0.03 - 0.06 * k, y: 0 };
    case "dir":
      return { s: 1.14, x: -0.03 + 0.06 * k, y: 0 };
    case "sobe":
      return { s: 1.14, x: 0, y: 0.025 - 0.05 * k };
    case "desce":
      return { s: 1.14, x: 0, y: -0.025 + 0.05 * k };
  }
};

export const Foto: React.FC<{ nome: string; t: number; ini: number; fim: number; mov: Mov; brilho?: number; seed?: number }> = ({ nome, t, ini, fim, mov, brilho = 1, seed = 0 }) => {
  const item = MAN[nome];
  if (!item) throw new Error(`Imagem fora do manifesto: ${nome}`);
  const k = lin(t, ini - 0.5, fim + 0.5, 0, 1, Easing.linear);
  const m = movimento(mov, k);
  const fx = Math.sin(t * 0.6 + seed) * 0.0025;
  const fy = Math.cos(t * 0.5 + seed) * 0.002;
  const camada = (src: string, fator: number, ds = 0, png = false) => (
    <Img
      src={staticFile(src)}
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: W,
        height: H,
        objectFit: "cover",
        transform: `translate(${(m.x * fator + fx) * W}px, ${(m.y * fator + fy) * H}px) scale(${m.s + ds})`,
        ...(png ? {} : {}),
      }}
    />
  );
  const base = `pregacao/proc/${nome}`;
  return (
    <AbsoluteFill style={{ filter: `${TRATAMENTO} brightness(${brilho})`, overflow: "hidden" }}>
      {item.parallax ? (
        <>
          {camada(`${base}_bg.jpg`, 0.55)}
          {camada(`${base}_fg.png`, 1.7, 0.035 + 0.05 * k, true)}
        </>
      ) : (
        camada(`${base}.jpg`, 1)
      )}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* filtros SVG (silhuetas com contorno dourado, feixes)                 */
/* ------------------------------------------------------------------ */

const GOO = "0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 28 -13";
const OFFS: Record<Luz, [number, number]> = { cima: [0, 8], esq: [8, 4], dir: [-8, 4] };
const Borda: React.FC<{ id: string; luz: Luz }> = ({ id, luz }) => (
  <filter id={id} x="-30%" y="-30%" width="160%" height="160%">
    <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="b" />
    <feColorMatrix in="b" values={GOO} result="A" />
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
export const Defs: React.FC = () => (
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
    {(["cima", "esq", "dir"] as Luz[]).map((l) => (
      <Borda key={l} id={`borda-${l}`} luz={l} />
    ))}
    <filter id="blur18" x="-50%" y="-20%" width="200%" height="140%">
      <feGaussianBlur stdDeviation="18" />
    </filter>
    <filter id="blur6" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="6" />
    </filter>
    <filter id="fumaca" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="70" />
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
    <radialGradient id="chama">
      <stop offset="0" stopColor="#FFF6DC" stopOpacity="1" />
      <stop offset="0.2" stopColor={OURO_CLARO} stopOpacity="0.8" />
      <stop offset="0.55" stopColor={OURO} stopOpacity="0.25" />
      <stop offset="1" stopColor={OURO} stopOpacity="0" />
    </radialGradient>
  </defs>
);

export const Feixe: React.FC<{ x: number; topo?: number; base: number; l0?: number; l1?: number; i: number; t: number }> = ({ x, topo = -60, base, l0 = 70, l1 = 330, i, t }) => {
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

/* ------------------------------------------------------------------ */
/* atmosfera: fumaça, poeira, vazamento de luz, grão, vinheta            */
/* ------------------------------------------------------------------ */

const NUVENS = (() => {
  const r = rng(7);
  return Array.from({ length: 10 }, () => ({ x: r() * W, y: 100 + r() * 900, rx: 320 + r() * 320, ry: 120 + r() * 120, v: (r() - 0.5) * 50, f: r() * 6 }));
})();
export const Fumaca: React.FC<{ t: number; i?: number; cor?: string }> = ({ t, i = 1, cor = "#8A7B66" }) => (
  <g filter="url(#fumaca)" opacity={0.2 * i}>
    {NUVENS.map((n, k) => {
      const x = ((n.x + n.v * t + W * 3) % (W + 1100)) - 550;
      const y = n.y + Math.sin(t * 0.25 + n.f) * 50;
      return <ellipse key={k} cx={x} cy={y} rx={n.rx} ry={n.ry} fill={cor} opacity={0.5 + 0.5 * Math.sin(t * 0.3 + n.f)} />;
    })}
  </g>
);

const CISCOS = (() => {
  const r = rng(42);
  return Array.from({ length: 70 }, () => ({ x: r() * W, y: r() * H, v: 8 + r() * 22, a: 20 + r() * 60, f: r() * 6.28, s: 1.2 + r() * 3.6, p: 0.4 + r() * 1.6 }));
})();
export const Poeira: React.FC<{ t: number; i?: number }> = ({ t, i = 1 }) => (
  <g style={{ mixBlendMode: "screen" }}>
    {CISCOS.map((c, k) => {
      const y = (((c.y - c.v * t) % H) + H) % H;
      const x = c.x + Math.sin(t * 0.4 * c.p + c.f) * c.a;
      const o = (0.3 + 0.7 * Math.abs(Math.sin(t * c.p + c.f))) * i;
      return <circle key={k} cx={x} cy={y} r={c.s * 2.6} fill="url(#cisco)" opacity={Math.min(1, o)} />;
    })}
  </g>
);

/** Camada por cima de tudo: fumaça, poeira, luz âmbar vazando, grão e vinheta. */
export const Atmosfera: React.FC<{ t: number; fumaca?: number; poeira?: number; vazamento?: number }> = ({ t, fumaca = 1, poeira = 1, vazamento = 1 }) => {
  const gx = Math.floor((t * 37) % 7) * 73;
  const gy = Math.floor((t * 53) % 5) * 91;
  return (
    <>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <Defs />
        <Fumaca t={t} i={fumaca} />
        <Poeira t={t} i={poeira} />
      </svg>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 55% 70% at ${30 + 25 * Math.sin(t * 0.07)}% ${20 + 10 * Math.cos(t * 0.05)}%, rgba(212,162,76,0.55), rgba(212,162,76,0) 70%)`,
          mixBlendMode: "soft-light",
          opacity: 0.55 * vazamento,
        }}
      />
      <AbsoluteFill style={{ background: "rgba(212,162,76,1)", mixBlendMode: "soft-light", opacity: 0.18 }} />
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile("pregacao/grao.png")})`, backgroundPosition: `${gx}px ${gy}px`, mixBlendMode: "overlay", opacity: 0.09 }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 78% 78% at 50% 48%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.88) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 62%, rgba(0,0,0,0.55) 100%)" }} />
    </>
  );
};

/* ------------------------------------------------------------------ */
/* palco: desenha os planos com as transições                           */
/* ------------------------------------------------------------------ */

export type CenaCodigo = (t: number, ini: number, fim: number) => React.ReactNode;

const FUNDE = 0.45;
export const Palco: React.FC<{ planos: PlanoR[]; t: number; cenas?: Record<string, CenaCodigo> }> = ({ planos, t, cenas = {} }) => {
  const vis = planos.filter((p, i) => {
    const prox = planos[i + 1];
    const ext = prox && (prox.corte ?? "funde") === "funde" ? FUNDE : 0;
    const ent = (p.corte ?? "funde") === "funde" ? FUNDE : 0;
    return t >= p.ini - ent && t < p.fim + ext;
  });
  return (
    <>
      {vis.map((p) => {
        const ent = (p.corte ?? "funde") === "funde" ? FUNDE : 0;
        const op = ent > 0 ? lin(t, p.ini - ent, p.ini + ent * 0.3, 0, 1, Easing.linear) : 1;
        let conteudo: React.ReactNode = null;
        if (p.img) conteudo = <Foto nome={p.img} t={t} ini={p.ini} fim={p.fim} mov={p.mov ?? "aproxima"} brilho={p.brilho} seed={p.idx} />;
        else if (p.cena && cenas[p.cena]) conteudo = cenas[p.cena](t, p.ini, p.fim);
        return (
          <AbsoluteFill key={p.idx} style={{ opacity: op }}>
            {conteudo}
          </AbsoluteFill>
        );
      })}
      {/* flash de luz e mergulho no preto nas trocas marcadas */}
      <AbsoluteFill
        style={{
          background: "#FFF1D2",
          mixBlendMode: "screen",
          opacity: Math.max(0, ...planos.filter((p) => p.corte === "flash").map((p) => (t >= p.ini && t < p.ini + 0.18 ? 0.55 * (1 - (t - p.ini) / 0.18) : 0))),
        }}
      />
      <AbsoluteFill style={{ background: "#000", opacity: Math.max(0, ...planos.filter((p) => p.corte === "preto").map((p) => Math.max(0, 1 - Math.abs(t - p.ini) / 0.35))) }} />
    </>
  );
};

/* ------------------------------------------------------------------ */
/* textos: legenda, capítulo, versículo, barra                          */
/* ------------------------------------------------------------------ */

const paginar = (fala: Palavra[]) => {
  const out: Palavra[][] = [];
  let cur: Palavra[] = [];
  fala.forEach((p, i) => {
    cur.push(p);
    const prox = fala[i + 1];
    const fimFrase = /[.!?…:]$/.test(p.w) || p.w.endsWith("...");
    const chars = cur.map((c) => c.w).join(" ").length;
    const pausa = prox ? prox.t - p.f > 0.45 : true;
    if (!prox || fimFrase || (pausa && cur.length >= 3) || cur.length >= 7 || chars >= 36) {
      out.push(cur);
      cur = [];
    }
  });
  return out;
};

/** Legenda palavra a palavra no terço inferior (Montserrat Bold; palavra-chave em dourado). */
export const Legenda: React.FC<{ fala: Palavra[]; t: number }> = ({ fala, t }) => {
  const paginas = React.useMemo(() => paginar(fala), [fala]);
  const i = paginas.findIndex((pg, k) => {
    const prox = paginas[k + 1];
    const fim = !prox ? pg[pg.length - 1].f + 0.9 : Math.min(prox[0].t - 0.05, pg[pg.length - 1].f + 0.9);
    return t >= pg[0].t - 0.08 && t < fim;
  });
  if (i < 0) return null;
  const pg = paginas[i];
  return (
    <div style={{ position: "absolute", left: 160, right: 160, bottom: 118, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 18px" }}>
      {pg.map((p, k) => {
        const d = t - p.t;
        const txt = p.w;
        const vis = d >= -0.06;
        const op = vis ? interpolate(d, [-0.06, 0.08], [0, 1], { extrapolateRight: "clamp" }) : 0;
        const dy = vis ? interpolate(d, [-0.06, 0.14], [14, 0], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }) : 14;
        return (
          <span
            key={k}
            style={{
              fontFamily: "Montserrat, Inter, sans-serif",
              fontWeight: 700,
              fontSize: 58,
              lineHeight: 1.25,
              color: p.ouro ? OURO : BRANCO,
              opacity: op,
              transform: `translateY(${dy}px)`,
              display: "inline-block",
              textShadow: p.ouro ? "0 0 22px rgba(212,162,76,0.6), 0 3px 12px rgba(0,0,0,0.95)" : "0 3px 12px rgba(0,0,0,0.95), 0 0 2px rgba(0,0,0,0.9)",
            }}
          >
            {txt}
          </span>
        );
      })}
    </div>
  );
};

/** Título de capítulo (Anton dourado) no início de cada ato. */
export const Capitulo: React.FC<{ t: number; ini: number; dur: number; numero: number; titulo: string; dy?: number }> = ({ t, ini, dur, numero, titulo, dy = 0 }) => {
  if (t < ini || t > ini + dur) return null;
  const e = lin(t, ini, ini + 0.7, 0, 1);
  const s = lin(t, ini + dur - 0.6, ini + dur, 1, 0);
  const o = e * s;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: o, transform: `translateY(${dy}px)` }}>
      <div style={{ fontFamily: "Montserrat", fontWeight: 700, fontSize: 30, letterSpacing: 14, color: BRANCO, opacity: 0.85, marginBottom: 14 }}>CAPÍTULO {numero}</div>
      <div style={{ width: 380 * e, height: 2, background: OURO, boxShadow: `0 0 14px ${OURO}` }} />
      <div
        style={{
          fontFamily: "Anton",
          fontSize: 118,
          letterSpacing: 8,
          color: OURO,
          lineHeight: 1.15,
          margin: "18px 0",
          textAlign: "center",
          transform: `scale(${0.94 + 0.06 * e})`,
          textShadow: `0 0 ${30 + 10 * Math.sin(t * 3)}px rgba(212,162,76,0.65), 0 6px 24px rgba(0,0,0,0.9)`,
        }}
      >
        {titulo}
      </div>
      <div style={{ width: 380 * e, height: 2, background: OURO, boxShadow: `0 0 14px ${OURO}` }} />
    </AbsoluteFill>
  );
};

/** Versículo em tela cheia: preto com fumaça, serifada dourada, referência em branco. */
export const Versiculo: React.FC<{ t: number; ini: number; fim: number; texto: string; referencia: string }> = ({ t, ini, fim, texto, referencia }) => {
  if (t < ini - 0.5 || t > fim + 0.5) return null;
  const o = lin(t, ini - 0.5, ini, 0, 1) * lin(t, fim, fim + 0.5, 1, 0);
  const palavras = texto.split(" ");
  const passo = Math.min(0.12, (fim - ini - 1.5) / palavras.length);
  return (
    <AbsoluteFill style={{ background: PRETO, opacity: o, alignItems: "center", justifyContent: "center" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <Defs />
        <Fumaca t={t} i={1.4} />
        <Feixe x={960} topo={-200} base={1150} i={0.35} t={t} l0={200} l1={700} />
        <Poeira t={t} i={0.8} />
      </svg>
      <div style={{ position: "relative", maxWidth: 1400, textAlign: "center", fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 600, fontSize: 70, lineHeight: 1.32, color: OURO_CLARO }}>
        {palavras.map((w, k) => (
          <span key={k} style={{ opacity: lin(t, ini + k * passo, ini + k * passo + 0.5, 0, 1), textShadow: "0 0 26px rgba(212,162,76,0.55), 0 4px 18px rgba(0,0,0,0.9)" }}>
            {w}{" "}
          </span>
        ))}
        <div style={{ marginTop: 36, fontFamily: "Montserrat", fontWeight: 700, fontSize: 34, letterSpacing: 6, color: BRANCO, opacity: lin(t, ini + palavras.length * passo + 0.2, ini + palavras.length * passo + 0.8, 0, 0.9) }}>
          {referencia}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Barra fina dourada no topo, contínua no filme inteiro (inicio = onde este ato começa no filme). */
export const Barra: React.FC<{ t: number; inicio: number }> = ({ t, inicio }) => (
  <div style={{ position: "absolute", top: 0, left: 0, height: 6, width: `${((inicio + t) / FILME_TOTAL) * 100}%`, background: `linear-gradient(90deg, ${OURO}, ${OURO_CLARO})`, boxShadow: `0 0 12px ${OURO}` }} />
);

/* ------------------------------------------------------------------ */
/* cenas em código reutilizáveis                                        */
/* ------------------------------------------------------------------ */

/** Uma vela acende na tela preta (foto da vela revelada pela própria chama, com tremulação). */
export const VelaAcende: React.FC<{ t: number; ini: number; img: string; cx: number; cy: number }> = ({ t, ini, img, cx, cy }) => {
  const d = t - ini;
  const fosforo = d > 0.35 && d < 0.6 ? 1 - (d - 0.35) / 0.25 : 0;
  const treme = 1 + 0.06 * Math.sin(t * 23) + 0.04 * Math.sin(t * 37 + 1);
  const r = lin(d, 0.45, 2.6, 0, 1500, Easing.out(Easing.cubic)) * treme;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill
        style={{
          WebkitMaskImage: `radial-gradient(circle at ${cx}px ${cy}px, black ${r * 0.25}px, rgba(0,0,0,0.6) ${r * 0.55}px, transparent ${r}px)`,
          maskImage: `radial-gradient(circle at ${cx}px ${cy}px, black ${r * 0.25}px, rgba(0,0,0,0.6) ${r * 0.55}px, transparent ${r}px)`,
        }}
      >
        <Foto nome={img} t={t} ini={ini} fim={ini + 6} mov="aproxima" />
      </AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }}>
        <Defs />
        <circle cx={cx} cy={cy} r={(60 + 40 * fosforo) * treme * lin(d, 0.35, 0.8, 0, 1)} fill="url(#chama)" opacity={0.8} />
        <circle cx={cx} cy={cy} r={420 * treme * lin(d, 0.5, 2.4, 0, 1)} fill="url(#chama)" opacity={0.22} />
        {fosforo > 0 &&
          Array.from({ length: 14 }, (_, k) => {
            const a = (k / 14) * Math.PI * 2;
            const dist = (d - 0.35) * 260;
            return <circle key={k} cx={cx + Math.cos(a) * dist} cy={cy - 10 + Math.sin(a) * dist * 0.6} r={3} fill="#FFE6A8" opacity={fosforo} />;
          })}
      </svg>
    </AbsoluteFill>
  );
};

/** Título grande surgindo em dourado dentro de um feixe de luz. */
export const TituloFeixe: React.FC<{ t: number; ini: number; fim: number; linhas: string[]; sub?: string }> = ({ t, ini, fim, linhas, sub }) => {
  const d = t - ini;
  const luz = lin(d, 0, 1.2, 0, 1.25);
  const sai = lin(t, fim - 0.5, fim, 1, 0);
  return (
    <AbsoluteFill style={{ background: PRETO, opacity: sai }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <Defs />
        <Fumaca t={t} i={1.3} />
        <Feixe x={960} topo={-300} base={1000} i={luz} t={t} l0={90} l1={560} />
        <Poeira t={t} i={1} />
      </svg>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 40 }}>
        {linhas.map((l, k) => {
          const e = lin(d, 0.5 + k * 0.45, 1.4 + k * 0.45, 0, 1, Easing.out(Easing.cubic));
          return (
            <div
              key={k}
              style={{
                fontFamily: "Anton",
                fontSize: k === linhas.length - 1 ? 150 : 128,
                lineHeight: 1.08,
                letterSpacing: 6,
                color: OURO,
                opacity: e,
                filter: `blur(${(1 - e) * 10}px)`,
                transform: `scale(${1.08 - 0.08 * e}) translateY(${(1 - e) * 18}px)`,
                textShadow: `0 0 ${40 + 14 * Math.sin(t * 2.6)}px rgba(212,162,76,0.8), 0 8px 30px rgba(0,0,0,0.9)`,
              }}
            >
              {l}
            </div>
          );
        })}
        {sub && <div style={{ marginTop: 26, fontFamily: "Montserrat", fontWeight: 700, fontSize: 30, letterSpacing: 12, color: BRANCO, opacity: lin(d, 2.0, 2.8, 0, 0.85) }}>{sub}</div>}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Pessoa ajoelhada em silhueta dourada dentro de um feixe (cena de oração/acolhimento). */
export const AjoelhadoFeixe: React.FC<{ t: number; ini: number; fim: number }> = ({ t, ini, fim }) => {
  const k = lin(t, ini, fim, 0, 1, Easing.linear);
  const luz = lin(t, ini, ini + 1.5, 0.4, 1.1);
  return (
    <AbsoluteFill style={{ background: PRETO }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <Defs />
        <g transform={`translate(960,760) scale(${1.0 + 0.08 * k}) translate(-960,-760)`}>
          <Fumaca t={t} i={1.1} />
          <rect x={-200} y={820} width={W + 400} height={400} fill="#050505" />
          <rect x={-200} y={819} width={W + 400} height={3} fill={OURO} opacity={0.25 * luz} filter="url(#blur6)" />
          <Feixe x={960} topo={-200} base={820} i={luz} t={t} l0={60} l1={300} />
          <Figura pose={viva(POSES.orando, t, 0.8)} x={930} chao={820} t={t} s={1.0} rim={Math.min(1, 0.4 + luz * 0.6)} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* montagem padrão de um ato (Atos 2 a 6)                               */
/* ------------------------------------------------------------------ */

export type VersiculoCfg = { ini: number; fim: number; texto: string; referencia: string };

/**
 * Junta as camadas de um ato sempre na mesma ordem: imagens/cenas → atmosfera → versículos →
 * legenda (some durante versículos e telas de título) → título de capítulo → barra → trilha.
 */
export const AtoPadrao: React.FC<{
  t: number;
  fala: Palavra[];
  planos: PlanoR[];
  cenas: Record<string, CenaCodigo>;
  numero: number;
  titulo: string;
  inicioNoFilme: number;
  duracao: number;
  capitulo?: [number, number];
  versiculos?: VersiculoCfg[];
  semLegenda?: [number, number][];
  trilha: React.ReactNode;
}> = ({ t, fala, planos, cenas, numero, titulo, inicioNoFilme, duracao, capitulo = [0.5, 3.2], versiculos = [], semLegenda = [], trilha }) => {
  // as palavras do versículo não entram na legenda (ele já está escrito na tela)
  const falaLeg = fala.filter((p) => !versiculos.some((v) => p.t >= v.ini - 0.1 && p.t < v.fim + 0.2));
  const legendaOff = [...semLegenda, ...versiculos.map((v) => [v.ini - 0.4, v.fim + 0.4] as [number, number])].some(([a, b]) => t >= a && t < b);
  const entrada = lin(t, 0, 0.6, 1, 0);
  const saida = lin(t, duracao - 0.5, duracao, 0, 1);
  return (
    <AbsoluteFill style={{ background: PRETO }}>
      <Palco planos={planos} t={t} cenas={cenas} />
      <Atmosfera t={t} />
      {versiculos.map((v, k) => (
        <Versiculo key={k} t={t} ini={v.ini} fim={v.fim} texto={v.texto} referencia={v.referencia} />
      ))}
      {!legendaOff && <Legenda fala={falaLeg} t={t} />}
      <Capitulo t={t} ini={capitulo[0]} dur={capitulo[1]} numero={numero} titulo={titulo} />
      <AbsoluteFill style={{ background: "#000", opacity: Math.max(entrada, saida) }} />
      <Barra t={t} inicio={inicioNoFilme} />
      {trilha}
    </AbsoluteFill>
  );
};
