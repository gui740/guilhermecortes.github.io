import React from "react";
import { AbsoluteFill, Audio, interpolate, Easing, staticFile, useCurrentFrame } from "remotion";
import palavrasJson from "./jose_palavras.json";
import { Camelo, caminhada, Figura, misturar, POSES } from "./Silhuetas";

/** "Palavra que Levanta" · José do Egito · Short 1080×1920, 55 s, 100% código (SVG). */
export const FPS = 30;
export const DURACAO = 55 * FPS;
const W = 1080;
const H = 1920;
const PRETO = "#0B0B0B";
const OURO = "#D4A24C";
const OURO_CLARO = "#F1CF85";
const BRANCO = "#F5F5F5";

type Palavra = { w: string; t: number; f: number; cena: number; ouro: boolean };
const PALAVRAS = palavrasJson as Palavra[];
const quando = (w: string, n = 0) => PALAVRAS.filter((p) => p.w.replace(/[^\wÀ-ú]/g, "") === w)[n];

// limites visuais das cenas (s)
const CENAS = [0, 4, 14, 22, 30, 38, 47.6, 55];
const T_FLASH = (quando("decidiu")?.f ?? 32) + 0.25;
const T_PALACIO = quando("palácio")?.t ?? 35.4;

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

/* ---------- elementos de luz ---------- */

const Defs: React.FC = () => (
  <defs>
    <filter id="rim" x="-40%" y="-40%" width="180%" height="180%">
      <feMorphology in="SourceAlpha" operator="dilate" radius="4" result="d" />
      <feOffset in="d" dy="-4" result="o" />
      <feFlood floodColor={OURO_CLARO} />
      <feComposite in2="o" operator="in" result="g" />
      <feGaussianBlur in="g" stdDeviation="9" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="b" />
        <feMergeNode in="g" />
      </feMerge>
    </filter>
    <filter id="blur18" x="-50%" y="-20%" width="200%" height="140%">
      <feGaussianBlur stdDeviation="18" />
    </filter>
    <filter id="blur6">
      <feGaussianBlur stdDeviation="6" />
    </filter>
    <filter id="fumaca" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="60" />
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
      <stop offset="0" stopColor="#FFF3D1" stopOpacity="1" />
      <stop offset="0.25" stopColor={OURO_CLARO} stopOpacity="0.85" />
      <stop offset="0.6" stopColor={OURO} stopOpacity="0.3" />
      <stop offset="1" stopColor={OURO} stopOpacity="0" />
    </radialGradient>
    <radialGradient id="vinheta" cx="0.5" cy="0.45" r="0.75">
      <stop offset="0.55" stopColor="#000" stopOpacity="0" />
      <stop offset="1" stopColor="#000" stopOpacity="0.85" />
    </radialGradient>
    <linearGradient id="ceuDeserto" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#060504" />
      <stop offset="0.52" stopColor="#1C1308" />
      <stop offset="0.66" stopColor="#4A3214" />
      <stop offset="0.72" stopColor="#120C06" />
    </linearGradient>
    <linearGradient id="ceuPalacio" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#070604" />
      <stop offset="0.45" stopColor="#2A1C0B" />
      <stop offset="0.62" stopColor="#6B4A1C" />
      <stop offset="0.7" stopColor="#1A1209" />
    </linearGradient>
  </defs>
);

