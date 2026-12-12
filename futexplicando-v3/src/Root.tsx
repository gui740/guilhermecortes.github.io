import React from "react";
import { Composition, Still } from "remotion";
import "./estilo/tokens";
import { CenaTeste, Elenco, FichaLusa } from "./estudio/Revisao";
import { ElencoPalmeiras, FichaPal } from "./estudio/RevisaoPalmeiras";
import { Capa, ContatoCena, duracaoTotal, FPS, Historia, Video } from "./motor/Video";
import { TemposCena } from "./motor/tempo";
import lusa from "../historias/lusa2013.json";
import temposLusa from "../videos/lusa2013/tempos.json";
import pal from "../historias/palmeiras1951.json";
import temposPal from "../videos/palmeiras1951/tempos.json";
import queda from "../historias/quedaspfc.json";
import temposQueda from "../videos/quedaspfc/tempos.json";
import { Papillon, PapillonContato, DURACAO as DUR_PAPILLON, FPS as FPS_PAPILLON } from "./papillon/Papillon";
import queda2 from "../historias/quedaspfc2.json";
import temposQueda2 from "../videos/quedaspfc2/tempos.json";
import palmeiras2 from "../historias/palmeiras2.json";
import temposPal2 from "../videos/palmeiras2/tempos.json";
import { CapaJose, JoseShort, DURACAO as DUR_JOSE, FPS as FPS_JOSE } from "./palavra/JoseShort";
import { CapaGigante, GiganteShort, DURACAO as DUR_GIG, FPS as FPS_GIG } from "./palavra/GiganteShort";
import { Ato1, DURACAO as DUR_ATO1 } from "./pregacao/Ato1";
import { SeAlguem, DURACAO as DUR_SEALGUEM } from "./compartilhe/SeAlguem";
import { NaoTemas, DURACAO as DUR_NAOTEMAS } from "./compartilhe/NaoTemas";
import { TresSinais, DURACAO as DUR_SINAIS } from "./compartilhe/TresSinais";
import { Escolhe, DURACAO as DUR_ESCOLHE } from "./compartilhe/Escolhe";
import { Escolhe2, DURACAO as DUR_ESCOLHE2 } from "./compartilhe/Escolhe2";
import { TesteCenas, DUR_TESTE } from "./pregacao/TesteCenas";
import { Ato2, DURACAO as DUR_ATO2 } from "./pregacao/Ato2";
import { Ato3, DURACAO as DUR_ATO3 } from "./pregacao/Ato3";
import { Ato4, DURACAO as DUR_ATO4 } from "./pregacao/Ato4";
import { Ato5, DURACAO as DUR_ATO5 } from "./pregacao/Ato5";
import { Ato6, DURACAO as DUR_ATO6 } from "./pregacao/Ato6";
import { ContatoDoc, Documentario, DocHistoria, duracaoTotal as duracaoDoc, FPS as FPS_DOC } from "./doc/Documentario";

