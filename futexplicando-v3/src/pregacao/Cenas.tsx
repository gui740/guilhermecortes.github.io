/**
 * PALAVRA QUE LEVANTA · "Deus não desistiu de você" — cenas em código dos Atos 2 a 6.
 * Silhuetas pretas com contorno dourado (rim light), feixes, fumaça e poeira: mesmo vocabulário
 * visual do Ato 1. Cada cena recebe t (s, tempo do ato), ini e fim (s) do plano em que aparece.
 */
import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import { Camelo, Figura, POSES, Pose, Sombra, caminhada, misturar, viva } from "../palavra/Silhuetas";
import { BRANCO, Defs, Feixe, Fumaca, H, OURO, OURO_CLARO, Poeira, PRETO, W, ease, lin, rng } from "./Filme";

type CenaProps = { t: number; ini: number; fim: number };

/** Moldura comum: fundo preto, svg com os filtros e um push-in lento de câmera. */
const Quadro: React.FC<{ t: number; ini: number; fim: number; zoom?: [number, number]; cx?: number; cy?: number; fundo?: string; children: React.ReactNode }> = ({
  t,
  ini,
  fim,
  zoom = [1.0, 1.08],
  cx = 960,
  cy = 540,
  fundo = PRETO,
  children,
}) => {
  const k = lin(t, ini, fim + 0.5, 0, 1, Easing.linear);
  const s = zoom[0] + (zoom[1] - zoom[0]) * k;
  const tx = Math.sin(t * 0.5) * 4;
  const ty = Math.cos(t * 0.43) * 3;
  return (
    <AbsoluteFill style={{ background: fundo }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <Defs />
        <g transform={`translate(${cx + tx},${cy + ty}) scale(${s}) translate(${-cx},${-cy})`}>{children}</g>
      </svg>
    </AbsoluteFill>
  );
};

const Brilho: React.FC<{ x: number; y: number; r: number; o?: number }> = ({ x, y, r, o = 1 }) => (
  <circle cx={x} cy={y} r={r} fill="url(#chama)" opacity={o} style={{ mixBlendMode: "screen" }} />
);

/** Céu noturno com estrelinhas cintilando. */
const CEU = (() => {
  const r = rng(11);
  return Array.from({ length: 160 }, () => ({ x: r() * W, y: r() * 700, s: 0.6 + r() * 1.8, f: r() * 6.28, v: 0.6 + r() * 2 }));
})();
const Estrelado: React.FC<{ t: number; o?: number }> = ({ t, o = 1 }) => (
  <g opacity={o}>
    {CEU.map((e, k) => (
      <circle key={k} cx={e.x} cy={e.y} r={e.s} fill="#FFF3D6" opacity={0.25 + 0.6 * Math.abs(Math.sin(t * e.v + e.f))} />
    ))}
  </g>
);

const Estrela: React.FC<{ x: number; y: number; r: number; rot?: number; o?: number }> = ({ x, y, r, rot = 0, o = 1 }) => {
  const pts = Array.from({ length: 10 }, (_, k) => {
    const a = (k / 10) * Math.PI * 2 + (rot * Math.PI) / 180 - Math.PI / 2;
    const rr = k % 2 === 0 ? r : r * 0.42;
    return `${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`;
  }).join(" ");
  return (
    <g opacity={o}>
      <circle cx={x} cy={y} r={r * 3.2} fill="url(#chama)" opacity={0.55} style={{ mixBlendMode: "screen" }} />
      <polygon points={pts} fill="#FFF1C9" />
    </g>
  );
};

/* ======================================================================== */
/* ATO 2                                                                    */
/* ======================================================================== */

/** O sonho: sol, lua e onze estrelas se curvando diante de José (silhueta no monte). */
export const SonhoEstrelas: React.FC<CenaProps> = ({ t, ini, fim }) => {
  const d = t - ini;
  const curva = lin(d, 1.2, Math.max(2.4, fim - ini - 0.6), 0, 1, ease);
  const aparece = (k: number) => lin(d, 0.2 + k * 0.12, 0.7 + k * 0.12, 0, 1);
  const ox = 960;
  const oy = 610;
  const astro = (ang: number, raio: number) => {
    // posição num arco acima de José; ao "curvar", desce e se aproxima dele
    const a = (ang * Math.PI) / 180;
    const rr = raio * (1 - 0.22 * curva);
    return [ox + Math.cos(a) * rr * 1.25, oy - Math.sin(a) * rr + curva * 70] as const;
  };
  const angs = Array.from({ length: 11 }, (_, k) => 160 - k * 14);
  return (
    <Quadro t={t} ini={ini} fim={fim} zoom={[1.06, 1.0]} cy={600}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#05060A" />
      <Estrelado t={t} />
      <Fumaca t={t} i={0.8} cor="#3A3A52" />
      {/* raios dos astros convergindo em José */}
      <g style={{ mixBlendMode: "screen" }} opacity={0.18 + 0.4 * curva}>
        {angs.map((ang, k) => {
          const [x, y] = astro(ang, 470);
          return <line key={k} x1={x} y1={y} x2={ox} y2={oy + 120} stroke={OURO} strokeWidth={2} filter="url(#blur6)" opacity={aparece(k)} />;
        })}
      </g>
      {/* sol e lua */}
      {(() => {
        const [sx, sy] = astro(172, 400);
        const [lx, ly] = astro(8, 400);
        return (
          <>
            <circle cx={sx} cy={sy} r={150} fill="url(#chama)" opacity={0.9 * aparece(0)} style={{ mixBlendMode: "screen" }} />
            <circle cx={sx} cy={sy} r={56} fill="#FFE2A0" opacity={aparece(0)} transform={`rotate(${curva * 20} ${sx} ${sy})`} />
            <circle cx={lx} cy={ly} r={110} fill="url(#chama)" opacity={0.5 * aparece(1)} style={{ mixBlendMode: "screen" }} />
            <g opacity={aparece(1)} transform={`rotate(${-curva * 25} ${lx} ${ly})`}>
              <circle cx={lx} cy={ly} r={46} fill="#F6EED8" />
              <circle cx={lx + 20} cy={ly - 10} r={42} fill="#05060A" />
            </g>
          </>
        );
      })()}
      {angs.map((ang, k) => {
        const [x, y] = astro(ang, 520);
        return <Estrela key={k} x={x} y={y} r={13 + Math.sin(t * 3 + k) * 1.5} rot={curva * 36 + k * 7} o={aparece(k + 1)} />;
      })}
      {/* monte e José */}
      <path d={`M-200,${H + 200} L-200,880 Q500,800 960,830 Q1400,800 2120,880 L2120,${H + 200} Z`} fill="#020202" />
      <Feixe x={960} topo={-120} base={840} i={0.35 + 0.6 * curva} t={t} l0={40} l1={190} />
      <Figura pose={viva(misturar(POSES.de_pe, POSES.bracos_abertos, curva * 0.35), t, 0.6)} x={950} chao={842} t={t} s={0.62} rim={0.9} />
    </Quadro>
  );
};

/** Os irmãos em silhueta cochichando em volta do fogo (longe = José chegando no horizonte). */
export const IrmaosFogo: React.FC<CenaProps & { longe?: boolean }> = ({ t, ini, fim, longe = false }) => {
  const d = t - ini;
  const chama = 1 + 0.12 * Math.sin(t * 13) + 0.08 * Math.sin(t * 21 + 1);
  const xs = [560, 720, 1200, 1360, 1520];
  const fx = 960;
  return (
    <Quadro t={t} ini={ini} fim={fim} zoom={longe ? [1.0, 1.1] : [1.1, 1.0]} cy={720}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#0A0704" />
      <rect x={-200} y={-200} width={W + 400} height={820} fill="url(#ceuTarde)" />
      <defs>
        <linearGradient id="ceuTarde" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#07070C" />
          <stop offset="0.75" stopColor="#2A1708" />
          <stop offset="1" stopColor="#5A3210" />
        </linearGradient>
      </defs>
      <Estrelado t={t} o={0.5} />
      <path d="M-200,640 Q300,600 700,625 Q1200,590 2120,632 L2120,1300 L-200,1300 Z" fill="#070502" />
      {longe && (
        <g>
          <circle cx={1630} cy={606} r={90} fill="url(#chama)" opacity={0.35} style={{ mixBlendMode: "screen" }} />
          <Figura pose={caminhada(t * 5)} x={1700 - d * 18} chao={630} t={t} s={0.16} dir={-1} rim={1} luz="dir" />
        </g>
      )}
      <ellipse cx={fx} cy={930} rx={620 * chama} ry={170} fill="url(#poca)" />
      <Brilho x={fx} y={880} r={300 * chama} o={0.85} />
      {xs.map((x, k) => {
        const perto = x < fx ? 1 : -1;
        const cochicho = Math.sin(t * 1.3 + k * 1.7);
        const pose: Pose = longe
          ? { ...POSES.apontando, tronco: 2, cabeca: -4, bracoA: k === 3 ? [96, 90] : [12, 8] }
          : { ...POSES.cruzado, tronco: 14 + cochicho * 4, cabeca: 22 + cochicho * 8 };
        return <Figura key={k} pose={viva(pose, t + k, 0.6)} x={x} chao={960} t={t + k} s={0.78} dir={longe ? 1 : (perto as 1 | -1)} rim={1} luz={x < fx ? "dir" : "esq"} />;
      })}
      <g style={{ mixBlendMode: "screen" }}>
        {Array.from({ length: 18 }, (_, k) => {
          const vida = (t * 0.9 + k * 0.137) % 1;
          return <circle key={k} cx={fx + Math.sin(k * 3.1 + t) * 40 * vida} cy={900 - vida * 320} r={3 * (1 - vida)} fill="#FFD27A" opacity={1 - vida} />;
        })}
      </g>
    </Quadro>
  );
};

/** De dentro do poço: a boca de luz lá em cima e os irmãos olhando para baixo. */
export const PocoDeDentro: React.FC<CenaProps> = ({ t, ini, fim }) => {
  const d = t - ini;
  const r = 300 + d * 6;
  const saem = lin(t, fim - 1.6, fim - 0.4, 0, 1);
  return (
    <Quadro t={t} ini={ini} fim={fim} zoom={[1.0, 1.12]} cy={420}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#000" />
      {/* paredes de pedra em anéis */}
      {Array.from({ length: 9 }, (_, k) => (
        <circle key={k} cx={960} cy={420} r={r + 60 + k * 90} fill="none" stroke="#2A2117" strokeWidth={50 - k * 4} opacity={0.5 - k * 0.05} strokeDasharray="70 18" />
      ))}
      <circle cx={960} cy={420} r={r + 30} fill="none" stroke={OURO} strokeWidth={8} opacity={0.35} filter="url(#blur6)" />
      <circle cx={960} cy={420} r={r} fill="#E9C98A" />
      <circle cx={960} cy={420} r={r} fill="url(#chama)" opacity={0.8} />
      {/* cabeças e ombros na borda, contra a luz, olhando para baixo */}
      <Sombra luz="cima" rim={0.8} halo={0.5}>
        {[-38, 42, 128, 205].map((a, k) => {
          const ar = ((a - 90) * Math.PI) / 180;
          const recuo = saem * (110 + k * 25);
          const dist = r - 60 + recuo;
          const x = 960 + Math.cos(ar) * dist;
          const y = 420 + Math.sin(ar) * dist;
          return (
            <g key={k} transform={`translate(${x},${y}) rotate(${a})`}>
              <ellipse cx={0} cy={-190} rx={290} ry={150} fill="#000" />
              <ellipse cx={0} cy={-30} rx={92} ry={112} fill="#000" />
              <rect x={-42} y={-120} width={84} height={90} fill="#000" />
            </g>
          );
        })}
      </Sombra>
      <g style={{ mixBlendMode: "screen" }} opacity={0.6}>
        <Feixe x={960} topo={420} base={1300} i={0.5} t={t} l0={r * 0.7} l1={r * 1.4} />
      </g>
    </Quadro>
  );
};

/** A caravana se afastando no horizonte, com José amarrado caminhando atrás. */
export const CaravanaHorizonte: React.FC<CenaProps> = ({ t, ini, fim }) => {
  const d = t - ini;
  const L = Math.max(1, fim - ini);
  const k = lin(d, 0, L + 0.5, 0, 1, Easing.linear);
  const s = 0.55 - 0.3 * k;
  const chao = 760 - 90 * k;
  const x0 = 1180 - 520 * k;
  const fase = t * 3.2;
  return (
    <Quadro t={t} ini={ini} fim={fim} zoom={[1.0, 1.06]} cy={680}>
      <defs>
        <linearGradient id="ceuPoente" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0C0805" />
          <stop offset="0.55" stopColor="#3D200A" />
          <stop offset="0.86" stopColor="#B86A22" />
          <stop offset="1" stopColor="#F0B45C" />
        </linearGradient>
      </defs>
      <rect x={-200} y={-200} width={W + 400} height={880} fill="url(#ceuPoente)" />
      <circle cx={760} cy={655} r={70} fill="#FFE0A0" opacity={0.9} />
      <circle cx={760} cy={655} r={360} fill="url(#chama)" opacity={0.6} style={{ mixBlendMode: "screen" }} />
      <path d="M-200,672 Q400,640 900,668 Q1400,650 2120,670 L2120,1300 L-200,1300 Z" fill="#160C04" />
      <path d={`M-200,${chao + 10} Q500,${chao - 20} 1000,${chao + 6} Q1500,${chao - 10} 2120,${chao + 12} L2120,1300 L-200,1300 Z`} fill="#0B0602" />
      {[0, 1, 2].map((c) => (
        <Camelo key={c} x={x0 - c * 360 * s} chao={chao} fase={fase + c * 1.3} t={t} s={s} dir={-1} rim={0.9} luz="esq" cavaleiro={c !== 1} />
      ))}
      <path d={`M${x0 + 150 * s},${chao - 300 * s} Q${x0 + 260 * s},${chao - 200 * s} ${x0 + 380 * s},${chao - 240 * s}`} stroke="#000" strokeWidth={4} fill="none" />
      <Figura pose={caminhada(fase * 1.1, true)} x={x0 + 420 * s} chao={chao} t={t} s={s * 0.62} dir={-1} rim={1} luz="esq" />
      <path d="M-200,980 Q600,900 1100,960 Q1600,910 2120,990 L2120,1300 L-200,1300 Z" fill="#040201" />
    </Quadro>
  );
};

/* ======================================================================== */
/* ATO 3                                                                    */
/* ======================================================================== */

/** Porta da prisão batendo: a fresta de luz some e a tela treme. */
export const PortaBate: React.FC<CenaProps & { bate?: number }> = ({ t, ini, fim, bate = 0.9 }) => {
  const d = t - ini;
  const ab = lin(d, 0, bate, 1, 0, Easing.in(Easing.cubic));
  const tremor = d > bate ? Math.exp(-(d - bate) * 7) * 14 : 0;
  const px = 960;
  const larg = 360;
  const abertura = larg * ab;
  return (
    <AbsoluteFill style={{ background: "#000", transform: `translate(${Math.sin(d * 70) * tremor}px, ${Math.cos(d * 63) * tremor}px)` }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <Defs />
        <rect width={W} height={H} fill="#070605" />
        {/* luz de fora */}
        <rect x={px - larg / 2} y={170} width={abertura} height={760} fill="#F3D79B" />
        <rect x={px - larg / 2} y={170} width={abertura} height={760} fill="url(#chama)" opacity={0.6} />
        <g style={{ mixBlendMode: "screen" }} opacity={ab}>
          <polygon points={`${px - larg / 2},930 ${px - larg / 2 + abertura},930 ${px + abertura * 2.4},1100 ${px - larg * 1.4},1100`} fill="url(#feixe)" filter="url(#blur18)" />
        </g>
        {/* folha da porta (perspectiva) */}
        <polygon points={`${px - larg / 2 + abertura},170 ${px + larg / 2},150 ${px + larg / 2},950 ${px - larg / 2 + abertura},930`} fill="#120D08" stroke="#2C2014" strokeWidth={4} />
        {[0.3, 0.7].map((f) => (
          <rect key={f} x={px - larg / 2 + abertura} y={170 + 760 * f - 10} width={larg - abertura} height={20} fill="#0A0806" />
        ))}
        <rect x={px - larg / 2 - 30} y={140} width={larg + 60} height={820} fill="none" stroke="#1B140D" strokeWidth={60} />
        {d > bate && <rect width={W} height={H} fill="#F3D79B" opacity={Math.max(0, 0.25 - (d - bate) * 0.8)} />}
      </svg>
    </AbsoluteFill>
  );
};

/** Riscos dos dias na parede de pedra, cada vez mais rápidos. */
export const RiscosParede: React.FC<CenaProps & { total?: number }> = ({ t, ini, fim, total = 58 }) => {
  const d = t - ini;
  const L = Math.max(1, fim - ini - 0.5);
  const n = Math.floor(total * Math.pow(lin(d, 0.2, L, 0, 1, Easing.linear), 1.8));
  const marcas: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const g = Math.floor(i / 5);
    const j = i % 5;
    const col = g % 6;
    const lin_ = Math.floor(g / 6);
    const bx = 470 + col * 175;
    const by = 300 + lin_ * 190;
    const r = rng(i + 3);
    const jit = (r() - 0.5) * 8;
    const novo = i === n - 1 ? 1 : 0;
    if (j < 4)
      marcas.push(<line key={i} x1={bx + j * 28 + jit} y1={by} x2={bx + j * 28 - jit} y2={by + 150} stroke="#D9C39A" strokeWidth={9} strokeLinecap="round" opacity={0.8} />);
    else marcas.push(<line key={i} x1={bx - 16} y1={by + 100} x2={bx + 110} y2={by + 22} stroke="#D9C39A" strokeWidth={9} strokeLinecap="round" opacity={0.8} />);
    if (novo) marcas.push(<circle key={`b${i}`} cx={bx + (j < 4 ? j * 28 : 50)} cy={by + 60} r={60} fill="url(#chama)" opacity={0.5} style={{ mixBlendMode: "screen" }} />);
  }
  return (
    <Quadro t={t} ini={ini} fim={fim} zoom={[1.15, 1.0]} cx={900} cy={480}>
      <defs>
        <filter id="pedra">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="4" seed="4" />
          <feColorMatrix values="0 0 0 0 0.16  0 0 0 0 0.12  0 0 0 0 0.08  0 0 0 0.9 0" />
        </filter>
      </defs>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#14100B" />
      <rect x={-200} y={-200} width={W + 400} height={H + 400} filter="url(#pedra)" />
      <g opacity={0.9}>{marcas}</g>
      <g style={{ mixBlendMode: "screen" }}>
        <polygon points="1500,-100 1760,-100 900,1200 300,1200" fill="url(#feixe)" opacity={0.35} filter="url(#blur18)" />
      </g>
    </Quadro>
  );
};

/** O copeiro sai da prisão para a luz sem olhar para trás; José fica sentado na cela. */
export const CopeiroSai: React.FC<CenaProps> = ({ t, ini, fim }) => {
  const d = t - ini;
  const L = Math.max(1.5, fim - ini);
  const x = 900 + Math.min(d / (L - 0.8), 1) * 700;
  const fecha = lin(d, L - 1.0, L - 0.2, 1, 0.08);
  return (
    <Quadro t={t} ini={ini} fim={fim} zoom={[1.02, 1.1]} cx={1100} cy={620}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#080706" />
      {/* porta aberta com luz */}
      <rect x={1560} y={230} width={240 * fecha} height={640} fill="#F2D597" />
      <rect x={1560} y={230} width={240 * fecha} height={640} fill="url(#chama)" opacity={0.7} />
      <g style={{ mixBlendMode: "screen" }} opacity={fecha}>
        <polygon points={`1560,870 ${1560 + 240 * fecha},870 ${1300 + 400 * fecha},1150 600,1150`} fill="url(#feixe)" filter="url(#blur18)" opacity={0.7} />
      </g>
      {/* janela gradeada */}
      <rect x={300} y={200} width={190} height={140} fill="#C9A86A" opacity={0.5} />
      {[0, 1, 2, 3].map((k) => (
        <rect key={k} x={318 + k * 46} y={200} width={10} height={140} fill="#080706" />
      ))}
      <Feixe x={395} topo={260} base={900} i={0.45} t={t} l0={70} l1={210} />
      <rect x={-200} y={870} width={W + 400} height={400} fill="#040303" />
      <Figura pose={viva(POSES.sentado, t, 0.5)} x={420} chao={872} t={t} s={0.75} rim={0.8} luz="cima" />
      <Figura pose={caminhada(d * 5.2)} x={x} chao={872} t={t} s={0.82} dir={1} rim={1} luz="dir" />
    </Quadro>
  );
};

/* ======================================================================== */
/* ATO 4                                                                    */
/* ======================================================================== */

const Vaca: React.FC<{ x: number; chao: number; gorda: boolean; fase: number; s?: number }> = ({ x, chao, gorda, fase, s = 1 }) => {
  const perna = (bx: number, of: number) => {
    const a = Math.sin(fase + of) * 16;
    const r = (a * Math.PI) / 180;
    return <path key={bx} d={`M${bx},-130 L${bx + Math.sin(r) * 130},0`} stroke="#000" strokeWidth={gorda ? 24 : 13} strokeLinecap="round" />;
  };
  const bob = Math.sin(fase * 2) * 3;
  return (
    <g transform={`translate(${x},${chao}) scale(${s})`}>
      <Sombra luz="cima" rim={1} halo={0.6}>
        <g transform={`translate(0,${bob})`}>
          {perna(-80, 0)}
          {perna(-55, Math.PI)}
          {perna(70, Math.PI)}
          {perna(95, 0)}
          {gorda ? <ellipse cx={8} cy={-170} rx={140} ry={72} fill="#000" /> : <path d="M-110,-190 Q0,-215 120,-195 L110,-150 Q0,-120 -100,-150 Z" fill="#000" />}
          <path d={`M110,${gorda ? -200 : -192} L175,-215`} stroke="#000" strokeWidth={gorda ? 46 : 26} strokeLinecap="round" />
          <ellipse cx={200} cy={-206} rx={gorda ? 40 : 30} ry={gorda ? 26 : 18} fill="#000" transform="rotate(25 200 -206)" />
          <path d="M178,-232 l-14,-26 M194,-236 l4,-28" stroke="#000" strokeWidth={8} strokeLinecap="round" />
          <path d={`M-140,-185 q-18,40 -6,80`} stroke="#000" strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
      </Sombra>
    </g>
  );
};

const Espiga: React.FC<{ x: number; chao: number; cheia: boolean; t: number; k: number }> = ({ x, chao, cheia, t, k }) => {
  const bal = Math.sin(t * 1.3 + k) * (cheia ? 3 : 7);
  const curva = cheia ? 10 : 60;
  const topo: [number, number] = [x + curva + bal, chao - (cheia ? 470 : 400)];
  const n = 12;
  return (
    <g>
      <path d={`M${x},${chao} Q${x + 4},${chao - 220} ${topo[0]},${topo[1] + 260}`} stroke="#000" strokeWidth={7} fill="none" />
      <path d={`M${x + 2},${chao - 150} q${cheia ? 70 : -40},-60 ${cheia ? 110 : -60},${cheia ? -40 : 60}`} stroke="#000" strokeWidth={6} fill="none" />
      {Array.from({ length: n }, (_, i) => {
        const f = i / (n - 1);
        const cx = topo[0] - f * curva * 0.25;
        const cy = topo[1] + f * 260;
        const rx = cheia ? 11 : 5;
        const ry = cheia ? 24 : 15;
        const ang = cheia ? 32 : 18;
        return (
          <g key={i}>
            <ellipse cx={cx - (cheia ? 11 : 6)} cy={cy} rx={rx} ry={ry} fill="#000" transform={`rotate(-${ang} ${cx} ${cy})`} />
            <ellipse cx={cx + (cheia ? 11 : 6)} cy={cy} rx={rx} ry={ry} fill="#000" transform={`rotate(${ang} ${cx} ${cy})`} />
            {cheia && <path d={`M${cx - 14},${cy - 18} l-26,-46 M${cx + 14},${cy - 18} l26,-46`} stroke="#000" strokeWidth={2} />}
          </g>
        );
      })}
      <path d={`M${topo[0]},${topo[1]} l0,-50`} stroke="#000" strokeWidth={3} />
    </g>
  );
};

/** Os sonhos do faraó: vacas gordas e magras, depois espigas cheias e secas. */
export const SonhoFarao: React.FC<CenaProps> = ({ t, ini, fim }) => {
  const d = t - ini;
  const L = Math.max(2, fim - ini);
  const meio = L / 2;
  const fase1 = d < meio;
  const op = fase1 ? lin(d, meio - 0.4, meio, 1, 0) : lin(d, meio, meio + 0.4, 0, 1);
  const rio = 820;
  return (
    <Quadro t={t} ini={ini} fim={fim} zoom={[1.0, 1.06]} cy={700}>
      <defs>
        <linearGradient id="ceuSonho" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#050505" />
          <stop offset="0.7" stopColor="#2B1A0B" />
          <stop offset="1" stopColor="#6B4316" />
        </linearGradient>
      </defs>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#ceuSonho)" />
      <Fumaca t={t} i={1.4} />
      <circle cx={960} cy={760} r={520} fill="url(#chama)" opacity={0.35} style={{ mixBlendMode: "screen" }} />
      <rect x={-200} y={rio} width={W + 400} height={500} fill="#050302" />
      <rect x={-200} y={rio - 2} width={W + 400} height={4} fill={OURO} opacity={0.4} filter="url(#blur6)" />
      <g opacity={op}>
        {fase1
          ? Array.from({ length: 7 }, (_, i) => {
              const gorda = d < meio * 0.5;
              const x = gorda ? 80 + i * 290 + d * 60 : 1840 - i * 290 - d * 60;
              return <g key={i} transform={gorda ? undefined : `translate(${2 * x},0) scale(-1,1)`}><Vaca x={x} chao={rio} gorda={gorda} fase={t * 4 + i} s={gorda ? 0.62 : 0.6} /></g>;
            })
          : (() => {
              const cheia = d < meio * 1.5;
              return (
                <g transform={`translate(0,0)`}>
                  <Sombra luz="cima" rim={1} halo={0.7}>
                    {Array.from({ length: 7 }, (_, i) => (
                      <Espiga key={i} x={420 + i * 180} chao={rio} cheia={cheia} t={t} k={i} />
                    ))}
                  </Sombra>
                </g>
              );
            })()}
      </g>
      {/* corte de "gordas" para "magras" com flash interno */}
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#FFF0CC" opacity={Math.max(0, 0.4 - Math.abs(d - meio * 0.5) * 2) + Math.max(0, 0.4 - Math.abs(d - meio * 1.5) * 2)} />
    </Quadro>
  );
};

/** Guardas abrem a cela e a luz invade; José se levanta. */
export const CelaAbre: React.FC<CenaProps> = ({ t, ini, fim }) => {
  const d = t - ini;
  const ab = lin(d, 0.4, 1.8, 0, 1, Easing.out(Easing.cubic));
  const leva = lin(d, 1.6, 3.4, 0, 1);
  return (
    <Quadro t={t} ini={ini} fim={fim} zoom={[1.0, 1.08]} cy={600}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#050403" />
      <rect x={760} y={200} width={400 * ab} height={680} fill="#FFE9B8" />
      <g style={{ mixBlendMode: "screen" }}>
        <polygon points={`760,880 ${760 + 400 * ab},880 ${960 + 1100 * ab},1250 ${960 - 1100 * ab},1250`} fill="url(#feixe)" filter="url(#blur18)" opacity={ab} />
        <circle cx={960} cy={540} r={900 * ab} fill="url(#chama)" opacity={0.45 * ab} />
      </g>
      <rect x={1160} y={200} width={-400 * (1 - ab) + 0.01} height={680} fill="#0D0906" />
      <rect x={720} y={170} width={480} height={740} fill="none" stroke="#16100A" strokeWidth={50} />
      <rect x={-200} y={880} width={W + 400} height={400} fill="#030202" />
      <Figura pose={viva(POSES.de_pe, t, 0.5)} x={850} chao={882} t={t} s={0.82} rim={ab} luz="dir" />
      <Figura pose={viva(POSES.apontando, t + 2, 0.5)} x={1070} chao={882} t={t} s={0.82} dir={-1} rim={ab} luz="esq" />
      <Figura pose={viva(misturar(POSES.sentado, POSES.de_pe, leva), t, 0.6)} x={520} chao={1010} t={t} s={1.0} rim={0.4 + 0.6 * ab} luz="dir" />
    </Quadro>
  );
};

/** Pessoas se curvando: multidão diante da carruagem de José, ou os irmãos diante do governador. */
export const Curvam: React.FC<CenaProps & { irmaos?: boolean }> = ({ t, ini, fim, irmaos = false }) => {
  const d = t - ini;
  const curva = (k: number) => lin(d, 0.5 + k * 0.12, 1.6 + k * 0.12, 0, 1);
  const curvada: Pose = { tronco: 72, cabeca: 30, bracoA: [70, 40], bracoB: [64, 36], pernaA: [-6, -88], pernaB: [2, -92] };
  const n = irmaos ? 10 : 14;
  return (
    <Quadro t={t} ini={ini} fim={fim} zoom={irmaos ? [1.08, 1.0] : [1.0, 1.08]} cx={irmaos ? 1300 : 960} cy={620}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#070503" />
      <Fumaca t={t} i={1.2} />
      {irmaos ? (
        <>
          {/* governador no alto, à direita, com luz */}
          <rect x={1380} y={700} width={600} height={500} fill="#0B0806" />
          <rect x={1380} y={698} width={600} height={4} fill={OURO} opacity={0.4} />
          <Feixe x={1580} topo={-200} base={700} i={0.9} t={t} l0={60} l1={260} />
          <Figura pose={viva(POSES.de_pe, t, 0.6)} x={1580} chao={702} t={t} s={0.92} dir={-1} rim={1} luz="cima" />
        </>
      ) : (
        <>
          <Feixe x={960} topo={-200} base={640} i={1} t={t} l0={70} l1={300} />
          <path d="M760,640 L1160,640 L1120,560 L800,560 Z" fill="#000" />
          <circle cx={830} cy={640} r={70} fill="none" stroke="#000" strokeWidth={14} />
          <circle cx={1090} cy={640} r={70} fill="none" stroke="#000" strokeWidth={14} />
          <Figura pose={viva(POSES.de_pe, t, 0.4)} x={960} chao={562} t={t} s={0.55} rim={1} luz="cima" />
          <Brilho x={960} y={420} r={260} o={0.5} />
        </>
      )}
      <rect x={-200} y={900} width={W + 400} height={400} fill="#030202" />
      {Array.from({ length: n }, (_, k) => {
        const x = irmaos ? 160 + k * 112 : (k < 7 ? 100 + k * 95 : 1180 + (k - 7) * 95);
        const pose = misturar(POSES.de_pe, curvada, curva(irmaos ? k : Math.abs(k - 6.5)));
        return <Figura key={k} pose={viva(pose, t + k, 0.4)} x={x} chao={irmaos ? 960 : 980 + (k % 2) * 40} t={t + k} s={irmaos ? 0.6 : 0.62} dir={irmaos ? 1 : k < 7 ? 1 : -1} rim={0.9} luz={irmaos ? "dir" : k < 7 ? "dir" : "esq"} />;
      })}
    </Quadro>
  );
};

/** José se vira para chorar. */
export const JoseChora: React.FC<CenaProps> = ({ t, ini, fim }) => {
  const d = t - ini;
  const vira = lin(d, 0.3, 1.4, 0, 1);
  const chora: Pose = { tronco: 16, cabeca: 44, bracoA: [60, 200], bracoB: [55, 195], pernaA: [4, 2], pernaB: [-4, -2] };
  return (
    <Quadro t={t} ini={ini} fim={fim} zoom={[1.0, 1.12]} cx={900} cy={420}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#060504" />
      <Fumaca t={t} i={1.1} />
      <Feixe x={1300} topo={-200} base={1000} i={0.6} t={t} l0={60} l1={340} />
      <Figura pose={viva(misturar(POSES.de_pe, chora, vira), t, 0.9 + vira * 0.5)} x={900} chao={1180} t={t} s={1.45} dir={vira > 0.5 ? -1 : 1} rim={1} luz="dir" />
    </Quadro>
  );
};

/** O abraço em silhueta com a luz dourada explodindo. */
export const AbracoLuz: React.FC<CenaProps> = ({ t, ini, fim }) => {
  const d = t - ini;
  const chega = lin(d, 0, 1.4, 0, 1, Easing.out(Easing.cubic));
  const explode = lin(d, 1.3, 2.6, 0, 1, Easing.out(Easing.cubic));
  const abraco: Pose = { tronco: 14, cabeca: 24, bracoA: [96, 140], bracoB: [70, 120], pernaA: [10, 4], pernaB: [-8, -4] };
  const pose = misturar(POSES.bracos_abertos, abraco, chega);
  const raios = 24;
  return (
    <Quadro t={t} ini={ini} fim={fim} zoom={[1.0, 1.1]} cy={560}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#060402" />
      <Fumaca t={t} i={1.2} />
      <g style={{ mixBlendMode: "screen" }} opacity={explode}>
        {Array.from({ length: raios }, (_, k) => {
          const a = (k / raios) * 360 + t * 6;
          const l = 1400 * explode;
          return <polygon key={k} points={`960,520 ${960 + Math.cos(((a - 2) * Math.PI) / 180) * l},${520 + Math.sin(((a - 2) * Math.PI) / 180) * l} ${960 + Math.cos(((a + 2) * Math.PI) / 180) * l},${520 + Math.sin(((a + 2) * Math.PI) / 180) * l}`} fill={OURO_CLARO} opacity={0.18} filter="url(#blur6)" />;
        })}
        <circle cx={960} cy={520} r={200 + 900 * explode} fill="url(#chama)" opacity={0.9} />
        {Array.from({ length: 40 }, (_, k) => {
          const r = rng(k + 90);
          const a = r() * Math.PI * 2;
          const v = 300 + r() * 700;
          return <circle key={k} cx={960 + Math.cos(a) * v * explode} cy={520 + Math.sin(a) * v * explode} r={2 + r() * 4} fill="#FFE6A8" opacity={1 - explode * 0.6} />;
        })}
      </g>
      <rect x={-200} y={900} width={W + 400} height={400} fill="#020100" />
      <Figura pose={viva(pose, t, 0.4)} x={960 - 330 + 250 * chega} chao={902} t={t} s={1.05} dir={1} rim={1} luz="cima" />
      <Figura pose={viva(pose, t + 1, 0.4)} x={960 + 330 - 250 * chega} chao={902} t={t} s={1.0} dir={-1} rim={1} luz="cima" />
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#FFF3D6" opacity={Math.max(0, 0.55 - Math.abs(d - 1.45) * 1.4)} />
    </Quadro>
  );
};

/* ======================================================================== */
/* ATO 5                                                                    */
/* ======================================================================== */

/** Título de cada verdade: número grande e frase em Anton dourado dentro do feixe. */
export const Verdade: React.FC<CenaProps & { numero: string; linhas: string[] }> = ({ t, ini, fim, numero, linhas }) => {
  const d = t - ini;
  const e = (k: number) => lin(d, 0.15 + k * 0.3, 0.9 + k * 0.3, 0, 1, Easing.out(Easing.cubic));
  const sai = lin(t, fim - 0.35, fim, 1, 0);
  const s = 1.06 - 0.06 * lin(d, 0, fim - ini, 0, 1, Easing.linear);
  return (
    <AbsoluteFill style={{ background: PRETO, opacity: sai }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <Defs />
        <Fumaca t={t} i={1.4} />
        <Feixe x={960} topo={-300} base={1100} i={lin(d, 0, 0.8, 0, 1.1)} t={t} l0={110} l1={620} />
        <Poeira t={t} i={1} />
      </svg>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: `scale(${s})`, paddingBottom: 60 }}>
        <div style={{ fontFamily: "Anton", fontSize: 230, lineHeight: 1, color: OURO, opacity: e(0), transform: `scale(${1.25 - 0.25 * e(0)})`, filter: `blur(${(1 - e(0)) * 12}px)`, textShadow: `0 0 60px rgba(212,162,76,0.85), 0 10px 30px rgba(0,0,0,0.9)` }}>
          {numero}
        </div>
        <div style={{ width: 520 * e(1), height: 3, background: OURO, boxShadow: `0 0 16px ${OURO}`, margin: "26px 0 22px" }} />
        {linhas.map((l, k) => (
          <div
            key={k}
            style={{
              fontFamily: "Anton",
              fontSize: 112,
              letterSpacing: 6,
              lineHeight: 1.1,
              color: OURO,
              opacity: e(k + 1),
              transform: `translateY(${(1 - e(k + 1)) * 24}px)`,
              textShadow: `0 0 ${36 + 10 * Math.sin(t * 2.4)}px rgba(212,162,76,0.75), 0 8px 26px rgba(0,0,0,0.9)`,
            }}
          >
            {l}
          </div>
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ======================================================================== */
/* ATO 6                                                                    */
/* ======================================================================== */

/** O quarto escuro do Ato 1, agora com luz dourada entrando pela janela; a pessoa se levanta. */
export const QuartoLevanta: React.FC<CenaProps> = ({ t, ini, fim }) => {
  const d = t - ini;
  const L = Math.max(2, fim - ini);
  const luz = lin(d, 0.2, L * 0.6, 0.15, 1.1);
  const sobe = lin(d, L * 0.3, L * 0.85, 0, 1);
  const pose = sobe < 0.5 ? misturar(POSES.abatido, POSES.de_pe, sobe * 2) : misturar(POSES.de_pe, POSES.erguendo, (sobe - 0.5) * 2 * 0.55);
  return (
    <Quadro t={t} ini={ini} fim={fim} zoom={[1.08, 1.0]} cx={900} cy={600}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#050403" />
      {/* janela */}
      <rect x={1280} y={180} width={360} height={430} fill="#FFE2A2" opacity={luz} />
      <rect x={1280} y={180} width={360} height={430} fill="url(#chama)" opacity={0.7 * luz} />
      <rect x={1452} y={180} width={16} height={430} fill="#050403" />
      <rect x={1280} y={386} width={360} height={16} fill="#050403" />
      <rect x={1260} y={160} width={400} height={470} fill="none" stroke="#0C0907" strokeWidth={40} />
      <g style={{ mixBlendMode: "screen" }} opacity={luz}>
        <polygon points="1280,180 1640,180 820,1150 160,1150" fill="url(#feixe)" filter="url(#blur18)" opacity={0.85} />
        <polygon points="1300,200 1460,200 760,1150 470,1150" fill="url(#feixe)" filter="url(#blur6)" opacity={0.3} />
      </g>
      <rect x={-200} y={900} width={W + 400} height={400} fill="#030202" />
      <ellipse cx={640} cy={940} rx={520 * luz} ry={90} fill="url(#poca)" />
      {/* cama */}
      <rect x={60} y={760} width={420} height={140} rx={16} fill="#000" />
      <Figura pose={viva(pose, t, 0.6)} x={640} chao={902} t={t} s={1.0} dir={1} rim={0.4 + 0.6 * luz} luz="dir" />
    </Quadro>
  );
};

/** Tela final: pedido de comentário e o logo PALAVRA QUE LEVANTA brilhando. */
export const TelaFinal: React.FC<CenaProps> = ({ t, ini, fim }) => {
  const d = t - ini;
  const e = (a: number, b: number) => lin(d, a, b, 0, 1, Easing.out(Easing.cubic));
  const varre = ((d * 0.45) % 1.6) - 0.3;
  const sai = lin(t, fim - 0.8, fim, 1, 0);
  return (
    <AbsoluteFill style={{ background: PRETO, opacity: sai }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <Defs />
        <Fumaca t={t} i={1.3} />
        <Feixe x={960} topo={-300} base={1100} i={0.55 + 0.4 * e(2.2, 3.4)} t={t} l0={110} l1={620} />
        <Poeira t={t} i={1} />
      </svg>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: "Montserrat", fontWeight: 700, fontSize: 34, letterSpacing: 10, color: BRANCO, opacity: e(0.2, 1.0) * 0.9 }}>ESCREVE NOS COMENTÁRIOS</div>
        <div
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontWeight: 600,
            fontStyle: "italic",
            fontSize: 76,
            color: OURO_CLARO,
            margin: "20px 0 70px",
            opacity: e(0.6, 1.6),
            transform: `translateY(${(1 - e(0.6, 1.6)) * 16}px)`,
            textShadow: "0 0 26px rgba(212,162,76,0.6), 0 4px 18px rgba(0,0,0,0.9)",
          }}
        >
          “Deus não desistiu de mim.”
        </div>
        <div style={{ width: 460 * e(1.8, 2.6), height: 2, background: OURO, boxShadow: `0 0 14px ${OURO}` }} />
        <div
          style={{
            position: "relative",
            fontFamily: "Anton",
            fontSize: 132,
            letterSpacing: 10,
            margin: "26px 0",
            color: OURO,
            opacity: e(2.2, 3.2),
            filter: `blur(${(1 - e(2.2, 3.2)) * 10}px)`,
            transform: `scale(${1.08 - 0.08 * e(2.2, 3.2)})`,
            textShadow: `0 0 ${46 + 16 * Math.sin(t * 2.2)}px rgba(212,162,76,0.85), 0 8px 30px rgba(0,0,0,0.9)`,
            WebkitMaskImage: `linear-gradient(100deg, rgba(0,0,0,0.82) ${(varre - 0.12) * 100}%, #000 ${varre * 100}%, rgba(0,0,0,0.82) ${(varre + 0.12) * 100}%)`,
          }}
        >
          PALAVRA QUE LEVANTA
        </div>
        <div style={{ width: 460 * e(1.8, 2.6), height: 2, background: OURO, boxShadow: `0 0 14px ${OURO}` }} />
        <div style={{ marginTop: 40, fontFamily: "Montserrat", fontWeight: 700, fontSize: 28, letterSpacing: 8, color: BRANCO, opacity: e(3.4, 4.2) * 0.8 }}>INSCREVA-SE · UMA PALAVRA NOVA TODA SEMANA</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** José trabalhando na casa de Potifar, com a luz sobre ele, entre colunas. */
export const JoseTrabalha: React.FC<CenaProps> = ({ t, ini, fim }) => {
  const escreve: Pose = { tronco: 18, cabeca: 34, bracoA: [70, 100 + Math.sin(t * 6) * 6], bracoB: [60, 92], pernaA: [128, 8], pernaB: [122, 4] };
  return (
    <Quadro t={t} ini={ini} fim={fim} zoom={[1.1, 1.0]} cy={640}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#080604" />
      <Fumaca t={t} i={1.1} />
      {[180, 480, 1440, 1740].map((x, k) => (
        <g key={k} opacity={0.9}>
          <rect x={x - 70} y={60} width={140} height={860} fill="#0E0A06" />
          <rect x={x - 90} y={40} width={180} height={50} fill="#0E0A06" />
          <rect x={x + (x < 960 ? 62 : -70)} y={60} width={8} height={860} fill={OURO} opacity={0.18} filter="url(#blur6)" />
        </g>
      ))}
      <Feixe x={960} topo={-200} base={900} i={1.05} t={t} l0={70} l1={320} />
      <rect x={-200} y={900} width={W + 400} height={400} fill="#030202" />
      <rect x={1010} y={760} width={260} height={18} fill="#000" />
      <rect x={1030} y={778} width={14} height={124} fill="#000" />
      <rect x={1236} y={778} width={14} height={124} fill="#000" />
      <rect x={1060} y={744} width={120} height={16} fill="#D9C39A" opacity={0.7} />
      <Figura pose={viva(escreve, t, 0.4)} x={930} chao={902} t={t} s={0.95} rim={1} luz="cima" />
    </Quadro>
  );
};
