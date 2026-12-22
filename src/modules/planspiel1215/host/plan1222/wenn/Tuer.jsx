// PLANSPIEL 1222 · wenn/Tuer.jsx — l'entrée de la simulation commune, la même partout (lieux de la ville, objets de la semaine).
import { Knopf } from "../design/Bauteile.jsx";
import { startFuer } from "./sitzung.js";

const SATZ = {
  "rk.stoerung": "Eine oder mehrere Störungen zusammen durchspielen, Wege vergleichen und übernehmen.",
  "zw.tuerme": "Erst ausprobieren, was eine Änderung bringt. Der echte Plan bleibt, wie er ist.",
  "org.sim": "Hier probiert der Zwilling vorher aus. Dieselbe Simulation wie unter „Wenn?“.",
};
/** `id` : le lieu ou l'objet (« rk.stoerung », « person:… ») ; `wort` : le bouton seul, pour une rangée de gestes. */
export function WennTuer({ app, id, wort = false }) {
  const W = app && app.wennSim;
  if (!W || typeof W.oeffnen !== "function" || !startFuer(id)) return null;
  const knopf = <Knopf onClick={() => W.oeffnen(id)}>Was wäre, wenn?</Knopf>;
  return wort ? knopf : <section className="wt-tuer" data-wenn-tuer={id} style={{ display: "grid", gap: ".5rem", margin: ".75rem 0", padding: "0 .8125rem" }}>{SATZ[id] ? <p className="psd-satz">{SATZ[id]}</p> : null}<div>{knopf}</div></section>;
}
export const FicheTuer = ({ k }) => <WennTuer app={k.app} id={k.wahl} />;
export default FicheTuer;
