// ============================================================
//  GanzeWocheLeiste — bandeau « Ganze Woche bestätigen » au-dessus
//  des cartes Schicht (vue MA), visible dès ≥ 2 réponses en attente
//  (offen/pendeln — les Schichten « geändert » se re-confirment
//  individuellement, en connaissance de la modification).
//
//  §3.4 — ET CE QUI EST ARRIVÉ APRÈS. « La confirmation groupée ne couvre
//  que les Schichten présentes au moment du clic. » Une Schicht ajoutée
//  ensuite repartait bien à « offen », mais SANS RIEN DIRE : le Mitarbeiter
//  qui avait tout confirmé revoyait du rouge sans comprendre pourquoi. Le
//  bandeau nomme maintenant celles-là, même s'il n'y en a qu'une.
// ============================================================
import { tt, activeLocale } from "../../../i18n.js";

const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const label = (e) => `${TAGE[e.tag] || "?"} ${e.uhrzeit || ""} · ${e.baustelle || ""}`.trim();

export default function GanzeWocheLeiste({ anzahl, neue = [], gedecktAm, onAlle, busy, sammeln = true }) {
  const neu = neue.length;
  // 03.11. DESIGN PLAN : im Plan des Mitarbeiters trägt « Deine Woche » die Sammel-Geste (dieselbe
  // wocheOk) — `sammeln={false}` lässt hier nur den §3.4-Hinweis (« kam NACH deiner Bestätigung »).
  const sammel = sammeln && anzahl >= 2;
  if (!sammel && !neu) return null;
  return (
    <div className="bst-woche no-print">
      <div className="bst-woche-txt">
        {sammel && <span><b>{anzahl}</b> {tt("Schichten warten auf deine Antwort")}</span>}
        {neu > 0 && (
          <span className="bst-neu">
            {/* deux appels littéraux, pas un ternaire DANS tt() : le banc de
                couverture ne lit que les chaînes écrites en clair, et une clé
                qu'il ne voit pas s'affiche en allemand chez les cinq autres. */}
            ⚠ {neu === 1
              ? tt("Diese Schicht kam NACH deiner Bestätigung dazu:")
              : tt("Diese Schichten kamen NACH deiner Bestätigung dazu:")}
            {" "}{neue.map(label).join(" — ")}
            {gedecktAm ? ` (${tt("bestätigt am")} ${new Date(gedecktAm)
              .toLocaleDateString(activeLocale(), { day: "2-digit", month: "2-digit" })})` : ""}
          </span>
        )}
      </div>
      {sammel && (
        <button className="bst-wbtn" disabled={busy} onClick={onAlle}>
          ✓✓ {tt("Ganze Woche bestätigen")}
        </button>
      )}
    </div>
  );
}
