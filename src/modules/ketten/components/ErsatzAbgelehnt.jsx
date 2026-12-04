// L1 v2 · 30.11.2026 (C03-ERSATZ) — le bandeau « ersatz_abgelehnt » du dossier
// de l'absence, sous read_from["ketten:ersatz_abgelehnt_1130"] = "an" (AUS : rien).
// Il NOMME le refus et propose le suivant ; le geste passe par
// `ersatzAbgelehntWeiter` (lib/ketten/ersatzAbgelehnt.js), puis les étapes 1 et 2
// attendent un oui neuf, comme tout ce qui a été défait.
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { ersatzAbgelehntAn, ersatzAbgelehntLage, ERSATZ_ABGELEHNT_WORT } from "../../../lib/ketten/ersatzAbgelehnt.js";

export default function ErsatzAbgelehnt({ kette = null, dossier = null, kandidaten = null, laeuft = false, onWeiter = null }) {
  const lage = useMemo(() => (ersatzAbgelehntAn() ? ersatzAbgelehntLage({ kette, dossier, kandidaten }) : null),
    [kette, dossier, kandidaten]);
  if (!lage) return null;
  const n = lage.naechster;
  return (
    <div className="kf-item rot" data-anker="kette.ersatz-abgelehnt">
      <div className="kf-item-g">{tt("Der Ersatz hat die Schicht abgelehnt")}: {lage.abgelehnt}</div>
      {lage.gesperrt.length ? <div className="kf-item-g">{tt(ERSATZ_ABGELEHNT_WORT.andere_schritte)}</div>
        : n ? (
          <button type="button" className="btn-prim sm" data-anker="kette.ersatz-abgelehnt-weiter"
            disabled={laeuft || typeof onWeiter !== "function"} title={typeof onWeiter !== "function" ? tt("Hier nicht möglich — bitte im Dossier der Abwesenheit einplanen") : ""} onClick={() => onWeiter(n)}>
            {tt("Nächsten Ersatz einplanen")}: {n.name}
          </button>)
          : <div className="kf-item-g">{tt(lage.kandidatenGelesen ? "Kein weiterer freier Kandidat." : "Kandidaten nicht bewertet.")}</div>}
    </div>
  );
}