/** Cada história registra: o vídeo, a folha de contato de cada cena e a capa. */
const HISTORIAS: { comp: string; h: Historia & { capa?: { cena: number; plano: number; t: number } }; t: TemposCena[] }[] = [
  { comp: "Lusa2013", h: lusa as unknown as Historia, t: temposLusa as TemposCena[] },
  { comp: "Palmeiras1951", h: pal as unknown as Historia, t: temposPal as TemposCena[] },
];

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="PalavraJose" component={JoseShort} durationInFrames={DUR_JOSE} fps={FPS_JOSE} width={1080} height={1920} />
    <Still id="PalavraJose-Capa" component={CapaJose} width={1080} height={1920} />
      <Composition id="PalavraGigante" component={GiganteShort} durationInFrames={DUR_GIG} fps={FPS_GIG} width={1080} height={1920} />
      <Still id="PalavraGigante-Capa" component={CapaGigante} width={1080} height={1920} />
      <Composition id="Short-Escolhe2" component={Escolhe2} durationInFrames={DUR_ESCOLHE2} fps={30} width={1080} height={1920} defaultProps={{ narracao: true }} />
      <Composition id="Short-Escolhe" component={Escolhe} durationInFrames={DUR_ESCOLHE} fps={30} width={1080} height={1920} defaultProps={{ narracao: true }} />
      <Composition id="Short-TresSinais" component={TresSinais} durationInFrames={DUR_SINAIS} fps={30} width={1080} height={1920} defaultProps={{ narracao: true }} />
      <Composition id="Short-NaoTemas" component={NaoTemas} durationInFrames={DUR_NAOTEMAS} fps={30} width={1080} height={1920} defaultProps={{ narracao: true }} />
      <Composition id="Short-SeAlguem" component={SeAlguem} durationInFrames={DUR_SEALGUEM} fps={30} width={1080} height={1920} defaultProps={{ narracao: true }} />
      <Composition id="Pregacao-Ato1" component={Ato1} durationInFrames={DUR_ATO1} fps={30} width={1920} height={1080} />
      <Composition id="Pregacao-TesteCenas" component={TesteCenas} durationInFrames={DUR_TESTE} fps={30} width={1920} height={1080} />
      <Composition id="Pregacao-Ato2" component={Ato2} durationInFrames={DUR_ATO2} fps={30} width={1920} height={1080} />
      <Composition id="Pregacao-Ato3" component={Ato3} durationInFrames={DUR_ATO3} fps={30} width={1920} height={1080} />
      <Composition id="Pregacao-Ato4" component={Ato4} durationInFrames={DUR_ATO4} fps={30} width={1920} height={1080} />
      <Composition id="Pregacao-Ato5" component={Ato5} durationInFrames={DUR_ATO5} fps={30} width={1920} height={1080} />
      <Composition id="Pregacao-Ato6" component={Ato6} durationInFrames={DUR_ATO6} fps={30} width={1920} height={1080} />
    {HISTORIAS.map(({ comp, h, t }) => (
      <React.Fragment key={comp}>
        <Composition id={comp} component={Video} defaultProps={{ historia: h, tempos: t, trilha: `${h.id}/mix.wav` }} durationInFrames={duracaoTotal(t)} fps={FPS} width={1080} height={1920} />
        {h.cenas.map((c, i) => (
          <Still key={c.id} id={`${comp}-Contato-${String(i + 1).padStart(2, "0")}-${c.id}`} component={ContatoCena} defaultProps={{ historia: h, tempos: t, cena: i }} width={12 + 3 * 364} height={650} />
        ))}
        <Still id={`Capa-${h.id}`} component={Capa} defaultProps={{ historia: h, tempos: t, cena: h.capa?.cena ?? 0, plano: h.capa?.plano ?? 0, t: h.capa?.t ?? 3 }} width={1080} height={1920} />
      </React.Fragment>
    ))}
    <Composition id="QuedaSPFC" component={Documentario} defaultProps={{ historia: queda as unknown as DocHistoria, tempos: temposQueda as TemposCena[], trilha: "quedaspfc/mix.wav" }} durationInFrames={duracaoDoc(temposQueda as TemposCena[])} fps={FPS_DOC} width={1920} height={1080} />
    <Composition id="QuedaSPFC-voz" component={Documentario} defaultProps={{ historia: queda as unknown as DocHistoria, tempos: temposQueda as TemposCena[], somenteVoz: true }} durationInFrames={duracaoDoc(temposQueda as TemposCena[])} fps={FPS_DOC} width={1920} height={1080} />
    <Composition id="Papillon" component={Papillon} durationInFrames={DUR_PAPILLON} fps={FPS_PAPILLON} width={1080} height={1920} />
    <Still id="Papillon-Contato" component={PapillonContato} width={1620} height={1920} />
    <Composition id="ReconstrucaoPalmeiras" component={Documentario} defaultProps={{ historia: palmeiras2 as unknown as DocHistoria, tempos: temposPal2 as TemposCena[], trilha: "palmeiras2/mix.wav" }} durationInFrames={duracaoDoc(temposPal2 as TemposCena[])} fps={FPS_DOC} width={1920} height={1080} />
    {[0, 15, 30].map((d) => (
      <Still key={d} id={`ReconstrucaoPalmeiras-Contato-${d}`} component={ContatoDoc} defaultProps={{ historia: palmeiras2 as unknown as DocHistoria, tempos: temposPal2 as TemposCena[], desde: d, ate: d + 15 }} width={1960} height={2700} />
    ))}
    <Composition id="QuedaSPFCLongo" component={Documentario} defaultProps={{ historia: queda2 as unknown as DocHistoria, tempos: temposQueda2 as TemposCena[], trilha: "quedaspfc2/mix.wav" }} durationInFrames={duracaoDoc(temposQueda2 as TemposCena[])} fps={FPS_DOC} width={1920} height={1080} />
    {[0, 15, 30].map((d) => (
      <Still key={d} id={`QuedaSPFCLongo-Contato-${d}`} component={ContatoDoc} defaultProps={{ historia: queda2 as unknown as DocHistoria, tempos: temposQueda2 as TemposCena[], desde: d, ate: d + 15 }} width={1960} height={2700} />
    ))}
    <Still id="QuedaSPFC-Contato" component={ContatoDoc} defaultProps={{ historia: queda as unknown as DocHistoria, tempos: temposQueda as TemposCena[] }} width={1960} height={1800} />
    <Still id="FichaPal" component={FichaPal} width={1080} height={1920} />
    <Still id="ElencoPalmeiras" component={ElencoPalmeiras} width={1080} height={1920} />
    <Still id="FichaLusa" component={FichaLusa} width={1080} height={1920} />
    <Still id="Elenco" component={Elenco} width={1080} height={1920} />
    <Still id="CenaTeste" component={CenaTeste} width={1080} height={1920} />
  </>
);
