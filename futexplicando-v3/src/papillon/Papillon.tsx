import React from "react";
import { AbsoluteFill, Freeze, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { FONTE } from "../estilo/tokens";
import palavras from "./palavras.json";

/**
 * Pizzaria Papillon — Reels food porn (9:16). Narração de "amiga contando pra amiga", cortes na palavra,
 * câmera lenta nos cheese pulls (fonte 60 fps → 0,5x), legenda karaokê no azul das borboletas e cartela final com a logo.
 */
export const FPS = 30;
const LEAD = 0.25; // atraso da narração
const AZUL = "#8FD3FF";
const OURO = "#C99A5B";
type Pal = { w: string; s: number; e: number };
const P = palavras as Pal[];
const t = (i: number) => P[i].s + LEAD; // início da palavra i (no vídeo)
const idx = (w: string, desde = 0) => {
  const n = (x: string) => x.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
  const k = P.findIndex((p, i) => i >= desde && n(p.w) === n(w));
  if (k < 0) throw new Error("palavra não encontrada: " + w);
  return k;
};
const em = (w: string, desde = 0) => t(idx(w, desde));

// Planos: [início (s, no vídeo), arquivo, entrada na fonte (s), velocidade, zoom]
type Plano = { de: number; src: string; ini: number; vel: number; z?: [number, number]; foco?: string };
const FIM_FALA = P[P.length - 1].e + LEAD;
export const DURACAO = Math.round((FIM_FALA + 3.2) * FPS);
const PLANOS: Plano[] = [
  { de: 0, src: "IMG_8781", ini: 4.6, vel: 0.5, z: [1.12, 1.02] }, // gancho: fios de queijo
  { de: em("Você"), src: "IMG_8897", ini: 0.2, vel: 1, z: [1.0, 1.08] },
  { de: em("Olha"), src: "IMG_8895", ini: 3.0, vel: 0.8, z: [1.04, 1.12] },
  { de: em("Ele"), src: "IMG_8895", ini: 8.4, vel: 0.5, z: [1.08, 1.0] }, // estica, estica
  { de: em("E", idx("nunca")), src: "IMG_8785", ini: 0.3, vel: 1, z: [1.0, 1.06] },
  { de: em("Recheada"), src: "IMG_8785", ini: 3.6, vel: 0.5, z: [1.06, 1.14] }, // borda escorrendo
  { de: em("Tem"), src: "IMG_8787", ini: 4.3, vel: 0.7, z: [1.02, 1.1] }, // cheddar
  { de: em("até"), src: "IMG_8548", ini: 1.6, vel: 1.4, z: [1.0, 1.06] }, // chocolate
  { de: em("menina"), src: "IMG_8548", ini: 19.3, vel: 1, z: [1.08, 1.0] },
  { de: em("Eu"), src: "IMG_8897", ini: 3.6, vel: 1, z: [1.0, 1.06] },
  { de: em("juro"), src: "IMG_8897", ini: 7.4, vel: 0.5, z: [1.06, 1.14] }, // dobra com fios
  { de: em("Chega"), src: "IMG_8781", ini: 0.0, vel: 1, z: [1.0, 1.06] },
  { de: em("delivery"), src: "IMG_8787", ini: 0.0, vel: 1, z: [1.06, 1.0] },
  { de: em("todo"), src: "IMG_8895", ini: 0.0, vel: 1, z: [1.0, 1.08] },
  { de: em("Pizzaria"), src: "IMG_8785", ini: 5.0, vel: 0.5, z: [1.1, 1.18] }, // fundo da cartela
];

const Clip: React.FC<{ p: Plano; dur: number }> = ({ p, dur }) => {
  const f = useCurrentFrame();
  const u = Math.min(1, f / Math.max(1, dur));
  const [z0, z1] = p.z ?? [1.02, 1.08];
  const z = z0 + (z1 - z0) * (0.5 - 0.5 * Math.cos(Math.PI * u));
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <OffthreadVideo
        src={staticFile(`papillon/${p.src}.mp4`)}
        startFrom={Math.round(p.ini * FPS)}
        playbackRate={p.vel}
        muted
        style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: p.foco ?? "50% 50%", transform: `scale(${z})`, filter: "saturate(1.14) contrast(1.07) brightness(1.03)" }}
      />
    </AbsoluteFill>
  );
};

