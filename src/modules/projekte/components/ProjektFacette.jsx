// T51 · W1 (12.11.2026, M1.ba-14) — LA FACETTE « PROJEKT / LOS » DU WOCHENPLAN.
// Posée par App.jsx:11942 (remplacement de ligne, FAUTE F6 à A.chef-uniques), juste après « Kunde ».
// Le choix pose `filters.projekt = { schluessel, passt(b, d) }` ; la grille (App.jsx:6531, FAUTE F4) appelle `passt`.
// AUS : rien, et `filters.projekt` n'est jamais posé. Sans le droit `projekte` : rien.
import { useMemo } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { schalterAn } from "../../../data/backendFlag.js";
import { rechteDienst } from "../../../lib/dienste.js";
import { NACHTRAG_TRACKER_SCHALTER, facetteSetzen, facettenOptionen } from "../einsatzProjekt.js";
import { useWochenplanProjekte } from "../wochenplanProjekte.js";
import { identitaetAn } from "../identitaet1222.js";
import { NichtZugeordnet } from "./Identitaet1222.jsx";

export default function ProjektFacette(props) {
  if (!schalterAn(NACHTRAG_TRACKER_SCHALTER)) return null;
  if (!rechteDienst.darf("projekte", props.drole)) return null;
  return <FacetteAn {...props} />;
}

function FacetteAn({ week, filters, setFilters, tt = (x) => x }) {
  const projekte = useWochenplanProjekte();
  const optionen = useMemo(() => (projekte ? facettenOptionen(week, projekte, tt) : []), [week, projekte, tt]);
  if (!projekte) return null;
  const wert = (filters && filters.projekt && filters.projekt.schluessel) || "";
  const wahl = (<JosanWahl value={wert} onChange={(e) => setFilters(facetteSetzen(filters, e.target.value, projekte))}>
    <option value="">{tt("Projekt: alle")}</option>{optionen.map((o) => <option key={o.wert} value={o.wert}>{o.text}</option>)}</JosanWahl>);
  return identitaetAn() ? <>{wahl}<NichtZugeordnet week={week} projekte={projekte} tt={tt} /></> : wahl;
}