/** Feixe de luz vindo de cima. */
const Feixe: React.FC<{ x: number; topo?: number; base: number; l0?: number; l1?: number; i: number; ang?: number; t: number }> = ({
  x,
  topo = -60,
  base,
  l0 = 70,
  l1 = 330,
  i,
  ang = 0,
  t,
}) => {
  if (i <= 0.001) return null;
  const tremor = 1 + Math.sin(t * 7.3) * 0.025 + Math.sin(t * 2.1) * 0.03;
  const dx = Math.tan((ang * Math.PI) / 180) * (base - topo);
  const poly = (a: number, b: number) => `${x - a},${topo} ${x + a},${topo} ${x + dx + b},${base} ${x + dx - b},${base}`;
  return (
    <g style={{ mixBlendMode: "screen" }} opacity={Math.min(1.4, i * tremor)}>
      <polygon points={poly(l0 * 1.6, l1 * 1.35)} fill="url(#feixe)" filter="url(#blur18)" opacity={0.45} />
      <polygon points={poly(l0, l1)} fill="url(#feixe)" filter="url(#blur18)" opacity={0.8} />
      <polygon points={poly(l0 * 0.35, l1 * 0.4)} fill="url(#feixe)" filter="url(#blur6)" opacity={0.55} />
      {[0, 1, 2, 3].map((k) => {
        const o = 0.12 + 0.1 * Math.sin(t * (0.7 + k * 0.31) + k * 2);
        const sx = (k - 1.5) * l0 * 0.5;
        const sb = (k - 1.5) * l1 * 0.5;
        return (
          <polygon
            key={k}
            points={`${x + sx - 6},${topo} ${x + sx + 6},${topo} ${x + dx + sb + 22},${base} ${x + dx + sb - 22},${base}`}
            fill="url(#feixe)"
            opacity={Math.max(0, o)}
            filter="url(#blur6)"
          />
        );
      })}
      <ellipse cx={x + dx} cy={base} rx={l1 * 1.25} ry={l1 * 0.22} fill="url(#poca)" />
    </g>
  );
};

const NUVENS = (() => {
  const r = rng(7);
  return Array.from({ length: 9 }, () => ({ x: r() * W, y: 300 + r() * 1400, rx: 260 + r() * 260, ry: 110 + r() * 120, v: (r() - 0.5) * 34, f: r() * 6 }));
})();
const Fumaca: React.FC<{ t: number; i?: number; cor?: string }> = ({ t, i = 1, cor = "#8A7B66" }) => (
  <g filter="url(#fumaca)" opacity={0.16 * i}>
    {NUVENS.map((n, k) => {
      const x = ((n.x + n.v * t + W * 3) % (W + 900)) - 450;
      const y = n.y + Math.sin(t * 0.25 + n.f) * 60;
      return <ellipse key={k} cx={x} cy={y} rx={n.rx} ry={n.ry} fill={cor} opacity={0.5 + 0.5 * Math.sin(t * 0.3 + n.f)} />;
    })}
  </g>
);

