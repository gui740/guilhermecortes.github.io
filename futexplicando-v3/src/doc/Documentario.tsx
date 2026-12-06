import React from "react";
import { AbsoluteFill, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { linearTiming, TransitionPresentation, TransitionPresentationComponentProps, TransitionSeries } from "@remotion/transitions";
import { noise2D } from "@remotion/noise";
import { FONTE } from "../estilo/tokens";
import { easeInOut, iniciosPlanos, Palavra, quando, TemposCena } from "../motor/tempo";

/**
 * Formato "documentário de ascensão e queda" (16:9): fotos reais com câmera lenta, pessoa recortada sobre o fundo
 * desfocado, cartelas de capítulo, números gigantes, placar de TV e legenda em caixa alta com palavra-chave em vermelho.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
export type DocCamada = Record<string, any> & { tipo: string };
export type DocPlano = { de?: string; camadas: DocCamada[] };
export type DocCena = { id: string; texto: string; planos: DocPlano[]; chaves?: string[] };
export type DocHistoria = { id: string; titulo: string; chaves: string[]; cenas: DocCena[]; cor?: string };

export const FPS = 30;
export const TRANS = 8;
const W = 1920;
const H = 1080;
// cor de destaque: vermelho por padrão; a história pode trocar (ex.: verde do Palmeiras)
let VERMELHO = "#E3262E";
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mola = (u: number, f = 2.2, z = 0.5) => (u <= 0 ? 0 : 1 - Math.exp(-z * 2 * Math.PI * f * u) * Math.cos(2 * Math.PI * f * Math.sqrt(1 - z * z) * u));
const batida = (u: number) => (u < 0 ? 0 : u < 0.14 ? 2.2 - 1.2 * Math.pow(u / 0.14, 2) : 1 + 0.05 * Math.exp(-(u - 0.14) * 12) * Math.cos((u - 0.14) * 40));
const T = (tam: number, cor = "#fff", extra: React.CSSProperties = {}): React.CSSProperties => ({
  fontFamily: FONTE.titulo,
  fontSize: tam,
  color: cor,
  lineHeight: 1.02,
  textTransform: "uppercase",
  textShadow: "0 6px 24px rgba(0,0,0,0.85), 0 2px 0 rgba(0,0,0,0.9)",
  letterSpacing: 1,
  ...extra,
});

/* ----------------------------------------------------------- camadas */

/** Foto com Ken Burns; com `recorte`, a pessoa recortada fica nítida sobre a própria foto desfocada e escura. */
const Foto: React.FC<{ c: DocCamada; t: number; dur: number }> = ({ c, t, dur }) => {
  const p = easeInOut(t / Math.max(1, dur));
  const [z0, z1] = c.kb ?? [1.06, 1.16];
  const z = z0 + (z1 - z0) * p;
  const [dx, dy] = c.pan ?? [0, 0];
  const mx = dx * (p - 0.5) * 2 + noise2D("fx", t * 0.3, 0) * 4;
  const my = dy * (p - 0.5) * 2 + noise2D("fy", t * 0.3, 0) * 4;
  const bg = (
    <Img
      src={staticFile(c.src)}
      style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", objectPosition: c.foco ?? "50% 40%", transform: `translate(${mx}px, ${my}px) scale(${c.recorte ? z * 1.08 : z})`, filter: c.recorte ? "blur(16px) brightness(0.42) saturate(0.8)" : `brightness(${c.brilho ?? 0.82}) saturate(0.92) contrast(1.08)` }}
    />
  );
  if (!c.recorte) return <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>{bg}</AbsoluteFill>;
  const zr = 1 + (z - 1) * 0.6;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      {bg}
      <div style={{ position: "absolute", left: c.rx ?? "50%", bottom: 0, height: `${c.ralt ?? 92}%`, transform: `translateX(-50%) translate(${mx * 0.5}px, 0) scale(${zr})`, transformOrigin: "50% 100%" }}>
        <Img src={staticFile(c.recorte)} style={{ height: "100%", filter: "drop-shadow(0 0 2px rgba(255,255,255,0.35)) drop-shadow(-18px 0 40px rgba(227,38,46,0.25)) drop-shadow(0 20px 40px rgba(0,0,0,0.8)) contrast(1.06)" }} />
      </div>
    </AbsoluteFill>
  );
};

