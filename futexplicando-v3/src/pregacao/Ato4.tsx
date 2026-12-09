/**
 * ============================================================================
 *  PALAVRA QUE LEVANTA · "Deus não desistiu de você" · ATO 4 – O DIA EM QUE DEUS DECIDIU
 *  1920×1080 · 30 fps · trilha + efeitos (a narração vai em faixa separada)
 * ============================================================================
 *
 *  EXPORTAR EM MP4 (dentro de futexplicando-v3):
 *    npx remotion render Pregacao-Ato4 videos/pregacao_jose/ato4.mp4 --codec=h264 --crf=18 --audio-bitrate=192k
 *
 *  AJUSTES (tudo neste bloco) — mesmas regras do Ato 1:
 *   - FALA_INICIO: segundo do ato em que a narração começa (antes disso, o título do capítulo).
 *   - TEXTO: a narração. *palavra* = dourada na legenda.
 *   - TEMPOS: início de cada palavra (s, a partir de FALA_INICIO). Para a sua gravação:
 *       python3 tools/tempos_pregacao.py src/pregacao/Ato4.tsx <sua_narracao.wav>
 *   - PLANOS: cada plano começa num trecho da fala ("em") ou num segundo (número).
 *     img = imagem do manifesto · cena = cena em código · mov = movimento · corte = transição.
 *   - CAUDA: segundos depois do fim da fala até o ato terminar.
 * ============================================================================
 */
import React from "react";
import { Audio, staticFile, useCurrentFrame } from "remotion";
import { AtoPadrao, FPS, Plano, prepararFala, quando, resolverPlanos } from "./Filme";
import { AbracoLuz, CelaAbre, Curvam, JoseChora, SonhoFarao } from "./Cenas";

/* ============================ LINHA DO TEMPO ============================ */

export const ATO = { numero: 4, titulo: "O DIA EM QUE DEUS DECIDIU", inicioNoFilme: 210.33 };
export const FALA_INICIO = 4.0;
export const WPM = 140;
export const CAUDA = 4.5;
/** O último parágrafo do TEXTO é o versículo: aparece em tela cheia (sem legenda). */
export const VERSICULO = { primeira: "Vocês planejaram", texto: "Vocês planejaram o mal contra mim, mas Deus o tornou em bem.", referencia: "GÊNESIS 50:20" };

export const TEXTO = `
Uma noite, o *faraó* teve dois sonhos que ninguém conseguia explicar. E de repente o copeiro *lembrou:* "Tem um hebreu na prisão..." Naquele *mesmo dia,* José foi tirado da cela, fizeram a barba dele, trocaram a roupa e o levaram diante do *homem mais poderoso do mundo.*
José explicou: viriam *sete anos de fartura* e *sete anos de fome.* E o faraó disse: "Não existe ninguém tão *sábio* quanto você." Colocou o *anel* no dedo dele e o fez *governador de todo o Egito.* Treze anos depois de ser vendido, José saiu da prisão *direto para o palácio.* Não foi um degrau de cada vez. *Foi num dia só.*
Veio a fome, e adivinha quem apareceu pedindo comida? *Os irmãos.* Eles se *curvaram* diante de José sem saber quem ele era. O sonho estava *se cumprindo.* José podia se vingar. Mas ele *chorou,* se revelou e *abraçou* cada um deles. E disse a frase que resume toda a história:
"Vocês planejaram o mal contra mim, mas Deus o tornou em bem."
`;

export const TEMPOS: number[] = [0.13, 0.36, 1.22, 1.40, 1.68, 2.04, 2.40, 3.10, 3.28, 3.74, 4.30, 5.48, 5.68, 5.78, 6.50, 6.68, 6.92, 7.82, 8.02, 8.24, 8.50, 8.72, 9.84, 10.34, 10.66, 11.42, 11.52, 11.78, 12.28, 12.52, 13.28, 13.56, 13.74, 14.08, 14.72, 15.10, 15.26, 15.74, 15.90, 16.10, 16.56, 16.84, 17.06, 17.36, 17.78, 18.28, 18.48, 19.50, 19.74, 20.66, 21.08, 21.54, 21.74, 22.00, 22.70, 22.94, 23.34, 23.54, 23.78, 24.47, 24.68, 24.84, 25.14, 25.86, 26.06, 26.42, 26.92, 27.22, 27.54, 27.82, 28.71, 29.24, 29.40, 29.60, 29.74, 30.06, 30.28, 30.68, 30.82, 31.06, 31.86, 32.26, 32.46, 32.64, 33.80, 34.18, 34.46, 34.86, 35.06, 35.26, 36.28, 36.34, 36.72, 36.90, 37.34, 37.92, 38.08, 38.24, 39.16, 39.32, 39.54, 39.74, 40.10, 40.28, 40.50, 41.16, 41.26, 41.56, 41.88, 42.92, 43.18, 43.38, 43.85, 44.12, 44.50, 44.74, 45.26, 45.68, 46.50, 46.78, 47.90, 48.10, 48.38, 49.00, 49.30, 49.58, 49.78, 50.14, 50.52, 50.70, 50.98, 51.60, 51.84, 52.16, 52.42, 52.64, 53.64, 54.06, 54.50, 54.68, 55.62, 55.74, 55.94, 56.72, 56.96, 57.52, 57.82, 58.38, 58.72, 58.92, 59.90, 60.04, 60.22, 60.46, 60.68, 61.02, 61.41, 61.74, 61.92, 64.54, 64.84, 65.56, 65.72, 65.88, 66.20, 67.22, 67.36, 68.05, 68.36, 68.64, 68.80];

