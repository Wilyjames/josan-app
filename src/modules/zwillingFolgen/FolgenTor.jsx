// ============================================================
//  24.12.2026 · T2 — DIE FOLGEN VOR JEDER GESTE · LA PORTE POUR UN ÉCRAN : une ligne d'import et un élément à côté du bouton du geste.
//  Clé zwilling:folgen_vor_geste_1224 éteinte : null, rien n'est chargé (ni la pièce, ni le moteur). Allumée : la pièce, chargée à la demande.
//    <FolgenTor geste="fahrzeug_aus" daten={{ fahrzeugId, kennzeichen }} />
//    <FolgenTor geste="material_ausgabe" daten={{ artikelId, menge, baustelle, datum }} />
//  `frage` : le geste part dès le choix (une liste, pas de bouton « Speichern ») : la ligne attend derrière une question discrète,
//  rien n'est calculé avant le clic.
// ============================================================
import { lazy, Suspense, useMemo, useState } from "react";
import "./reihen1224.css";
import { tt } from "../../i18n.js";
import { folgenVorGesteAn } from "./schalter.js";
import { ausPlanAenderung, kopierteZellen } from "./ereignis.js";

const FolgenVorGeste = lazy(() => import("./FolgenVorGeste.jsx"));
const FolgenMaterial = lazy(() => import("./FolgenMaterial.jsx"));
const FolgenKopie = lazy(() => import("./FolgenKopie.jsx"));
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
  if (props.geste === "material_ausgabe") return <Suspense fallback={null}><FolgenMaterial {...props} /></Suspense>;   // pas un événement : l'état du stock suffit (material.js)
  return <Suspense fallback={props.mehr || null}><FolgenVorGeste {...props} /></Suspense>;
}

/** « Schichttausch genehmigen » (Anträge) : `mehr`, l'aperçu d'hier, reste là tant que rien n'est lu. */
const FolgenTausch = lazy(() => import("./FolgenKopie.jsx").then((m) => ({ default: m.FolgenTausch })));
export const FolgenTauschTor = ({ antrag, mehr = null }) => <Suspense fallback={mehr}><FolgenTausch antrag={antrag} mehr={mehr} /></Suspense>;

/**
 * Dans le bandeau « Wirkung dieser Änderung » du Wochenplan (einsatzsteuerung/planWirkung) : le geste vient d'être fait, le bandeau porte déjà
 * « Rückgängig ». Si le changement a une suite pour le moteur (une Schicht s'ouvre, un lit, un trajet, un remplaçant), sa phrase s'y ajoute,
 * dans la même boîte. Pas de suite, geste que le moteur ne rejoue pas, clé éteinte : rien, le bandeau d'hier.
 */
export function FolgenImBand({ stand }) {
  if (!folgenVorGesteAn()) return null;
  return <ImBand stand={stand} />;
}
function ImBand({ stand }) {
  const kopie = useMemo(() => kopierteZellen(stand), [stand]), g = useMemo(() => (kopie.length ? null : ausPlanAenderung(stand)), [stand, kopie]);
  if (kopie.length) return <Suspense fallback={null}><FolgenKopie stand={stand} zellen={kopie} /></Suspense>;
  return g ? <Offen still geste={g.geste} daten={g.daten} /> : null;
}
