// V2 · §5.4 (clé concept:v2_identitaet_1222, fiche docs/schalter/concept-v2-identitaet-1222.md). AUS : jamais monté.
import { zuSchirm } from "../../suche/ziel.js";
import { chipText } from "../einsatzProjekt.js";

/** Projekt ou Los ambigu : les candidats (la liste lue sous les droits de la personne), la pièce manquante, qui tranche. */
export default function ProjektUnklar({ r = null, projekte = [], tt = (x) => x }) {
  if (!r || !Array.isArray(r.kandidaten)) return null;
  const oeffnen = (k) => zuSchirm("projekte", "projekt:" + k.projektId, { extra: { oeffnen: "nachtraege", losId: k.losId } });
  return (
    <details data-anker="kasten-projekt-chip" data-art="mehrdeutig">
      <summary className="wchip red" style={{ textTransform: "none", letterSpacing: "normal" }}>⚠ {tt("Projekt nicht eindeutig — nicht zugeordnet")}</summary>
      <div className="fns">{tt("Möglich")}: {r.kandidaten.map((k) => (
        <button type="button" className="linkbtn" key={`${k.projektId}|${k.losId}`} title={tt("Projekt öffnen")} onClick={() => oeffnen(k)}>
          {chipText({ art: "mehrdeutig", kandidaten: [k] }, projekte, () => "").replace(/^⚠ : /, "")}
        </button>))}</div>
      <div className="fns">{tt("Es fehlt")}: {tt("eine Projekt-Nr., die nur zu einem Projekt oder Los gehört")}</div>
      <div className="fns">{tt("Klärt")}: {tt("Projektmanager")}</div>
      <div className="fns">{tt("Bis dahin zählen die Stunden dieser Schicht zu keinem Projekt.")}</div>
    </details>
  );
}