const CISCOS = (() => {
  const r = rng(42);
  return Array.from({ length: 90 }, () => ({ x: r() * W, y: r() * H, v: 10 + r() * 26, a: 20 + r() * 50, f: r() * 6.28, s: 1.5 + r() * 4.5, p: 0.4 + r() * 1.6 }));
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

const Chao: React.FC<{ y: number; brilho?: number }> = ({ y, brilho = 1 }) => (
  <g>
    <rect x={0} y={y} width={W} height={H - y} fill="#050505" />
    <rect x={0} y={y - 1} width={W} height={3} fill={OURO} opacity={0.22 * brilho} filter="url(#blur6)" />
  </g>
);

/* ---------- cenas ---------- */

const Cena1: React.FC<{ t: number }> = ({ t }) => {
  // tela preta; feixe acende de repente (com uma piscada) em 0,35 s
  const liga = t < 0.35 ? 0 : t < 0.42 ? 1.3 : t < 0.47 ? 0.25 : t < 0.55 ? 1.25 : lin(t, 0.55, 1.3, 1.25, 1);
  return (
    <>
      <Chao y={1330} brilho={liga} />
      <Feixe x={540} base={1330} i={liga} t={t} l1={300} />
      <Poeira t={t} i={liga * 0.8} />
    </>
  );
};

const Ajoelhado: React.FC<{ t: number; luz: number; pose: ReturnType<typeof misturar>; zoom: number }> = ({ t, luz, pose, zoom }) => (
  <g transform={`translate(540,1300) scale(${zoom}) translate(-540,-1300)`}>
    <Fumaca t={t} i={0.8} />
    <Chao y={1300} brilho={luz} />
    <Feixe x={540} base={1300} i={luz} t={t} l1={260} />
    <Figura pose={pose} x={500} chao={1300} s={1.18} rim={Math.min(1, 0.25 + luz * 0.8)} />
  </g>
);

const Cena2: React.FC<{ t: number }> = ({ t }) => {
  const k = t - 4;
  const luz = lin(k, 0, 10, 1.0, 0.28);
  const pose = misturar(POSES.orando, POSES.abatido, lin(k, 4.5, 7.5, 0, 1));
  const resp = Math.sin(k * 1.6) * 0.012;
  return (
    <>
      <Ajoelhado t={t} luz={luz} pose={{ ...pose, tronco: pose.tronco + resp * 60 }} zoom={lin(k, 0, 10, 1.0, 1.08, Easing.linear)} />
      <Poeira t={t} i={0.35 + luz * 0.5} />
    </>
  );
};

const duna = (y: number, amp: number, f: number, fase: number) => {
  let d = `M0,${H} L0,${y}`;
  for (let x = 0; x <= W; x += 30) d += ` L${x},${(y - amp * Math.sin(x * f + fase) - amp * 0.4 * Math.sin(x * f * 2.3 + fase * 1.7)).toFixed(1)}`;
  return d + ` L${W},${H} Z`;
};

const Poco: React.FC<{ x: number; chao: number }> = ({ x, chao }) => {
  const els = (
    <g>
      <rect x={x - 95} y={chao - 120} width={190} height={120} rx={10} fill="#000" />
      <ellipse cx={x} cy={chao - 120} rx={105} ry={22} fill="#000" />
      <path d={`M${x - 85},${chao - 120} L${x - 85},${chao - 250} M${x + 85},${chao - 120} L${x + 85},${chao - 250} M${x - 100},${chao - 250} L${x + 100},${chao - 250}`} stroke="#000" strokeWidth={16} strokeLinecap="round" />
    </g>
  );
  return (
    <>
      <g filter="url(#rim)" opacity={0.85}>
        {els}
      </g>
      {els}
    </>
  );
};

const Cena3: React.FC<{ t: number }> = ({ t }) => {
  const k = t - 14;
  const CH = 1290;
  const POCO = 400;
  // José sobe do poço (puxado)
  const sobe = lin(k, 0.4, 2.4, 0, 1);
  // caravana atravessa da direita para a esquerda
  const v = 250;
  const cx0 = 1150 - v * Math.max(0, k - 0.6);
  const camelos = [0, 230].map((o) => cx0 + o);
  const caudaX = camelos[1] + 170;
  const tPega = 0.6 + (1150 + 230 + 170 - POCO - 40) / v; // instante em que a cauda passa pelo poço
  const pegou = lin(k, tPega - 0.9, tPega, 0, 1);
  const jx = interpolate(pegou, [0, 1], [POCO + 60, caudaX]);
  const andando = pegou > 0.02;
  const fase = (t * v) / 75;
  const pan = lin(k, 0, 8, 0, -40, Easing.linear);
  return (
    <>
      <rect width={W} height={H} fill="url(#ceuDeserto)" />
      <circle cx={760} cy={1150} r={120} fill="url(#explosao)" opacity={0.5} />
      <g transform={`translate(${pan * 0.3},0)`}>
        <path d={duna(1180, 40, 0.004, 1)} fill="#0A0806" />
        <path d={duna(1235, 34, 0.006, 3)} fill="#060504" />
      </g>
      <Fumaca t={t} i={0.5} cor="#7A5A2A" />
      <g transform={`translate(${pan},0)`}>
        <path d={duna(1290, 18, 0.005, 5)} fill="#030303" />
        <rect x={-100} y={CH} width={W + 200} height={H - CH} fill="#030303" />
        <rect x={-100} y={CH - 2} width={W + 200} height={3} fill={OURO} opacity={0.18} filter="url(#blur6)" />
        {/* caravana ao fundo, na crista da duna */}
        {camelos.map((x, i) => (
          <Camelo key={i} x={x} chao={CH - 70} fase={fase + i * 1.3} s={0.62} dir={-1} rim={0.7} cavaleiro />
        ))}
        {andando && (
          <path d={`M${jx - 20},${CH - 200} Q${(jx + camelos[1]) / 2},${CH - 150} ${camelos[1] + 80},${CH - 230}`} stroke="#000" strokeWidth={4} fill="none" opacity={pegou} />
        )}
        {/* irmãos em volta do poço */}
        <Figura pose={POSES.apontando} x={POCO - 210} chao={CH} s={0.82} dir={1} rim={0.85} />
        <Figura pose={misturar(POSES.de_pe, POSES.maos_cima, sobe * (1 - pegou))} x={POCO + 170} chao={CH} s={0.84} dir={-1} rim={0.85} />
        <Figura pose={POSES.cruzado} x={POCO + 330} chao={CH + 6} s={0.8} dir={-1} rim={0.75} />
        {/* José: sai do poço, depois é levado pela caravana */}
        {!andando ? (
          <Figura pose={POSES.maos_cima} x={POCO} chao={CH - 30 + (1 - sobe) * 330} s={0.78} dir={1} rim={0.9} />
        ) : (
          <Figura pose={caminhada(fase, true)} x={jx} chao={interpolate(pegou, [0, 1], [CH - 30, CH - 70])} s={interpolate(pegou, [0, 1], [0.78, 0.6])} dir={-1} rim={0.9} />
        )}
        <Poco x={POCO} chao={CH + 8} />
      </g>
      <Poeira t={t} i={0.55} />
    </>
  );
};

const PAREDE_PEDRAS = (() => {
  const r = rng(3);
  const out: { x: number; y: number; w: number }[] = [];
  for (let y = 120; y < 1300; y += 95) {
    let x = -r() * 120;
    while (x < W) {
      const w = 140 + r() * 120;
      out.push({ x, y, w });
      x += w;
    }
  }
  return out;
})();

const Tracos: React.FC<{ n: number }> = ({ n }) => {
  const els: React.ReactNode[] = [];
  const r = rng(11);
  for (let i = 0; i < n; i++) {
    const g = Math.floor(i / 5);
    const m = i % 5;
    const gx = 90 + (g % 6) * 82;
    const gy = 560 + Math.floor(g / 6) * 92;
    const j = (r() - 0.5) * 6;
    els.push(
      m < 4 ? (
        <line key={i} x1={gx + m * 13 + j} y1={gy} x2={gx + m * 13 - j} y2={gy + 58} stroke="#E2CFA6" strokeWidth={7} strokeLinecap="round" opacity={0.75} />
      ) : (
        <line key={i} x1={gx - 8} y1={gy + 48} x2={gx + 52} y2={gy + 8} stroke="#E2CFA6" strokeWidth={7} strokeLinecap="round" opacity={0.75} />
      ),
    );
  }
  return <g>{els}</g>;
};

const Prisao: React.FC<{ t: number; abre: number; luzExtra: number }> = ({ t, abre, luzExtra }) => {
  const CH = 1290;
  const k = t - 22;
  const n = Math.floor(interpolate(k, [0.3, 7.6], [1, 150], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) }));
  const barras = Array.from({ length: 10 }, (_, i) => -40 + i * 128);
  const sobe = -abre * 1500;
  return (
    <>
      <rect width={W} height={H} fill="#100D0B" />
      {PAREDE_PEDRAS.map((p, i) => (
        <rect key={i} x={p.x + 3} y={p.y + 3} width={p.w - 6} height={89} rx={6} fill="#17130F" />
      ))}
      <Tracos n={n} />
      {/* janela alta */}
      <rect x={740} y={400} width={150} height={110} fill={OURO_CLARO} opacity={0.9} />
      <rect x={740} y={400} width={150} height={110} fill={OURO_CLARO} filter="url(#blur18)" />
      {[778, 815, 852].map((x) => (
        <rect key={x} x={x - 5} y={400} width={10} height={110} fill="#000" />
      ))}
      <Fumaca t={t} i={0.6} />
      <Chao y={CH} brilho={0.6} />
      <g style={{ mixBlendMode: "screen" }} opacity={(0.85 + 0.08 * Math.sin(t * 3)) * (1 + luzExtra)}>
        <polygon points={`740,400 890,510 700,${CH + 30} 250,${CH + 30}`} fill="url(#feixe)" filter="url(#blur18)" />
        <ellipse cx={470} cy={CH + 10} rx={260} ry={40} fill="url(#poca)" />
      </g>
      <Figura pose={{ ...POSES.sentado, cabeca: POSES.sentado.cabeca + Math.sin(k * 1.2) * 3 }} x={440} chao={CH} s={1.08} rim={0.9} />
      {/* grades em primeiro plano */}
      <g transform={`translate(0,${sobe})`}>
        <g filter="url(#rim)" opacity={0.7}>
          {barras.map((x) => (
            <rect key={x} x={x} y={-40} width={26} height={H + 80} fill="#000" />
          ))}
          <rect x={-20} y={560} width={W + 40} height={30} fill="#000" />
          <rect x={-20} y={1500} width={W + 40} height={30} fill="#000" />
        </g>
        {barras.map((x) => (
          <rect key={x} x={x} y={-40} width={26} height={H + 80} fill="#000" />
        ))}
        <rect x={-20} y={560} width={W + 40} height={30} fill="#000" />
        <rect x={-20} y={1500} width={W + 40} height={30} fill="#000" />
      </g>
      <Poeira t={t} i={0.5} />
    </>
  );
};

