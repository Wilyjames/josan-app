// ============================================================
//  24.12.2026 · T2 — DIE FOLGEN VOR JEDER GESTE · LA PORTE POUR UN ÉCRAN : une ligne d'import et un élément à côté du bouton du geste.
//  Clé zwilling:folgen_vor_geste_1224 éteinte : null, rien n'est chargé (ni la pièce, ni le moteur). Allumée : la pièce, chargée à la demande.
//    <FolgenTor geste="fahrzeug_aus" daten={{ fahrzeugId, kennzeichen }} />
//  `frage` : le geste part dès le choix (une liste, pas de bouton « Speichern ») : la ligne attend derrière une question discrète,
//  rien n'est calculé avant le clic.
// ============================================================
import { lazy, Suspense, useState } from "react";
import "./reihen1224.css";
import { tt } from "../../i18n.js";
import { folgenVorGesteAn } from "./schalter.js";

const FolgenVorGeste = lazy(() => import("./FolgenVorGeste.jsx"));
export default function FolgenTor(props) {
  if (!folgenVorGesteAn()) return null;
  return props.frage ? <Gefragt {...props} /> : <Offen {...props} />;
}
function Gefragt({ frage, ...rest }) {
  const [auf, setAuf] = useState(false);
  if (!auf) return <button type="button" className="btn-ghost no-print" data-geste="folgen-fragen" data-anker="zwilling.folgen.frage" onClick={() => setAuf(true)}>{tt(frage)}</button>;
  return <Offen {...rest} />;
}
function Offen(props) {
  return <Suspense fallback={props.mehr || null}><FolgenVorGeste {...props} /></Suspense>;
}
