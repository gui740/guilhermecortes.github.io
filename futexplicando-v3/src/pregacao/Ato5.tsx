/**
 * ============================================================================
 *  PALAVRA QUE LEVANTA · "Deus não desistiu de você" · ATO 5 – DEUS NÃO DESISTIU DE VOCÊ
 *  1920×1080 · 30 fps · trilha + efeitos (a narração vai em faixa separada)
 * ============================================================================
 *
 *  EXPORTAR EM MP4 (dentro de futexplicando-v3):
 *    npx remotion render Pregacao-Ato5 videos/pregacao_jose/ato5.mp4 --codec=h264 --crf=18 --audio-bitrate=192k
 *
 *  AJUSTES (tudo neste bloco) — mesmas regras do Ato 1:
 *   - FALA_INICIO: segundo do ato em que a narração começa (antes disso, o título do capítulo).
 *   - TEXTO: a narração. *palavra* = dourada na legenda.
 *   - TEMPOS: início de cada palavra (s, a partir de FALA_INICIO). Para a sua gravação:
 *       python3 tools/tempos_pregacao.py src/pregacao/Ato5.tsx <sua_narracao.wav>
 *   - PLANOS: cada plano começa num trecho da fala ("em") ou num segundo (número).
 *     img = imagem do manifesto · cena = cena em código · mov = movimento · corte = transição.
 *   - CAUDA: segundos depois do fim da fala até o ato terminar.
 * ============================================================================
 */
import React from "react";
import { Audio, staticFile, useCurrentFrame } from "remotion";
import { AtoPadrao, FPS, Plano, prepararFala, quando, resolverPlanos } from "./Filme";
import { TituloFeixe } from "./Filme";
import { RiscosParede, Verdade } from "./Cenas";

/* ============================ LINHA DO TEMPO ============================ */

export const ATO = { numero: 5, titulo: "DEUS NÃO DESISTIU DE VOCÊ", inicioNoFilme: 288.23 };
export const FALA_INICIO = 4.0;
export const WPM = 140;
export const CAUDA = 4.2;
/** Títulos das três verdades (Anton dourado em tela cheia). */
export const VERDADES = [
  { em: "Primeira", numero: "1.", linhas: ["O POÇO NÃO É O FIM"] },
  { em: "Segunda", numero: "2.", linhas: ["DEUS ESTÁ NOS", "BASTIDORES"] },
  { em: "Terceira", numero: "3.", linhas: ["O SEU DIA", "VAI CHEGAR"] },
];
/** Versículo em tela cheia (do trecho "primeira" até o trecho "depois"). */
export const VERSICULO = { primeira: "Sabemos que", depois: "Então", texto: "Sabemos que todas as coisas cooperam para o bem daqueles que amam a Deus.", referencia: "ROMANOS 8:28" };
export const TITULO_FINAL = ["ELE NÃO DESISTIU", "DE VOCÊ"];

export const TEXTO = `
Agora presta atenção, porque essa parte é *pra você.* Três verdades que essa história *grita.*
Primeira: o *poço não é o fim* da sua história. O poço foi o *caminho* de José até o Egito. Aquilo que tentou te destruir pode ser exatamente o que Deus vai usar para te levar ao *lugar que Ele preparou.*
Segunda: Deus trabalha nos *bastidores.* Em nenhum momento da prisão José viu um milagre. Mas a Bíblia repete: *o Senhor estava com José.* Quando você não vê Deus agindo, não quer dizer que Ele *parou.* Quer dizer que Ele está *organizando* coisas que você ainda não consegue ver.
Terceira: o seu *dia vai chegar.* José esperou *treze anos,* mas bastou *um dia* para tudo mudar. Deus *não se atrasa* e *não esquece.* Ninguém consegue *impedir* o que Ele já decidiu fazer na sua vida.
"Sabemos que todas as coisas cooperam para o bem daqueles que amam a Deus."
Então, se você achou que Deus tinha desistido de você, eu preciso te dizer com toda a certeza: *Ele não desistiu.* Ele está escrevendo o *próximo capítulo.*
`;

