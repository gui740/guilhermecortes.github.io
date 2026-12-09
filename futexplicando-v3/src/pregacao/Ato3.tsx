/**
 * ============================================================================
 *  PALAVRA QUE LEVANTA · "Deus não desistiu de você" · ATO 3 – O FUNDO DO POÇO
 *  1920×1080 · 30 fps · trilha + efeitos (a narração vai em faixa separada)
 * ============================================================================
 *
 *  EXPORTAR EM MP4 (dentro de futexplicando-v3):
 *    npx remotion render Pregacao-Ato3 videos/pregacao_jose/ato3.mp4 --codec=h264 --crf=18 --audio-bitrate=192k
 *
 *  AJUSTES (tudo neste bloco) — mesmas regras do Ato 1:
 *   - FALA_INICIO: segundo do ato em que a narração começa (antes disso, o título do capítulo).
 *   - TEXTO: a narração. *palavra* = dourada na legenda.
 *   - TEMPOS: início de cada palavra (s, a partir de FALA_INICIO). Para a sua gravação:
 *       python3 tools/tempos_pregacao.py src/pregacao/Ato3.tsx <sua_narracao.wav>
 *   - PLANOS: cada plano começa num trecho da fala ("em") ou num segundo (número).
 *     img = imagem do manifesto · cena = cena em código · mov = movimento · corte = transição.
 *   - CAUDA: segundos depois do fim da fala até o ato terminar.
 * ============================================================================
 */
import React from "react";
import { Audio, staticFile, useCurrentFrame } from "remotion";
import { AtoPadrao, FPS, Plano, prepararFala, quando, resolverPlanos } from "./Filme";
import { AjoelhadoFeixe } from "./Filme";
import { CopeiroSai, JoseTrabalha, PortaBate, RiscosParede } from "./Cenas";

/* ============================ LINHA DO TEMPO ============================ */

export const ATO = { numero: 3, titulo: "O FUNDO DO POÇO", inicioNoFilme: 125.40 };
export const FALA_INICIO = 4.0;
export const WPM = 140;
export const CAUDA = 3.0;

export const TEXTO = `
No Egito, José foi comprado por *Potifar,* um oficial do faraó. E aqui está o detalhe: em vez de se revoltar, José trabalhou com *excelência.* A Bíblia diz que *o Senhor estava com José,* e tudo o que ele fazia *prosperava.* Potifar entregou a casa inteira nas mãos dele.
Mas a mulher de Potifar tentou seduzi-lo. José disse *não.* Ele foi *fiel a Deus.* E sabe qual foi a recompensa? Uma *acusação falsa.* José foi jogado na *prisão* por um crime que não cometeu. Pensa nisso: fazer o certo e mesmo assim *perder tudo.* Talvez você saiba exatamente como é.
Mesmo na prisão, José *continuou servindo.* Interpretou o sonho de dois presos, o copeiro e o padeiro do faraó. Disse ao copeiro: "Quando você sair, *lembra de mim."* O copeiro saiu... e *esqueceu.* Um dia, dez dias, um mês... *dois anos.* Dois anos *esquecido* numa cela.
Do lado de fora, parecia que Deus tinha desistido de José. Mas o céu *não estava em silêncio.* Deus estava *preparando o palácio.*
`;