const Capitulo: React.FC<{ c: DocCamada; t: number }> = ({ c, t }) => {
  const a = clamp(t / 0.25);
  const linha = clamp((t - 0.15) / 0.5);
  return (
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.62 * a})`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
      <div style={{ ...T(46, VERMELHO), letterSpacing: 10, opacity: a, transform: `translateY(${(1 - a) * 20}px)` }}>{c.numero}</div>
      <div style={{ ...T(170), transform: `scale(${0.9 + 0.1 * mola(t, 2, 0.6)})`, opacity: a }}>{c.titulo}</div>
      <div style={{ width: 700 * linha, height: 10, background: VERMELHO, boxShadow: `0 0 20px ${VERMELHO}` }} />
    </AbsoluteFill>
  );
};

const Numero: React.FC<{ c: DocCamada; u: number }> = ({ c, u }) => {
  if (u < 0) return null;
  const k = batida(u);
  let valor: string = c.valor;
  if (typeof c.conta === "number") {
    const n = Math.round(interpolate(u, [0, 1.2], [0, c.conta], { extrapolateRight: "clamp", easing: (v) => 1 - Math.pow(1 - v, 3) }));
    valor = `${c.prefixo ?? ""}${n}${c.sufixo ?? ""}`;
  }
  return (
    <div style={{ position: "absolute", top: 0, bottom: 0, left: c.lado === "dir" ? W * 0.5 : c.lado === "esq" ? 40 : 0, width: c.lado ? W * 0.5 - 40 : W, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", paddingBottom: 180, textAlign: "center" }}>
      {c.antes && <div style={{ ...T(52, "#ddd"), letterSpacing: 6, opacity: clamp(u / 0.3) }}>{c.antes}</div>}
      <div style={{ ...T(c.tam ?? 230, c.cor ?? "#fff"), transform: `scale(${k})` }}>{valor}</div>
      {c.rotulo && <div style={{ ...T(64, VERMELHO), letterSpacing: 4, opacity: clamp((u - 0.2) / 0.3) }}>{c.rotulo}</div>}
    </div>
  );
};

const Carimbo: React.FC<{ c: DocCamada; u: number }> = ({ c, u }) => {
  if (u < 0) return null;
  return (
    <div style={{ position: "absolute", left: c.x ?? W / 2, top: c.y ?? 300, transform: `translate(-50%,-50%) rotate(${c.rot ?? -6}deg) scale(${batida(u)})` }}>
      <div style={{ border: `10px solid ${c.cor ?? VERMELHO}`, padding: "6px 34px", ...T(c.tam ?? 96, c.cor ?? VERMELHO, { textShadow: "none" }), background: "rgba(0,0,0,0.55)", whiteSpace: "nowrap" }}>{c.texto}</div>
    </div>
  );
};

/** Placar estilo TV no canto (como na transmissão). */
const Placar: React.FC<{ c: DocCamada; u: number }> = ({ c, u }) => {
  if (u < 0) return null;
  const p = mola(u, 2, 0.7);
  const cel = (esc: string, sig: string) => (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 16px" }}>
      <Img src={staticFile(`escudos/${esc}`)} style={{ height: 44, width: 44, objectFit: "contain" }} />
      <div style={{ fontFamily: FONTE.titulo, fontSize: 40, color: "#fff" }}>{sig}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 60, top: 54, transform: `translateX(${(1 - p) * -700}px)`, display: "flex", alignItems: "stretch", height: 70, boxShadow: "0 10px 30px rgba(0,0,0,0.6)" }}>
      <div style={{ background: "#0E0E14", color: "#fff", fontFamily: FONTE.titulo, fontSize: 30, padding: "0 18px", display: "flex", alignItems: "center", letterSpacing: 1 }}>{c.rotulo}</div>
      <div style={{ background: "#1B1B24", display: "flex", alignItems: "center" }}>
        {cel(c.escA, c.a)}
        <div style={{ background: "#fff", color: "#111", fontFamily: FONTE.titulo, fontSize: 44, padding: "0 16px", height: "100%", display: "flex", alignItems: "center" }}>{`${c.ga} - ${c.gb}`}</div>
        {cel(c.escB, c.b)}
      </div>
      <div style={{ background: VERMELHO, color: "#fff", fontFamily: FONTE.titulo, fontSize: 30, padding: "0 16px", display: "flex", alignItems: "center" }}>{c.tempo}</div>
    </div>
  );
};

const Anos: React.FC<{ c: DocCamada; u: number }> = ({ c, u }) => {
  if (u < 0) return null;
  const anos: string[] = c.anos;
  return (
    <div style={{ position: "absolute", left: 160, right: 160, top: c.y ?? 380, display: "flex", justifyContent: "space-around", alignItems: "center" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 70, height: 6, background: "rgba(255,255,255,0.35)" }} />
      {anos.map((a, i) => {
        const v = u - i * (c.ritmo ?? 0.55);
        const on = v > 0;
        return (
          <div key={a} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, transform: `scale(${on ? 1 + 0.12 * Math.exp(-v * 6) : 0.85})`, opacity: on ? 1 : 0.35 }}>
            <div style={{ width: 140, height: 140, borderRadius: "50%", background: on ? VERMELHO : "#333", border: "6px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: on ? `0 0 30px ${VERMELHO}` : "none" }}>
              <svg width={70} height={80} viewBox="-50 -60 100 120">
                <path d="M-34 -50 L34 -50 Q34 0 0 14 Q-34 0 -34 -50 Z M-6 14 L6 14 L10 40 L-10 40 Z M-24 40 L24 40 L24 54 L-24 54 Z" fill="#FFD76A" />
              </svg>
            </div>
            <div style={T(72)}>{a}</div>
          </div>
        );
      })}
    </div>
  );
};

const Lista: React.FC<{ c: DocCamada; t: number; pal: Palavra[]; tIni: number }> = ({ c, t, pal, tIni }) => (
  <div style={{ position: "absolute", left: 240, top: c.y ?? 220, display: "flex", flexDirection: "column", gap: 26 }}>
    {(c.itens as { texto: string; em: string }[]).map((it, i) => {
      const u = t - (quando(pal, it.em, tIni, tIni) - tIni);
      if (u < 0) return null;
      return (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 26, transform: `translateX(${(1 - mola(u, 2.4, 0.6)) * -500}px)` }}>
          <div style={{ width: 60, height: 60, background: VERMELHO, display: "flex", alignItems: "center", justifyContent: "center", ...T(50, "#fff") }}>✕</div>
          <div style={T(88)}>{it.texto}</div>
        </div>
      );
    })}
  </div>
);

const Faixa: React.FC<{ c: DocCamada; u: number }> = ({ c, u }) => {
  if (u < 0) return null;
  const p = mola(u, 1.6, 0.6);
  return (
    <div style={{ position: "absolute", left: W / 2, top: c.y ?? 330, transform: `translate(-50%,-50%) rotate(-2deg) scaleX(${p})` }}>
      <div style={{ background: "#F3F0E6", padding: "26px 60px", boxShadow: "0 20px 50px rgba(0,0,0,0.7)", borderTop: `14px solid ${VERMELHO}`, borderBottom: "14px solid #111", maxWidth: 1500 }}>
        <div style={{ ...T(84, "#111", { textShadow: "none", textAlign: "center" }) }}>{c.texto}</div>
      </div>
      {c.fonte && <div style={{ ...T(28, "#ccc"), textAlign: "center", marginTop: 12 }}>{c.fonte}</div>}
    </div>
  );
};

const Fim: React.FC<{ u: number }> = ({ u }) => {
  if (u < 0) return null;
  return (
    <AbsoluteFill style={{ background: "rgba(0,0,0,0.6)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 30 }}>
      <div style={{ ...T(150), transform: `scale(${batida(u)})` }}>
        COMENTA <span style={{ color: VERMELHO }}>AÍ</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 20, background: "#fff", borderRadius: 999, padding: "14px 46px 14px 16px", transform: `scale(${mola(u - 0.3)})` }}>
        <svg width={80} height={80} viewBox="0 0 100 100">
          <circle cx={50} cy={50} r={44} fill="#fff" stroke="#111" strokeWidth={6} />
          <path d="M50 30 L66 42 L60 62 L40 62 L34 42 Z" fill="#111" />
        </svg>
        <div style={{ fontFamily: FONTE.redondo, fontWeight: 800, fontSize: 64, color: "#138A44" }}>@futexplicando</div>
      </div>
    </AbsoluteFill>
  );
};

const Credito: React.FC<{ texto: string }> = ({ texto }) => <div style={{ position: "absolute", right: 30, top: 24, fontFamily: FONTE.texto, fontSize: 20, color: "rgba(255,255,255,0.7)", textShadow: "0 1px 3px #000" }}>{texto}</div>;

/* ----------------------------------------------------------- plano e cena */
export const DocPlanoView: React.FC<{ p: DocPlano; pal: Palavra[]; tIni: number; tFim: number; t: number }> = ({ p, pal, tIni, tFim, t }) => {
  const dur = tFim - tIni;
  const u0 = (c: DocCamada) => t - (quando(pal, c.em, tIni, tIni) - tIni);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {p.camadas.map((c, i) => {
        switch (c.tipo) {
          case "foto":
            return (
              <React.Fragment key={i}>
                <Foto c={c} t={t} dur={dur} />
                {c.credito && <Credito texto={c.credito} />}
              </React.Fragment>
            );
          case "capitulo":
            return <Capitulo key={i} c={c} t={t} />;
          case "numero":
            return <Numero key={i} c={c} u={u0(c)} />;
          case "carimbo":
            return <Carimbo key={i} c={c} u={u0(c)} />;
          case "placar":
            return <Placar key={i} c={c} u={u0(c)} />;
          case "anos":
            return <Anos key={i} c={c} u={u0(c)} />;
          case "lista":
            return <Lista key={i} c={c} t={t} pal={pal} tIni={tIni} />;
          case "faixa":
            return <Faixa key={i} c={c} u={u0(c)} />;
          case "fim":
            return <Fim key={i} u={u0(c)} />;
          default:
            return null;
        }
      })}
    </AbsoluteFill>
  );
};

const DocCenaView: React.FC<{ cena: DocCena; tempos: TemposCena }> = ({ cena, tempos }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const ini = iniciosPlanos(tempos.palavras, cena.planos);
  const i = Math.max(0, ini.findIndex((s, k) => t >= s && (k === ini.length - 1 || t < ini[k + 1])));
  const fim = i < ini.length - 1 ? ini[i + 1] : tempos.dur;
  const fade = i > 0 ? clamp((t - ini[i]) / (5 / FPS)) : 1;
  return (
    <AbsoluteFill>
      {i > 0 && fade < 1 && <DocPlanoView p={cena.planos[i - 1]} pal={tempos.palavras} tIni={ini[i - 1]} tFim={ini[i]} t={t - ini[i - 1]} />}
      <AbsoluteFill style={{ opacity: fade }}>
        <DocPlanoView p={cena.planos[i]} pal={tempos.palavras} tIni={ini[i]} tFim={fim} t={t - ini[i]} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ----------------------------------------------------------- legenda (caixa alta, palavra-chave em vermelho) */
const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

export const inicioCenas = (tempos: TemposCena[]) => {
  const out: number[] = [];
  let acc = 0;
  tempos.forEach((c) => {
    out.push(acc);
    acc += Math.round(c.dur * FPS) - TRANS;
  });
  return out;
};
export const duracaoTotal = (tempos: TemposCena[]) => tempos.reduce((a, c) => a + Math.round(c.dur * FPS), 0) - TRANS * (tempos.length - 1);

const LegendaDoc: React.FC<{ tempos: TemposCena[]; chaves: string[] }> = ({ tempos, chaves }) => {
  const frame = useCurrentFrame();
  const s = frame / FPS;
  const ini = inicioCenas(tempos);
  const grupos = React.useMemo(() => {
    const out: { ini: number; fim: number; palavras: string[] }[] = [];
    tempos.forEach((c, k) => {
      let cur: Palavra[] = [];
      const off = ini[k] / FPS;
      c.palavras.forEach((p, j) => {
        cur.push(p);
        const fimFrase = /[.,!?:;…]$/.test(p.w);
        if (cur.length >= 4 || fimFrase || j === c.palavras.length - 1) {
          out.push({ ini: off + cur[0].t, fim: off + cur[cur.length - 1].f, palavras: cur.map((q) => q.w) });
          cur = [];
        }
      });
    });
    return out;
  }, [tempos, ini]);
  const g = grupos.find((q, i) => s >= q.ini - 0.05 && (i === grupos.length - 1 ? s < q.fim + 0.4 : s < grupos[i + 1].ini - 0.05));
  if (!g) return null;
  const k = 0.9 + 0.1 * mola(s - g.ini, 3, 0.6);
  const set = new Set(chaves.map(norm));
  return (
    <div style={{ position: "absolute", left: 120, right: 120, top: 830, display: "flex", justifyContent: "center", flexWrap: "wrap", columnGap: 22, transform: `scale(${k})` }}>
      {g.palavras.map((w, i) => {
        const limpo = w.replace(/[.,!?:;…]+$/, "");
        const chave = set.has(norm(limpo)) || /\d/.test(limpo);
        return (
          <span key={i} style={T(84, chave ? VERMELHO : "#fff", { textShadow: "0 4px 0 rgba(0,0,0,0.9), 0 8px 30px rgba(0,0,0,0.9)" })}>
            {limpo}
          </span>
        );
      })}
    </div>
  );
};

/* ----------------------------------------------------------- vídeo */
type Vazio = Record<string, never>;
const FadePreto: React.FC<TransitionPresentationComponentProps<Vazio>> = ({ children, presentationDirection, presentationProgress: p }) => {
  const sai = presentationDirection === "exiting";
  return <AbsoluteFill style={{ opacity: sai ? 1 - p : p, transform: `scale(${sai ? 1 + p * 0.05 : 1.05 - p * 0.05})` }}>{children}</AbsoluteFill>;
};
const fadePreto = (): TransitionPresentation<Vazio> => ({ component: FadePreto, props: {} });

const Acabamento: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.82) 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 75% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
      <AbsoluteFill style={{ backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='${f % 6}'/></filter><rect width='300' height='300' filter='url(%23n)' opacity='0.6'/></svg>")`, opacity: 0.06, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

