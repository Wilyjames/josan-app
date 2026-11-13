// T51 · W1 (12.11.2026, M1.ba-14) — LA PASTILLE PROJET · LOS DU KASTEN (Wochenplan).
// Posée par App.jsx:10284 (remplacement de ligne, FAUTE F2 à A.chef-uniques), à côté du champ Projekt-Nr.
// AUS (read_from["projekte:nachtrag_tracker"] absent) : rien, avant toute lecture. Sans le droit `projekte` : rien.
// Navigation seulement (aucune écriture) : active aussi en lecture seule.
import { schalterAn } from "../../../data/backendFlag.js";
import { rechteDienst } from "../../../lib/dienste.js";
import { zuSchirm } from "../../suche/ziel.js";
import { NACHTRAG_TRACKER_SCHALTER, chipText, einsatzAusKasten, einsatzProjektLos } from "../einsatzProjekt.js";
import { useWochenplanProjekte } from "../wochenplanProjekte.js";

export default function EinsatzProjektChip(props) {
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
  if (r.art === "mehrdeutig") return <span className="wchip red" data-anker="kasten-projekt-chip" data-art={r.art} title={text}>{text}</span>;
  const oeffnen = () => zuSchirm("projekte", "projekt:" + r.projekt.id, { extra: { oeffnen: "nachtraege", losId: r.los ? r.los.id : null } });
  return <button type="button" className="wchip blue" data-anker="kasten-projekt-chip" data-art={r.art} title={tt("Projekt öffnen — Nachträge")} onClick={oeffnen}>{text}</button>;
}
