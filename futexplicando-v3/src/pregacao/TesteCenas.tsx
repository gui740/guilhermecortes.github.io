/** Folha de teste das cenas em código (4 s cada). Só para revisão; não entra nos atos. */
import React from "react";
import { useCurrentFrame } from "remotion";
import { Atmosfera, FPS } from "./Filme";
import * as C from "./Cenas";
const L = 4;
const LISTA: ((t: number, ini: number, fim: number) => React.ReactNode)[] = [
  (t, i, f) => <C.SonhoEstrelas t={t} ini={i} fim={f} />,
  (t, i, f) => <C.IrmaosFogo t={t} ini={i} fim={f} />,
  (t, i, f) => <C.IrmaosFogo t={t} ini={i} fim={f} longe />,
  (t, i, f) => <C.PocoDeDentro t={t} ini={i} fim={f} />,
  (t, i, f) => <C.CaravanaHorizonte t={t} ini={i} fim={f} />,
  (t, i, f) => <C.JoseTrabalha t={t} ini={i} fim={f} />,
  (t, i, f) => <C.PortaBate t={t} ini={i} fim={f} />,
  (t, i, f) => <C.RiscosParede t={t} ini={i} fim={f} />,
  (t, i, f) => <C.CopeiroSai t={t} ini={i} fim={f} />,
  (t, i, f) => <C.SonhoFarao t={t} ini={i} fim={f} />,
  (t, i, f) => <C.CelaAbre t={t} ini={i} fim={f} />,
  (t, i, f) => <C.Curvam t={t} ini={i} fim={f} />,
  (t, i, f) => <C.Curvam t={t} ini={i} fim={f} irmaos />,
  (t, i, f) => <C.JoseChora t={t} ini={i} fim={f} />,
  (t, i, f) => <C.AbracoLuz t={t} ini={i} fim={f} />,
  (t, i, f) => <C.Verdade t={t} ini={i} fim={f} numero="2." linhas={["DEUS ESTÁ NOS", "BASTIDORES"]} />,
  (t, i, f) => <C.QuartoLevanta t={t} ini={i} fim={f} />,
  (t, i, f) => <C.TelaFinal t={t} ini={i} fim={f} />,
];
export const DUR_TESTE = LISTA.length * L * FPS;
export const TesteCenas: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const k = Math.min(LISTA.length - 1, Math.floor(t / L));
  return (
    <>
      {LISTA[k](t, k * L, k * L + L)}
      <Atmosfera t={t} />
    </>
  );
};
