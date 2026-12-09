/**
 * ============================================================================
 *  PALAVRA QUE LEVANTA · "Deus não desistiu de você" · ATO 2 – O SONHO
 *  1920×1080 · 30 fps · trilha + efeitos (a narração vai em faixa separada)
 * ============================================================================
 *
 *  EXPORTAR EM MP4 (dentro de futexplicando-v3):
 *    npx remotion render Pregacao-Ato2 videos/pregacao_jose/ato2.mp4 --codec=h264 --crf=18 --audio-bitrate=192k
 *
 *  AJUSTES (tudo neste bloco) — mesmas regras do Ato 1:
 *   - FALA_INICIO: segundo do ato em que a narração começa (antes disso, o título do capítulo).
 *   - TEXTO: a narração. *palavra* = dourada na legenda.
 *   - TEMPOS: início de cada palavra (s, a partir de FALA_INICIO). Para a sua gravação:
 *       python3 tools/tempos_pregacao.py src/pregacao/Ato2.tsx <sua_narracao.wav>
 *   - PLANOS: cada plano começa num trecho da fala ("em") ou num segundo (número).
 *     img = imagem do manifesto · cena = cena em código · mov = movimento · corte = transição.
 *   - CAUDA: segundos depois do fim da fala até o ato terminar.
 * ============================================================================
 */
import React from "react";
import { Audio, staticFile, useCurrentFrame } from "remotion";
import { AtoPadrao, FPS, Plano, prepararFala, quando, resolverPlanos } from "./Filme";
import { CaravanaHorizonte, IrmaosFogo, PocoDeDentro, SonhoEstrelas } from "./Cenas";

/* ============================ LINHA DO TEMPO ============================ */

export const ATO = { numero: 2, titulo: "O SONHO", inicioNoFilme: 50.27 };
export const FALA_INICIO = 4.0;
export const WPM = 140;
export const CAUDA = 2.6;

export const TEXTO = `
José era o filho *preferido* de Jacó. Ganhou do pai uma *túnica colorida,* coisa de príncipe. E Deus deu a ele *sonhos.* Num deles, o *sol,* a *lua* e *onze estrelas* se curvavam diante dele. José era jovem e contou tudo para a família.
Os irmãos *não aguentaram.* A Bíblia diz que eles o *odiavam* e não conseguiam nem falar com ele em paz. Um dia, José foi levar comida para os irmãos no campo. Eles o viram de longe e disseram: "Lá vem o *sonhador."* Arrancaram a túnica dele e o jogaram num *poço vazio.* Depois, enquanto comiam, viram uma caravana passando. E venderam o próprio irmão por *vinte moedas de prata.*
Imagina José *amarrado,* olhando pra trás, vendo a terra dele sumir no horizonte. Ontem ele era o *filho amado.* Hoje era um *escravo.* Se alguém tinha motivo para dizer *"Deus me abandonou"*, era ele.
`;

export const TEMPOS: number[] = [0.23, 0.78, 1.52, 1.74, 2.04, 2.78, 3.02, 4.18, 4.42, 4.64, 4.92, 5.34, 5.80, 6.92, 7.22, 7.54, 8.78, 9.14, 9.44, 9.68, 9.84, 10.14, 11.46, 11.66, 12.74, 12.92, 13.54, 13.66, 14.06, 14.30, 14.68, 15.30, 15.62, 16.32, 16.70, 18.08, 18.32, 18.56, 19.08, 19.48, 19.82, 20.12, 20.32, 20.42, 21.56, 21.90, 22.28, 22.52, 23.84, 24.04, 24.30, 24.68, 24.90, 25.24, 25.62, 26.24, 26.70, 27.06, 27.52, 27.88, 28.24, 28.54, 28.70, 28.92, 30.11, 30.30, 31.30, 31.35, 31.56, 31.90, 32.28, 32.48, 32.66, 32.84, 33.04, 34.22, 34.44, 34.66, 34.84, 35.08, 35.38, 35.88, 36.86, 37.22, 37.50, 37.78, 39.08, 39.78, 39.96, 40.26, 40.58, 41.04, 41.28, 41.64, 41.88, 42.18, 43.40, 44.32, 44.58, 45.60, 45.74, 45.98, 46.44, 47.66, 48.02, 48.50, 48.80, 49.16, 49.58, 49.96, 50.34, 50.82, 51.06, 52.44, 53.02, 53.46, 54.74, 54.94, 55.20, 56.18, 56.28, 56.42, 56.82, 57.12, 57.64, 57.82, 59.19, 59.72, 59.96, 60.18, 60.38, 60.54, 61.76, 62.08, 62.30, 62.58, 63.92, 64.06, 64.38, 64.62, 65.12, 65.38, 65.96, 66.26, 66.60, 67.82, 67.94];

