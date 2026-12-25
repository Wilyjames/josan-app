// 25.12.2026 · A4 (Ordre du Chef : « changer les dates pour voir les changements dans chaque module ») — ein Reiter OHNE Datum sagt in einer Zeile, warum die Woche oben ihn nicht ändert.
// Nur wenn oben eine andere Woche steht ; in der laufenden Woche ist alles wie vorher. Die Regel und die Zeile der Reiter MIT Datum : kraftstoff/kopfWoche1225.js, KopfWocheZeile.jsx.
import { tt } from "../../../i18n.js"; import { kopfWocheVon } from "../../kraftstoff/kopfWoche1225.js";
const SAETZE = Object.freeze({
  bestand: "Der Bestand ist der von heute. Eine andere Woche ändert ihn nicht.",
  lage: "Die Lage ist die von heute. Der Wochenrückblick zeigt die gewählte Woche.",
  abgleich: "Der Abgleich rechnet ab heute über alle geplanten Wochen.",
  artikel: "Artikel und QR-Codes gelten für alle Wochen.",
  vorschlaege: "Vorschläge gelten ab heute, nicht für eine einzelne Woche.",
});
export default function KopfWocheMaterial({ seg, week }) {
  const kopf = kopfWocheVon(week), satz = SAETZE[seg]; if (!kopf || !kopf.andere || !satz) return null;
  return <p className="hint no-print" role="status" data-anker="material.woche-ohne-datum">{tt(satz)}</p>;
}
