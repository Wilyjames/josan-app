// T51 · W1 (12.11.2026, M1.ba-14) — LA PASTILLE PROJET · LOS DU KASTEN (Wochenplan).
// Posée par App.jsx:10284 (remplacement de ligne, FAUTE F2 à A.chef-uniques), à côté du champ Projekt-Nr.
// AUS (read_from["projekte:nachtrag_tracker"] absent) : rien, avant toute lecture. Sans le droit `projekte` : rien.
// Navigation seulement (aucune écriture) : active aussi en lecture seule.
import { schalterAn } from "../../../data/backendFlag.js";
import { rechteDienst } from "../../../lib/dienste.js";
import { zuSchirm } from "../../suche/ziel.js";
import { NACHTRAG_TRACKER_SCHALTER, chipText, einsatzAusKasten, einsatzProjektLos } from "../einsatzProjekt.js";
import { useWochenplanProjekte } from "../wochenplanProjekte.js";
import { nachtragTerrainAn } from "../nachtragTerrain.js";   // M3 · NACHTRAG TERRAIN (08.12.2026) : « Mehrleistung melden » à côté de la pastille, sous projekte:nachtrag_terrain_1208 (AUS : le chemin d'hier, mot pour mot)
import MehrleistungMelden from "./MehrleistungMelden.jsx";
import { identitaetAn } from "../identitaet1222.js";   // V2 §5.4 (concept:v2_identitaet_1222) : l'origine d'une copie, le projet ambigu expliqué
import HerkunftKopie from "./HerkunftKopie.jsx";
import ProjektUnklar from "./ProjektUnklar.jsx";

export default function EinsatzProjektChip(props) {
  const D = props.block && props.block.days && props.block.days[props.d];
  if (D && D.marken && D.marken.ursprung && identitaetAn()) return <><HerkunftKopie D={D} tt={props.tt} /><Pastille {...props} /></>;
  return Pastille(props);
}

function Pastille(props) {
  if (nachtragTerrainAn()) return <>{schalterAn(NACHTRAG_TRACKER_SCHALTER) && rechteDienst.darf("projekte", props.drole) ? <ChipAn {...props} /> : null}<MehrleistungMelden {...props} /></>;   // AN : la pastille garde ses deux conditions ; le geste porte les siennes (droit nachtrag_nachweis ou nachtrag)
  if (!schalterAn(NACHTRAG_TRACKER_SCHALTER)) return null;
  if (!rechteDienst.darf("projekte", props.drole)) return null;
  return <ChipAn {...props} />;
}

function ChipAn({ block, d, tt = (x) => x }) {
  const projekte = useWochenplanProjekte();
  if (!projekte) return null;
  const r = einsatzProjektLos(einsatzAusKasten(block, d), projekte);
  if (r.art === "kein_projekt") return null;
  const text = chipText(r, projekte, tt);
  if (r.art === "mehrdeutig" && identitaetAn()) return <ProjektUnklar r={r} projekte={projekte} tt={tt} />;
  if (r.art === "mehrdeutig") return <span className="wchip red" data-anker="kasten-projekt-chip" data-art={r.art} title={text}>{text}</span>;
  const oeffnen = () => zuSchirm("projekte", "projekt:" + r.projekt.id, { extra: { oeffnen: "nachtraege", losId: r.los ? r.los.id : null } });
  return <button type="button" className="wchip blue" data-anker="kasten-projekt-chip" data-art={r.art} title={tt("Projekt öffnen — Nachträge")} onClick={oeffnen}>{text}</button>;
}