const Coluna: React.FC<{ x: number; topo: number; base: number; l?: number }> = ({ x, topo, base, l = 66 }) => (
  <g>
    <rect x={x - l / 2} y={topo + 40} width={l} height={base - topo - 40} fill="#000" />
    <path d={`M${x - l / 2},${topo + 44} L${x - l * 0.95},${topo} L${x + l * 0.95},${topo} L${x + l / 2},${topo + 44} Z`} fill="#000" />
    <rect x={x - l * 0.7} y={base - 20} width={l * 1.4} height={20} fill="#000" />
  </g>
);

const Palacio: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  // k = segundos desde o flash
  const cam = lin(k, 0.2, T_PALACIO - T_FLASH + 0.3, -620, 0, Easing.bezier(0.33, 0, 0.2, 1));
  const CH = 1300;
  const expl = lin(k, 0, 1.2, 0.4, 1) * (1 + 0.05 * Math.sin(t * 4));
  const raios = Array.from({ length: 14 }, (_, i) => i * (360 / 14) + t * 6);
  const pose = misturar(POSES.de_pe, POSES.bracos_abertos, lin(k, 0.8, 2.6, 0, 1));
  const predio = (
    <g>
      {/* pirâmides ao fundo */}
      <polygon points={`-140,1180 170,820 480,1180`} fill="#0B0805" />
      <polygon points={`640,1180 930,850 1220,1180`} fill="#0B0805" />
      <polygon points={`820,1180 1000,960 1180,1180`} fill="#080604" />
    </g>
  );
  const fachada = (
    <g>
      <rect x={60} y={760} width={960} height={70} fill="#000" />
      <rect x={30} y={735} width={1020} height={34} fill="#000" />
      {[150, 300, 450, 630, 780, 930].map((x) => (
        <Coluna key={x} x={x} topo={830} base={CH - 60} />
      ))}
      <rect x={20} y={CH - 60} width={1040} height={20} fill="#000" />
      <rect x={-20} y={CH - 40} width={1120} height={20} fill="#000" />
      <rect x={-60} y={CH - 20} width={1200} height={20} fill="#000" />
      <rect x={-100} y={CH} width={1280} height={H} fill="#000" />
    </g>
  );
  return (
    <g transform={`translate(0,${cam})`}>
      <rect y={-700} width={W} height={H + 1400} fill="url(#ceuPalacio)" />
      <rect y={-700} width={W} height={700} fill="#070604" />
      <g filter="url(#rim)" opacity={0.6}>
        {predio}
      </g>
      {predio}
      <Fumaca t={t} i={0.6} cor="#9A7A3E" />
      {/* explosão de luz atrás de José */}
      <g style={{ mixBlendMode: "screen" }} opacity={expl}>
        {raios.map((a, i) => (
          <polygon
            key={i}
            points={`540,1000 ${540 + Math.cos(((a - 2.2) * Math.PI) / 180) * 1400},${1000 + Math.sin(((a - 2.2) * Math.PI) / 180) * 1400} ${540 + Math.cos(((a + 2.2) * Math.PI) / 180) * 1400},${1000 + Math.sin(((a + 2.2) * Math.PI) / 180) * 1400}`}
            fill={OURO}
            opacity={0.16 + 0.08 * Math.sin(t * 2 + i)}
            filter="url(#blur6)"
          />
        ))}
        <circle cx={540} cy={1010} r={520} fill="url(#explosao)" />
      </g>
      <g filter="url(#rim)" opacity={0.75}>
        {fachada}
      </g>
      {fachada}
      <Figura pose={pose} x={540} chao={CH} s={0.7} rim={1} />
    </g>
  );
};