/** Legenda karaokê: até 3 palavras por vez, palavra ativa em azul com mola. */
const Legenda: React.FC = () => {
  const f = useCurrentFrame();
  const now = f / FPS;
  const grupos: number[][] = [];
  let g: number[] = [];
  P.forEach((p, i) => {
    g.push(i);
    const fimFrase = /[.,!?]$/.test(p.w);
    if (g.length === 3 || fimFrase || i === P.length - 1) {
      grupos.push(g);
      g = [];
    }
  });
  const atual = grupos.find((gr) => now >= t(gr[0]) - 0.05 && now < (grupos[grupos.indexOf(gr) + 1] ? t(grupos[grupos.indexOf(gr) + 1][0]) - 0.05 : P[gr[gr.length - 1]].e + LEAD + 0.4));
  if (!atual || now >= em("Pizzaria") - 0.1) return null;
  const g0 = t(atual[0]);
  const entra = spring({ frame: Math.round((now - g0) * FPS), fps: FPS, config: { damping: 14, stiffness: 220 } });
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1180, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "0 22px", transform: `scale(${0.85 + 0.15 * entra})` }}>
      {atual.map((i) => {
        const ativa = now >= t(i) && now < P[i].e + LEAD + 0.05;
        const k = ativa ? spring({ frame: Math.round((now - t(i)) * FPS), fps: FPS, config: { damping: 10, stiffness: 300 } }) : 0;
        return (
          <span key={i} style={{ fontFamily: FONTE.texto, fontWeight: 900, fontSize: 92, lineHeight: 1.1, color: ativa ? AZUL : "#fff", textTransform: "uppercase", WebkitTextStroke: "3px #000", paintOrder: "stroke fill", textShadow: "0 6px 18px rgba(0,0,0,0.75)", transform: `scale(${1 + 0.12 * k})`, display: "inline-block" }}>
            {P[i].w.replace(/[.,!?]+$/, "")}
          </span>
        );
      })}
    </div>
  );
};

/** Cartão de informação (delivery / horário) que entra de lado. */
const Cartao: React.FC<{ icone: string; linha1: string; linha2: string; y: number }> = ({ icone, linha1, linha2, y }) => {
  const f = useCurrentFrame();
  const s = spring({ frame: f, fps: FPS, config: { damping: 15, stiffness: 160 } });
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: y, transform: `translateX(${(1 - s) * -1100}px)`, display: "flex", alignItems: "center", gap: 28, padding: "26px 36px", borderRadius: 30, background: "rgba(10,10,14,0.82)", border: `3px solid ${OURO}`, boxShadow: "0 18px 50px rgba(0,0,0,0.6)" }}>
      <div style={{ fontSize: 84 }}>{icone}</div>
      <div>
        <div style={{ fontFamily: FONTE.texto, fontWeight: 900, fontSize: 62, color: "#fff", letterSpacing: 1 }}>{linha1}</div>
        <div style={{ fontFamily: FONTE.texto, fontWeight: 700, fontSize: 46, color: AZUL }}>{linha2}</div>
      </div>
    </div>
  );
};

/** Nome da pizzaria piscando na tela quando ela fala "Papillon" pela primeira vez. */
const SeloNome: React.FC = () => {
  const f = useCurrentFrame();
  const s = spring({ frame: f, fps: FPS, config: { damping: 12, stiffness: 200 } });
  const op = interpolate(f, [0, 4, 40, 50], [0, 1, 1, 0], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: op }}>
      <Img src={staticFile("papillon/logo.png")} style={{ width: 300, height: 300, transform: `scale(${s}) rotate(${(1 - s) * -20}deg)`, filter: "drop-shadow(0 12px 30px rgba(0,0,0,0.7))" }} />
    </div>
  );
};