export const PLANOS: Plano[] = [
  { em: 0, img: "a2_tendas", mov: "aproxima" },
  { em: "José era", img: "a2_tenda", mov: "dir" },
  { em: "filho preferido", img: "a2_jaco", mov: "sobe" },
  { em: "Ganhou do pai", img: "a2_pai", mov: "aproxima" },
  { em: "túnica colorida", img: "a2_tecido", mov: "esq" },
  { em: "coisa de príncipe", img: "a2_tecido2", mov: "aproxima" },
  { em: "E Deus deu", img: "a2_tenda_noite", mov: "aproxima" },
  { em: "Num deles", cena: "estrelas" },
  { em: "José era jovem", img: "a2_tissot_sonho", mov: "dir" },
  { em: "Os irmãos", cena: "irmaos", corte: "preto" },
  { em: "não conseguiam", img: "a2_velazquez", mov: "esq" },
  { em: "Um dia", img: "a2_duna", mov: "sobe" },
  { em: "no campo", img: "a2_campo", mov: "aproxima" },
  { em: "Eles o viram", cena: "irmaosLonge" },
  { em: "Arrancaram", img: "a2_colyn", mov: "aproxima", corte: "flash" },
  { em: "e o jogaram", cena: "poco" },
  { em: "Depois", img: "a2_poco2", mov: "esq" },
  { em: "viram uma caravana", img: "a2_caravana", mov: "dir" },
  { em: "E venderam", img: "a2_camelos", mov: "aproxima" },
  { em: "vinte moedas", img: "a2_moedas", mov: "aproxima", corte: "flash" },
  { em: "Imagina", img: "a2_amarrado", mov: "aproxima", corte: "preto" },
  { em: "olhando pra trás", cena: "caravana" },
  { em: "Ontem ele", img: "a2_pai", mov: "afasta" },
  { em: "Hoje era", img: "a2_caravana2", mov: "aproxima", corte: "flash" },
  { em: "Se alguém", img: "a2_poco", mov: "aproxima" },
];

export const AUDIO_TRILHA = "pregacao/ato2_trilha.wav";

/* ======================================================================== */

const FALA = prepararFala(TEXTO, TEMPOS, FALA_INICIO, WPM);
export const DURACAO_S = quando(FALA, "fim") + CAUDA;
export const DURACAO = Math.round(DURACAO_S * FPS);
const PLANOS_R = resolverPlanos(PLANOS, FALA, DURACAO_S);

const CENAS = {
  estrelas: (t: number, ini: number, fim: number) => <SonhoEstrelas t={t} ini={ini} fim={fim} />,
  irmaos: (t: number, ini: number, fim: number) => <IrmaosFogo t={t} ini={ini} fim={fim} />,
  irmaosLonge: (t: number, ini: number, fim: number) => <IrmaosFogo t={t} ini={ini} fim={fim} longe />,
  poco: (t: number, ini: number, fim: number) => <PocoDeDentro t={t} ini={ini} fim={fim} />,
  caravana: (t: number, ini: number, fim: number) => <CaravanaHorizonte t={t} ini={ini} fim={fim} />,
};

export const Ato2: React.FC = () => {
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