const Cena45: React.FC<{ t: number }> = ({ t }) => {
  if (t < T_FLASH + 0.35) {
    const abre = lin(t, T_FLASH - 0.15, T_FLASH + 0.35, 0, 0.35, Easing.in(Easing.quad));
    const luz = lin(t, T_FLASH - 0.6, T_FLASH + 0.3, 0, 2.5);
    return <Prisao t={t} abre={abre} luzExtra={luz} />;
  }
  return (
    <>
      <Palacio t={t} k={t - T_FLASH} />
      <Poeira t={t} i={1} />
    </>
  );
};

const VERSOS = ["Vocês planejaram", "o mal contra mim,", "mas Deus o tornou", "em bem."];
const daCena = (c: number) => PALAVRAS.filter((p) => p.cena === c);
const VERSO_EM = [0, 2, 6, 10].map((i, k) => daCena(6)[i]?.t ?? 38.5 + k * 1.5); // Vocês · o mal · mas Deus · em bem
const T_REF = quando("Gênesis")?.t ?? 43.6;

const Cena6: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Fumaca t={t} i={1.3} />
    <Feixe x={540} base={1500} i={0.38} t={t} l0={120} l1={520} />
    <Poeira t={t} i={0.9} />
    <foreignObject x={0} y={0} width={W} height={H}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        {VERSOS.map((v, i) => {
          const k = t - VERSO_EM[i] + 0.15;
          const o = lin(k, 0, 0.7, 0, 1);
          return (
            <div
              key={i}
              style={{
                fontFamily: "'Cormorant Garamond', Georgia, serif",
                fontWeight: 600,
                fontSize: 104,
                lineHeight: 1.12,
                color: OURO_CLARO,
                opacity: o,
                transform: `translateY(${(1 - o) * 26}px)`,
                filter: `blur(${(1 - o) * 10}px)`,
                textShadow: `0 0 28px rgba(212,162,76,0.55), 0 0 6px rgba(212,162,76,0.6)`,
              }}
            >
              {v}
            </div>
          );
        })}
        <div style={{ height: 50 }} />
        <div
          style={{
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            fontWeight: 600,
            fontSize: 52,
            letterSpacing: 8,
            color: BRANCO,
            opacity: lin(t - T_REF, 0, 0.8, 0, 0.9),
            textTransform: "uppercase",
          }}
        >
          — Gênesis 50:20
        </div>
      </div>
    </foreignObject>
  </>
);