const CartelaFinal: React.FC = () => {
  const f = useCurrentFrame();
  const s = spring({ frame: f, fps: FPS, config: { damping: 13, stiffness: 140 } });
  const l = (d: number) => ({ opacity: interpolate(f, [d, d + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), transform: `translateY(${interpolate(f, [d, d + 10], [30, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)` });
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, rgba(0,0,0,0.35), rgba(0,0,0,0.88))", alignItems: "center", paddingTop: 260 }}>
      <Img src={staticFile("papillon/logo.png")} style={{ width: 620, height: 620, transform: `scale(${s})`, filter: "drop-shadow(0 20px 60px rgba(0,0,0,0.8))" }} />
      <div style={{ marginTop: 40, textAlign: "center", fontFamily: FONTE.texto }}>
        <div style={{ ...l(10), fontWeight: 900, fontSize: 64, color: "#fff" }}>📲 PEÇA PELO WHATSAPP</div>
        <div style={{ ...l(14), fontWeight: 900, fontSize: 78, color: AZUL, marginTop: 6 }}>(65) 9249-0930</div>
        <div style={{ ...l(18), fontWeight: 700, fontSize: 44, color: "#ddd", marginTop: 26 }}>📍 Rua San Salvador, 55 · Cuiabá</div>
        <div style={{ ...l(22), fontWeight: 700, fontSize: 44, color: OURO, marginTop: 10 }}>@pizzaria.papillon</div>
      </div>
    </AbsoluteFill>
  );
};

export const Papillon: React.FC = () => {
  const durationInFrames = DURACAO;
  const fr = (s: number) => Math.round(s * FPS);
  const fimMusica = durationInFrames;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {PLANOS.map((p, i) => {
        const a = fr(p.de);
        const b = i < PLANOS.length - 1 ? fr(PLANOS[i + 1].de) : durationInFrames;
        return (
          <Sequence key={i} from={a} durationInFrames={b - a}>
            <Clip p={p} dur={b - a} />
          </Sequence>
        );
      })}
      {/* acabamento: vinheta + calor leve */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)", pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: "rgba(255,150,60,0.05)", mixBlendMode: "soft-light" }} />
      <Sequence from={fr(em("Papillon"))} durationInFrames={55}>
        <SeloNome />
      </Sequence>
      <Sequence from={fr(em("delivery")) - 2} durationInFrames={fr(em("Pizzaria")) - fr(em("delivery")) + 2}>
        <Cartao icone="🛵" linha1="DELIVERY EM CUIABÁ" linha2="Rua San Salvador, 55" y={330} />
      </Sequence>
      <Sequence from={fr(em("todo")) - 2} durationInFrames={fr(em("Pizzaria")) - fr(em("todo")) + 2}>
        <Cartao icone="⏰" linha1="SEG A DOM" linha2="das 18h às 23h" y={560} />
      </Sequence>
      <Sequence from={fr(em("Pizzaria")) - 3}>
        <CartelaFinal />
      </Sequence>
      <Legenda />
      <Sequence from={fr(LEAD)}>
        <Audio src={staticFile("papillon/narracao.wav")} />
      </Sequence>
      <Audio
        src={staticFile("papillon/musica.mp3")}
        volume={(f) => interpolate(f, [0, 10, fr(FIM_FALA), fr(FIM_FALA) + 10, fimMusica - 20, fimMusica], [0, 0.13, 0.13, 0.32, 0.32, 0], { extrapolateRight: "clamp" })}
      />
    </AbsoluteFill>
  );
};

/** Folha de contato: 10 momentos do vídeo lado a lado (5×2), para revisão. */
export const PapillonContato: React.FC = () => {
  const ts = [0.6, 3.5, 6.2, 9.0, 12.6, 15.6, 17.8, 22.4, 28.6, 34.8];
  return (
    <AbsoluteFill style={{ background: "#111", display: "flex", flexDirection: "row", flexWrap: "wrap" }}>
      {ts.map((s) => (
        <div key={s} style={{ width: 324, height: 576, overflow: "hidden", position: "relative" }}>
          <div style={{ width: 1080, height: 1920, transform: "scale(0.3)", transformOrigin: "0 0", position: "absolute" }}>
            <Freeze frame={Math.round(s * FPS)}>
              <Papillon />
            </Freeze>
          </div>
          <div style={{ position: "absolute", left: 6, top: 4, color: "#FFD400", fontFamily: FONTE.texto, fontWeight: 900, fontSize: 22 }}>{s}s</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};