export const Documentario: React.FC<{ historia: DocHistoria; tempos: TemposCena[]; trilha?: string; somenteVoz?: boolean }> = ({ historia, tempos, trilha, somenteVoz }) => {
  VERMELHO = historia.cor ?? "#E3262E";
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <TransitionSeries>
        {historia.cenas.map((c, k) => (
          <React.Fragment key={c.id}>
            {k > 0 && <TransitionSeries.Transition presentation={fadePreto()} timing={linearTiming({ durationInFrames: TRANS })} />}
            <TransitionSeries.Sequence durationInFrames={Math.round(tempos[k].dur * fps)} name={`${k + 1} ${c.id}`}>
              <DocCenaView cena={c} tempos={tempos[k]} />
              {somenteVoz && (
                <Sequence from={Math.round(0.15 * fps)}>
                  <Audio src={staticFile(tempos[k].audio)} />
                </Sequence>
              )}
            </TransitionSeries.Sequence>
          </React.Fragment>
        ))}
      </TransitionSeries>
      <Acabamento />
      <LegendaDoc tempos={tempos} chaves={historia.chaves} />
      {trilha && <Audio src={staticFile(trilha)} />}
    </AbsoluteFill>
  );
};

/** Folha de contato: um quadro por plano de cada cena (no fim do plano). */
export const ContatoDoc: React.FC<{ historia: DocHistoria; tempos: TemposCena[]; desde?: number; ate?: number }> = ({ historia, tempos, desde = 0, ate = 999 }) => {
  VERMELHO = historia.cor ?? "#E3262E";
  const cels: React.ReactNode[] = [];
  historia.cenas.forEach((c, k) => {
    if (k < desde || k >= ate) return;
    const ini = iniciosPlanos(tempos[k].palavras, c.planos);
    c.planos.forEach((p, i) => {
      const fim = i < ini.length - 1 ? ini[i + 1] : tempos[k].dur;
      cels.push(
        <div key={`${k}-${i}`} style={{ width: 384, height: 216, overflow: "hidden", position: "relative" }}>
          <div style={{ width: W, height: H, transform: "scale(0.2)", transformOrigin: "0 0", position: "absolute" }}>
            <DocPlanoView p={p} pal={tempos[k].palavras} tIni={ini[i]} tFim={fim} t={Math.max(0.1, fim - ini[i] - 0.1)} />
          </div>
          <div style={{ position: "absolute", left: 6, top: 4, fontFamily: FONTE.titulo, fontSize: 20, color: "#FFD400", textShadow: "0 1px 2px #000" }}>{`${k + 1}${"ABCDEF"[i]} ${c.id}`}</div>
        </div>,
      );
    });
  });
  return <AbsoluteFill style={{ background: "#111", display: "flex", flexWrap: "wrap", alignContent: "flex-start", gap: 4, padding: 4 }}>{cels}</AbsoluteFill>;
};