const Cena7: React.FC<{ t: number }> = ({ t }) => {
  const k = t - CENAS[6];
  const luz = lin(k, 0, 3.5, 0.55, 1.45);
  const levanta = lin(k, 1.6, 5.4, 0, 1, Easing.bezier(0.4, 0, 0.3, 1));
  const base = misturar(POSES.orando, POSES.de_pe, levanta);
  const pose = misturar(base, POSES.erguendo, lin(k, 4.8, 6.6, 0, 1));
  return (
    <>
      <Ajoelhado t={t} luz={luz} pose={pose} zoom={lin(k, 0, 7.4, 1.04, 0.98, Easing.linear)} />
      <Poeira t={t} i={0.6 + luz * 0.4} />
    </>
  );
};

/* ---------- legenda palavra a palavra ---------- */

type Pagina = Palavra[];
const PAGINAS: Pagina[] = (() => {
  const out: Pagina[] = [];
  let cur: Pagina = [];
  const ws = PALAVRAS.filter((p) => p.cena !== 6);
  ws.forEach((p, i) => {
    cur.push(p);
    const prox = ws[i + 1];
    const fimFrase = /[.,:!?…]$/.test(p.w);
    const dentroOuro = p.ouro && prox?.ouro && prox.cena === p.cena;
    const chars = cur.map((c) => c.w).join(" ").length;
    if (!prox || prox.cena !== p.cena || fimFrase || (!dentroOuro && (cur.length >= 3 || chars >= 15))) {
      out.push(cur);
      cur = [];
    }
  });
  return out;
})();