export const PLANOS: Plano[] = [
  { em: 0, img: "a4_colunas", mov: "aproxima" },
  { em: "Uma noite", img: "a4_farao", mov: "aproxima" },
  { em: "teve dois sonhos", cena: "sonho" },
  { em: "E de repente", img: "a3_ivanov", mov: "esq" },
  { em: "Naquele mesmo", cena: "cela", corte: "seco" },
  { em: "e o levaram", img: "a4_cornelius_farao", mov: "aproxima" },
  { em: "José explicou", img: "a4_poussin", mov: "dir" },
  { em: "sete anos de fartura", img: "a4_trigo", mov: "aproxima" },
  { em: "e sete anos de fome", img: "a4_seca", mov: "afasta", corte: "flash" },
  { em: "E o faraó", img: "a4_farao", mov: "esq" },
  { em: "Colocou o anel", img: "a4_anel", mov: "aproxima", corte: "flash" },
  { em: "governador", img: "a4_almatadema", mov: "dir" },
  { em: "Treze anos", cena: "multidao" },
  { em: "Não foi", img: "a4_tissot_egito", mov: "aproxima" },
  { em: "Foi num dia", img: "a3_palacio", mov: "aproxima", corte: "flash", brilho: 1.25 },
  { em: "Veio a fome", img: "a4_seca2", mov: "aproxima", corte: "preto" },
  { em: "Os irmãos", cena: "irmaos" },
  { em: "O sonho estava", img: "a2_tissot_sonho", mov: "aproxima" },
  { em: "José podia", img: "a4_bouchet", mov: "esq" },
  { em: "Mas ele chorou", cena: "chora" },
  { em: "e abraçou", cena: "abraco" },
  { em: "E disse a frase", img: "a4_cornelius_revela", mov: "aproxima" },
  { em: "Vocês planejaram", img: "a4_cornelius_abraco", mov: "aproxima" },
];

export const AUDIO_TRILHA = "pregacao/ato4_trilha.wav";

/* ======================================================================== */

const FALA = prepararFala(TEXTO, TEMPOS, FALA_INICIO, WPM);
const T_VERSO = quando(FALA, VERSICULO.primeira);
export const DURACAO_S = quando(FALA, "fim") + CAUDA;
export const DURACAO = Math.round(DURACAO_S * FPS);
const PLANOS_R = resolverPlanos(PLANOS, FALA, DURACAO_S);

const CENAS = {
  sonho: (t: number, ini: number, fim: number) => <SonhoFarao t={t} ini={ini} fim={fim} />,
  cela: (t: number, ini: number, fim: number) => <CelaAbre t={t} ini={ini} fim={fim} />,
  multidao: (t: number, ini: number, fim: number) => <Curvam t={t} ini={ini} fim={fim} />,
  irmaos: (t: number, ini: number, fim: number) => <Curvam t={t} ini={ini} fim={fim} irmaos />,
  chora: (t: number, ini: number, fim: number) => <JoseChora t={t} ini={ini} fim={fim} />,
  abraco: (t: number, ini: number, fim: number) => <AbracoLuz t={t} ini={ini} fim={fim} />,
};

export const Ato4: React.FC = () => {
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
      versiculos={[{ ini: T_VERSO - 0.3, fim: DURACAO_S - 0.6, texto: VERSICULO.texto, referencia: VERSICULO.referencia }]}
      trilha={<Audio src={staticFile(AUDIO_TRILHA)} />}
    />
  );
};
