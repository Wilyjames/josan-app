// 25.12.2026 (ordre du Chef) — ein Schirm OHNE eigene Woche sagt in einer Zeile, welche Zeit er zeigt. Nur wenn oben eine andere Woche steht ; sonst nichts. `zurueck` : der Weg zur laufenden Woche.
import { tt } from "../../../i18n.js"; import { kopfWocheVon } from "../kopfWoche1225.js";
export default function KopfWocheSatz({ week, satz = "", zurueck = null }) {
  const kopf = kopfWocheVon(week); if (!kopf || !kopf.andere || !satz) return null;
  return (<p className="hint no-print" role="status" data-anker="kopf-woche.satz">{tt(satz).replace("{kw}", `KW ${Number(kopf.key.split("W")[1])}`)}
    {zurueck && <>{" · "}<button type="button" className="linkbtn" onClick={zurueck}>{tt("Zur laufenden Woche")}</button></>}</p>);
}
