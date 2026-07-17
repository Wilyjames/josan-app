// ============================================================
//  GanzeWocheLeiste — bandeau « Ganze Woche bestätigen » au-dessus
//  des cartes Schicht (vue MA), visible dès ≥ 2 réponses en attente
//  (offen/pendeln — les Schichten « geändert » se re-confirment
//  individuellement, en connaissance de la modification).
// ============================================================
import { tt } from "../../../i18n.js";

export default function GanzeWocheLeiste({ anzahl, onAlle, busy }) {
  if (!anzahl || anzahl < 2) return null;
  return (
    <div className="bst-woche no-print">
      <span><b>{anzahl}</b> {tt("Schichten warten auf deine Antwort")}</span>
      <button className="bst-wbtn" disabled={busy} onClick={onAlle}>
        ✓✓ {tt("Ganze Woche bestätigen")}
      </button>
    </div>
  );
}
