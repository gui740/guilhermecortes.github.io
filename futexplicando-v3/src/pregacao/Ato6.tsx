/**
 * ============================================================================
 *  PALAVRA QUE LEVANTA · "Deus não desistiu de você" · ATO 6 – ORAÇÃO E CHAMADO
 *  1920×1080 · 30 fps · trilha + efeitos (a narração vai em faixa separada)
 * ============================================================================
 *
 *  EXPORTAR EM MP4 (dentro de futexplicando-v3):
 *    npx remotion render Pregacao-Ato6 videos/pregacao_jose/ato6.mp4 --codec=h264 --crf=18 --audio-bitrate=192k
 *
 *  AJUSTES (tudo neste bloco) — mesmas regras do Ato 1:
 *   - FALA_INICIO: segundo do ato em que a narração começa (antes disso, o título do capítulo).
 *   - TEXTO: a narração. *palavra* = dourada na legenda.
 *   - TEMPOS: início de cada palavra (s, a partir de FALA_INICIO). Para a sua gravação:
 *       python3 tools/tempos_pregacao.py src/pregacao/Ato6.tsx <sua_narracao.wav>
 *   - PLANOS: cada plano começa num trecho da fala ("em") ou num segundo (número).
 *     img = imagem do manifesto · cena = cena em código · mov = movimento · corte = transição.
 *   - CAUDA: segundos depois do fim da fala até o ato terminar.
 * ============================================================================
 */
import React from "react";
import { Audio, staticFile, useCurrentFrame } from "remotion";
import { AtoPadrao, FPS, Plano, prepararFala, quando, resolverPlanos } from "./Filme";
import { QuartoLevanta, TelaFinal } from "./Cenas";

/* ============================ LINHA DO TEMPO ============================ */

export const ATO = { numero: 6, titulo: "ORAÇÃO E CHAMADO", inicioNoFilme: 375.47 };
export const FALA_INICIO = 4.2;
export const WPM = 140;
export const CAUDA = 5.0;
/** A partir deste trecho entra a tela final (pedido de comentário + logo) e a legenda some. */
export const TELA_FINAL_EM = "escreve nos";

export const TEXTO = `
Fecha os olhos comigo, onde você estiver. Senhor, eu te apresento a vida de quem está assistindo agora. Tu conheces cada *lágrima* e cada oração que parece sem resposta. Assim como estiveste com José no *poço,* na *prisão* e no *palácio,* está com essa pessoa agora. Tira ela do lugar do *esquecimento.* *Restaura* o que foi perdido, *cura as feridas* da traição e faz ela lembrar que Tu *nunca desististe dela.* Em nome de Jesus, *amém.*
Se você recebeu essa palavra, escreve nos comentários: *"Deus não desistiu de mim."* Eu quero ler o seu comentário. E manda esse vídeo para alguém que está achando que Deus desistiu dela. Se inscreve no canal, porque toda semana tem uma palavra nova pra você *não desistir.* *Palavra que Levanta.*
`;

export const TEMPOS: number[] = [0.00, 0.64, 0.82, 1.04, 1.48, 1.74, 2.12, 3.98, 4.36, 4.42, 4.56, 5.04, 5.20, 5.40, 5.64, 5.82, 6.10, 6.58, 7.94, 8.16, 8.70, 9.02, 9.69, 9.94, 10.18, 10.68, 10.96, 11.20, 11.42, 13.28, 13.56, 13.84, 14.40, 14.68, 15.00, 15.30, 16.32, 16.50, 16.92, 17.02, 17.22, 19.02, 19.18, 19.40, 19.60, 20.00, 21.68, 21.88, 22.14, 22.30, 22.64, 22.84, 24.62, 25.02, 25.16, 25.24, 25.48, 27.12, 27.34, 27.56, 27.94, 28.18, 29.60, 29.76, 30.10, 30.32, 30.78, 30.94, 31.22, 31.52, 32.14, 33.64, 33.78, 34.06, 34.26, 36.12, 38.50, 38.62, 39.02, 39.46, 39.58, 41.26, 41.48, 41.64, 43.30, 43.58, 43.94, 44.36, 44.56, 45.74, 45.90, 46.12, 46.34, 46.52, 46.66, 48.20, 48.32, 48.50, 48.70, 49.00, 49.18, 49.44, 49.66, 49.82, 50.16, 50.34, 50.56, 51.00, 52.30, 52.48, 52.82, 52.92, 54.02, 54.36, 54.66, 55.75, 55.96, 56.14, 56.48, 56.80, 57.02, 57.24, 57.46, 59.30, 59.35, 59.60];

export const PLANOS: Plano[] = [
  { em: 0, cena: "levanta" },
  { em: "Tu conheces", img: "a6_mao_luz", mov: "aproxima" },
  { em: "Assim como", img: "a2_poco", mov: "aproxima" },
  { em: "na prisão", img: "a3_cela", mov: "afasta" },
  { em: "e no palácio", img: "a3_palacio", mov: "aproxima", brilho: 1.15 },
  { em: "está com essa", img: "a6_adorando", mov: "aproxima" },
  { em: "Tira ela", img: "a6_igreja", mov: "dir" },
  { em: "Restaura", img: "a6_mao_janela", mov: "aproxima" },
  { em: "e faz ela", img: "a6_rosacea", mov: "afasta" },
  { em: "Em nome", img: "a6_horizonte", mov: "aproxima", brilho: 1.1 },
  { em: "Se você recebeu", img: "a6_igreja2", mov: "aproxima" },
  { em: "escreve nos", cena: "final", corte: "preto" },
];

export const AUDIO_TRILHA = "pregacao/ato6_trilha.wav";

/* ======================================================================== */

const FALA = prepararFala(TEXTO, TEMPOS, FALA_INICIO, WPM);
export const DURACAO_S = quando(FALA, "fim") + CAUDA;
export const DURACAO = Math.round(DURACAO_S * FPS);
const PLANOS_R = resolverPlanos(PLANOS, FALA, DURACAO_S);

const CENAS = {
  levanta: (t: number, ini: number, fim: number) => <QuartoLevanta t={t} ini={ini} fim={fim} />,
  final: (t: number, ini: number, fim: number) => <TelaFinal t={t} ini={ini} fim={fim} />,
};

export const Ato6: React.FC = () => {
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
      semLegenda={[[quando(FALA, TELA_FINAL_EM) - 0.2, 999]]}
      trilha={<Audio src={staticFile(AUDIO_TRILHA)} />}
    />
  );
};