export const TEMPOS: number[] = [0.00, 0.46, 0.90, 1.90, 2.18, 2.48, 2.74, 2.86, 3.02, 4.22, 4.56, 5.18, 5.38, 5.62, 5.92, 8.82, 9.72, 9.96, 10.36, 10.70, 11.02, 11.14, 11.26, 11.50, 11.64, 12.64, 12.90, 13.14, 13.36, 13.56, 13.92, 14.22, 14.46, 15.06, 15.32, 16.34, 16.62, 16.80, 17.10, 17.38, 18.04, 18.32, 18.66, 19.38, 19.58, 19.72, 19.94, 20.12, 20.70, 20.88, 21.10, 21.42, 21.54, 21.90, 22.12, 22.40, 25.20, 26.34, 26.72, 27.30, 27.52, 28.75, 28.92, 29.32, 29.80, 29.98, 30.72, 30.77, 31.00, 31.20, 32.08, 32.26, 32.42, 32.66, 33.56, 33.68, 34.18, 34.64, 34.92, 36.06, 36.24, 36.54, 36.78, 36.96, 37.18, 38.02, 38.10, 38.26, 38.58, 38.72, 38.92, 39.70, 39.84, 40.20, 40.34, 40.56, 40.68, 41.38, 41.82, 42.04, 42.32, 42.66, 43.04, 43.32, 46.22, 47.00, 47.28, 47.54, 47.80, 48.02, 49.30, 49.50, 49.96, 50.34, 51.04, 51.32, 51.72, 52.00, 52.22, 52.46, 52.74, 53.86, 54.10, 54.36, 54.60, 55.10, 55.28, 55.58, 56.44, 56.98, 57.48, 58.00, 58.16, 58.24, 58.44, 58.74, 59.10, 59.42, 59.64, 59.80, 62.20, 62.64, 63.00, 63.32, 63.58, 63.86, 64.40, 64.60, 64.76, 64.90, 65.42, 65.64, 65.84, 66.02, 69.23, 69.66, 69.82, 70.18, 70.46, 70.64, 70.84, 71.10, 71.70, 71.92, 72.78, 72.90, 73.20, 73.52, 73.74, 74.12, 74.22, 74.32, 75.38, 75.62, 75.94, 76.92, 77.18, 77.40, 77.94, 78.06, 78.44];

export const PLANOS: Plano[] = [
  { em: 0, img: "a5_sol", mov: "aproxima" },
  { em: "Agora presta", img: "a5_cortina", mov: "aproxima", brilho: 1.8 },
  { em: "Três verdades", img: "a5_vale", mov: "dir" },
  { em: "Primeira", cena: "v0", corte: "preto" },
  { em: "O poço foi", img: "a2_poco", mov: "aproxima" },
  { em: "Aquilo que", img: "a2_caravana", mov: "dir" },
  { em: "para te levar", img: "a5_estrada", mov: "aproxima" },
  { em: "Segunda", cena: "v1", corte: "preto" },
  { em: "Em nenhum", img: "a3_cela", mov: "aproxima" },
  { em: "Mas a Bíblia", img: "a6_igreja", mov: "dir" },
  { em: "Quando você", img: "a5_mao_janela", mov: "aproxima" },
  { em: "Quer dizer que", img: "a5_janela", mov: "afasta" },
  { em: "Terceira", cena: "v2", corte: "preto" },
  { em: "José esperou", cena: "riscos" },
  { em: "mas bastou", img: "a5_estrada3", mov: "aproxima", corte: "flash" },
  { em: "Deus não se", img: "a5_monte", mov: "sobe" },
  { em: "Ninguém consegue", img: "a5_familia", mov: "aproxima" },
  { em: "Sabemos que", img: "a5_sol", mov: "afasta" },
  { em: "Então", img: "a5_estrada2", mov: "aproxima" },
  { em: "Ele não desistiu", img: "a5_vale", mov: "aproxima", brilho: 1.15 },
  { em: "Ele está escrevendo", img: "a5_familia2", mov: "dir" },
  { em: "fim", mais: 0.3, cena: "titulo", corte: "preto" },
];

export const AUDIO_TRILHA = "pregacao/ato5_trilha.wav";

/* ======================================================================== */

const FALA = prepararFala(TEXTO, TEMPOS, FALA_INICIO, WPM);
export const DURACAO_S = quando(FALA, "fim") + CAUDA;
export const DURACAO = Math.round(DURACAO_S * FPS);
const PLANOS_R = resolverPlanos(PLANOS, FALA, DURACAO_S);

const CENAS = {
  v0: (t: number, ini: number, fim: number) => <Verdade t={t} ini={ini} fim={fim} numero={VERDADES[0].numero} linhas={VERDADES[0].linhas} />,
  v1: (t: number, ini: number, fim: number) => <Verdade t={t} ini={ini} fim={fim} numero={VERDADES[1].numero} linhas={VERDADES[1].linhas} />,
  v2: (t: number, ini: number, fim: number) => <Verdade t={t} ini={ini} fim={fim} numero={VERDADES[2].numero} linhas={VERDADES[2].linhas} />,
  riscos: (t: number, ini: number, fim: number) => <RiscosParede t={t} ini={ini} fim={fim} total={65} />,
  titulo: (t: number, ini: number, fim: number) => <TituloFeixe t={t} ini={ini} fim={fim + 0.6} linhas={TITULO_FINAL} sub="PALAVRA QUE LEVANTA" />,
};

export const Ato5: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AtoPadrao
      t={t}
      fala={FALA}
      planos={PLANOS_R}
      cenas={CENAS}
      numero={ATO.numero}
      titulo={ATO.titulo}
      inicioNoFilme={ATO.inicioNoFilme}
      duracao={DURACAO_S}
      versiculos={[{ ini: quando(FALA, VERSICULO.primeira) - 0.3, fim: quando(FALA, VERSICULO.depois) - 0.25, texto: VERSICULO.texto, referencia: VERSICULO.referencia }]}
      semLegenda={VERDADES.map((v) => [quando(FALA, v.em) - 0.1, quando(FALA, v.em) + 3.2] as [number, number]).concat([[quando(FALA, "fim") + 0.2, 999]])}
      trilha={<Audio src={staticFile(AUDIO_TRILHA)} />}
    />
  );
};