export const TEMPOS: number[] = [0.21, 0.44, 1.60, 1.74, 2.02, 2.46, 2.70, 3.70, 3.90, 4.28, 4.54, 5.52, 5.74, 6.00, 6.14, 6.36, 7.16, 7.40, 7.62, 7.86, 8.04, 9.12, 9.32, 9.88, 10.26, 11.54, 11.72, 12.00, 12.34, 12.48, 12.66, 12.98, 13.48, 13.74, 14.50, 14.70, 15.06, 15.18, 15.28, 15.56, 16.06, 17.50, 18.08, 18.56, 18.72, 18.98, 19.56, 19.76, 20.00, 20.88, 21.20, 21.38, 21.70, 21.90, 22.54, 23.06, 24.34, 24.76, 25.20, 26.14, 26.36, 26.62, 27.00, 27.18, 27.53, 28.14, 28.44, 28.70, 29.02, 29.16, 30.32, 30.58, 31.22, 32.52, 32.70, 32.94, 33.46, 33.66, 34.08, 34.28, 34.54, 34.70, 34.98, 35.20, 36.50, 36.72, 37.62, 37.90, 38.08, 38.60, 38.88, 39.22, 39.58, 40.00, 41.18, 41.58, 41.88, 42.20, 42.88, 43.22, 44.18, 44.60, 44.78, 45.70, 45.92, 46.62, 47.74, 48.32, 48.58, 48.82, 49.06, 49.30, 50.08, 50.28, 50.77, 50.96, 51.14, 51.46, 51.66, 52.84, 53.12, 53.24, 54.24, 54.46, 54.82, 55.68, 55.88, 56.08, 56.90, 57.12, 57.56, 58.39, 58.72, 60.06, 60.26, 61.18, 61.46, 62.52, 62.72, 63.78, 64.04, 65.26, 65.70, 66.02, 66.62, 66.88, 68.12, 68.24, 68.48, 68.74, 69.44, 69.86, 70.04, 70.34, 70.64, 71.24, 71.50, 72.40, 72.66, 72.94, 73.20, 73.70, 73.98, 74.18, 75.50, 75.96, 76.42, 77.10, 77.32];

export const PLANOS: Plano[] = [
  { em: 0, img: "a3_galeria", mov: "aproxima" },
  { em: "No Egito", img: "a3_colunas", mov: "dir" },
  { em: "um oficial", img: "a3_colunas2", mov: "sobe" },
  { em: "E aqui", img: "a3_palacio", mov: "afasta" },
  { em: "José trabalhou", cena: "trabalha" },
  { em: "e tudo", img: "a4_trigo2", mov: "dir" },
  { em: "Potifar entregou", img: "a3_palacio", mov: "aproxima" },
  { em: "Mas a mulher", img: "a3_reni", mov: "esq", corte: "preto" },
  { em: "Ele foi fiel", cena: "fiel" },
  { em: "Uma acusação", img: "a3_porta", mov: "aproxima", corte: "flash" },
  { em: "José foi jogado", cena: "porta", corte: "seco" },
  { em: "por um crime", img: "a3_correntes", mov: "aproxima" },
  { em: "Pensa nisso", img: "a3_corrente", mov: "afasta" },
  { em: "Talvez você", img: "a1_rosto", mov: "aproxima" },
  { em: "Mesmo na prisão", img: "a3_cela", mov: "aproxima", corte: "preto" },
  { em: "Interpretou", img: "a3_ivanov", mov: "dir" },
  { em: "Disse ao copeiro", img: "a3_zanchi", mov: "aproxima" },
  { em: "O copeiro saiu", cena: "copeiro" },
  { em: "Um dia", cena: "riscos" },
  { em: "Dois anos esquecido", img: "a3_cela2", mov: "aproxima" },
  { em: "Do lado", img: "a3_corrente2", mov: "afasta" },
  { em: "Mas o céu", img: "a6_igreja2", mov: "sobe" },
  { em: "Deus estava preparando", img: "a3_palacio", mov: "afasta", brilho: 1.2 },
];

export const AUDIO_TRILHA = "pregacao/ato3_trilha.wav";

/* ======================================================================== */

const FALA = prepararFala(TEXTO, TEMPOS, FALA_INICIO, WPM);
export const DURACAO_S = quando(FALA, "fim") + CAUDA;
export const DURACAO = Math.round(DURACAO_S * FPS);
const PLANOS_R = resolverPlanos(PLANOS, FALA, DURACAO_S);

const CENAS = {
  trabalha: (t: number, ini: number, fim: number) => <JoseTrabalha t={t} ini={ini} fim={fim} />,
  fiel: (t: number, ini: number, fim: number) => <AjoelhadoFeixe t={t} ini={ini} fim={fim} />,
  porta: (t: number, ini: number, fim: number) => <PortaBate t={t} ini={ini} fim={fim} />,
  copeiro: (t: number, ini: number, fim: number) => <CopeiroSai t={t} ini={ini} fim={fim} />,
  riscos: (t: number, ini: number, fim: number) => <RiscosParede t={t} ini={ini} fim={fim} total={64} />,
};

export const Ato3: React.FC = () => {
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
      trilha={<Audio src={staticFile(AUDIO_TRILHA)} />}
    />
  );
};