const Legenda: React.FC<{ t: number }> = ({ t }) => {
  const i = PAGINAS.findIndex((pg, k) => t >= pg[0].t - 0.05 && t < (PAGINAS[k + 1] ? Math.min(PAGINAS[k + 1][0].t - 0.05, pg[pg.length - 1].f + 0.9) : pg[pg.length - 1].f + 1.2));
  if (i < 0) return null;
  const pg = PAGINAS[i];
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1330, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 26px" }}>
      {pg.map((p, k) => {
        const d = t - p.t;
        if (d < -0.02) return <span key={k} style={{ visibility: "hidden", fontFamily: "Anton", fontSize: 118 }}>{p.w}</span>;
        const sc = interpolate(d, [0, 0.07, 0.16], [0.55, 1.14, 1], { extrapolateRight: "clamp" });
        const txt = p.w.replace(/[,.:;…]+$/, "").toUpperCase();
        return (
          <span
            key={k}
            style={{
              fontFamily: "Anton, 'Bebas Neue', sans-serif",
              fontSize: 118,
              lineHeight: 1.18,
              color: p.ouro ? OURO : BRANCO,
              transform: `scale(${sc})`,
              display: "inline-block",
              opacity: interpolate(d, [0, 0.06], [0, 1], { extrapolateRight: "clamp" }),
              textShadow: p.ouro ? "0 0 26px rgba(212,162,76,0.65), 0 6px 18px rgba(0,0,0,0.9)" : "0 6px 18px rgba(0,0,0,0.95), 0 0 2px #000",
            }}
          >
            {txt}
          </span>
        );
      })}
    </div>
  );
};

/* ---------- transições ---------- */

const escuro = (t: number, c: number, d = 0.28) => Math.max(0, 1 - Math.abs(t - c) / d);
const Varredura: React.FC<{ t: number; c: number }> = ({ t, c }) => {
  const k = (t - (c - 0.35)) / 0.7;
  if (k < 0 || k > 1) return null;
  const x = -500 + k * (W + 1000);
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }}>
      <defs>
        <linearGradient id="varre" x1="0" x2="1">
          <stop offset="0" stopColor={OURO} stopOpacity="0" />
          <stop offset="0.45" stopColor={OURO_CLARO} stopOpacity="0.95" />
          <stop offset="0.5" stopColor="#FFF6DE" stopOpacity="1" />
          <stop offset="0.55" stopColor={OURO_CLARO} stopOpacity="0.95" />
          <stop offset="1" stopColor={OURO} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`${x - 260},-100 ${x + 260},-100 ${x + 60},${H + 100} ${x - 460},${H + 100}`} fill="url(#varre)" />
    </svg>
  );
};

/* ---------- vídeo ---------- */

export const JoseShort: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const cena = CENAS.findIndex((c, i) => t >= c && t < CENAS[i + 1]);
  let palco: React.ReactNode = null;
  if (cena === 0) palco = <Cena1 t={t} />;
  else if (cena === 1) palco = <Cena2 t={t} />;
  else if (cena === 2) palco = <Cena3 t={t} />;
  else if (cena === 3 || cena === 4) palco = cena === 3 ? <Prisao t={t} abre={0} luzExtra={0} /> : <Cena45 t={t} />;
  else if (cena === 5) palco = <Cena6 t={t} />;
  else palco = <Cena7 t={t} />;

  const preto = Math.max(escuro(t, 4), escuro(t, 22), escuro(t, 38, 0.35), lin(t, 54.4, 55, 0, 1, Easing.linear) * 0);
  const flash = Math.max(0, 1 - Math.abs(t - (T_FLASH + 0.33)) / 0.4) ** 1.6;
  const marca = lin(t, 53.9, 54.5, 0, 1);

  return (
    <AbsoluteFill style={{ background: PRETO }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <Defs />
        <rect width={W} height={H} fill={PRETO} />
        {palco}
        <rect width={W} height={H} fill="url(#vinheta)" />
      </svg>
      <Varredura t={t} c={14} />
      <Varredura t={t} c={CENAS[6]} />
      <AbsoluteFill style={{ background: "#FFD98A", opacity: flash, mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ background: "#000", opacity: preto }} />
      <Legenda t={t} />
      <div
        style={{
          position: "absolute",
          top: 300,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: marca,
          transform: `translateY(${(1 - marca) * 20}px)`,
          fontFamily: "Anton",
          fontSize: 64,
          letterSpacing: 10,
          color: OURO,
          textShadow: "0 0 24px rgba(212,162,76,0.6)",
        }}
      >
        PALAVRA QUE LEVANTA
      </div>
      <Audio src={staticFile("palavra/jose/mix.wav")} />
    </AbsoluteFill>
  );
};
