/**
 * ============================================================================
 *  PALAVRA QUE LEVANTA · "Deus não desistiu de você" · ATO 1 – ABERTURA
 *  1920×1080 · 30 fps · ~50 s · trilha + efeitos (a narração vai em faixa separada)
 * ============================================================================
 *
 *  EXPORTAR EM MP4 (dentro de futexplicando-v3):
 *    npx remotion render Pregacao-Ato1 videos/pregacao_jose/ato1.mp4 --codec=h264 --crf=18 --audio-bitrate=192k
 *    (prévia rápida: acrescente --scale=0.5)
 *
 *  AJUSTES (tudo neste bloco):
 *   - FALA_INICIO: segundo do ato em que a narração começa.
 *   - TEXTO: a narração. *palavra* = dourada na legenda (vale para várias palavras).
 *   - TEMPOS: início de cada palavra (s, contado a partir de FALA_INICIO). Vem da narração-guia;
 *     quando você gravar a sua, rode: python3 tools/tempos_pregacao.py src/pregacao/Ato1.tsx <sua_narracao.wav>
 *     Se apagar TEMPOS (deixar []), a legenda segue o ritmo de WPM palavras por minuto.
 *   - PLANOS: cada plano começa num trecho da fala ("em") ou num segundo (número). A duração é
 *     até o próximo plano; planos com mais de 5,2 s trocam de enquadramento sozinhos.
 *     img = imagem do manifesto public/pregacao/imagens.json · cena = cena em código ·
 *     mov = aproxima | afasta | esq | dir | sobe | desce · corte = funde | flash | seco | preto.
 *   - TITULO_DUR: quanto tempo o título "DEUS NÃO DESISTIU DE VOCÊ" fica na tela no fim.
 * ============================================================================
 */
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { AjoelhadoFeixe, Atmosfera, Barra, Capitulo, FPS, Legenda, Palco, Plano, prepararFala, quando, resolverPlanos, TituloFeixe, VelaAcende } from "./Filme";

/* ============================ LINHA DO TEMPO ============================ */

export const ATO = { numero: 1, titulo: "ABERTURA", inicioNoFilme: 0 };
export const FALA_INICIO = 3.4;
export const WPM = 140;
export const TITULO_DUR = 4.6;

export const TEXTO = `
Talvez você já tenha pensado isso, mesmo sem coragem de falar em voz alta: *Deus desistiu de mim.* Você *orou,* *esperou,* *chorou...* e nada mudou. Talvez você tenha errado tanto que acha que *não tem mais volta.* Ou talvez tenha feito tudo certo e, mesmo assim, a sua vida *desabou.*
Se é isso que você está sentindo, *fica comigo até o final.* Porque hoje eu vou te contar a história de um homem que tinha todos os motivos do mundo para achar que *Deus tinha desistido dele.* E no final, eu vou *orar por você.*
`;

export const TEMPOS: number[] = [0.39, 0.88, 1.10, 1.32, 1.60, 2.12, 2.92, 3.30, 3.54, 3.98, 4.22, 4.48, 4.68, 4.86, 5.94, 6.34, 6.96, 7.16, 8.06, 8.44, 9.94, 11.28, 12.52, 12.70, 13.06, 14.20, 14.60, 14.88, 15.12, 15.48, 15.88, 16.18, 16.42, 16.60, 16.76, 16.86, 17.16, 18.22, 18.48, 18.90, 19.10, 19.46, 19.78, 20.87, 21.32, 21.50, 22.72, 22.86, 23.08, 23.40, 24.59, 24.84, 25.02, 25.26, 25.42, 25.72, 25.86, 27.38, 27.48, 27.96, 28.30, 28.48, 29.64, 29.82, 30.10, 30.24, 30.30, 30.52, 30.76, 31.02, 31.24, 31.46, 31.62, 32.57, 32.78, 33.12, 33.56, 33.82, 34.28, 34.42, 35.51, 35.78, 36.32, 36.46, 36.70, 37.02, 37.68, 38.78, 38.90, 39.08, 40.26, 40.38, 40.56, 40.90, 41.16];

export const PLANOS: Plano[] = [
  { em: 0, cena: "vela" },
  { em: "Talvez", img: "a1_quarto", mov: "aproxima" },
  { em: "mesmo sem", img: "a1_quarto2", mov: "esq" },
  { em: "Deus desistiu", img: "a1_rosto", mov: "aproxima" },
  { em: "Você orou", img: "a1_orando", mov: "afasta" },
  { em: "esperou", img: "a1_janela", mov: "dir" },
  { em: "chorou", img: "a1_choro", mov: "aproxima" },
  { em: "nada mudou", img: "a1_quarto3", mov: "afasta" },
  { em: "Talvez", n: 1, img: "a1_estrada", mov: "aproxima" },
  // cortes rápidos
  { em: "Ou talvez", img: "a1_contas", mov: "aproxima", corte: "flash" },
  { em: "tudo certo", img: "a1_hospital", mov: "aproxima", corte: "flash", brilho: 0.8 },
  { em: "mesmo assim", img: "a1_cadeira", mov: "esq", corte: "flash" },
  { em: "a sua vida", img: "a1_contas2", mov: "aproxima", corte: "flash" },
  { em: "Se é isso", img: "a1_vela2", mov: "aproxima", corte: "preto" },
  { em: "fica comigo", cena: "ajoelhado" },
  { em: "Porque hoje", img: "a1_nuvolone", mov: "esq" },
  { em: "que tinha", img: "a1_maffei", mov: "dir" },
  { em: "para achar", img: "a1_prisao", mov: "sobe" },
  { em: "E no final", img: "a1_orar", mov: "aproxima" },
  { em: "fim", mais: 0.5, cena: "titulo", corte: "preto" },
];

export const AUDIO_TRILHA = "pregacao/ato1_trilha.wav";

/* ======================================================================== */

const FALA = prepararFala(TEXTO, TEMPOS, FALA_INICIO, WPM);
const T_TITULO = quando(FALA, "fim") + 0.5;
export const DURACAO_S = T_TITULO + TITULO_DUR;
export const DURACAO = Math.round(DURACAO_S * FPS);
const PLANOS_R = resolverPlanos(PLANOS, FALA, DURACAO_S);

const CENAS = {
  vela: (t: number, ini: number) => <VelaAcende t={t} ini={ini} img="a1_vela" cx={948} cy={700} />,
  ajoelhado: (t: number, ini: number, fim: number) => <AjoelhadoFeixe t={t} ini={ini} fim={fim} />,
  titulo: (t: number, ini: number, fim: number) => <TituloFeixe t={t} ini={ini} fim={fim + 0.6} linhas={["DEUS NÃO DESISTIU", "DE VOCÊ"]} sub="PALAVRA QUE LEVANTA" />,
};

export const Ato1: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ background: "#0B0B0B" }}>
      <Palco planos={PLANOS_R} t={t} cenas={CENAS} />
      <Atmosfera t={t} fumaca={t < 2.5 ? t / 2.5 : 1} poeira={t < 2.5 ? t / 2.5 : 1} />
      {t < T_TITULO && <Legenda fala={FALA} t={t} />}
      <Capitulo t={t} ini={0.9} dur={2.6} numero={ATO.numero} titulo={ATO.titulo} dy={-250} />
      <Barra t={t} inicio={ATO.inicioNoFilme} />
      <Audio src={staticFile(AUDIO_TRILHA)} />
    </AbsoluteFill>
  );
};
