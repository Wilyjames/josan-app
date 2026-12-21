// ============================================================
//  V2 · ANSCHLUSS · MesswertBand1220.jsx (compte 3, 20.12.2026, concept 19.2) — « Soll / Ist » du bandeau des sources : chaque mesure
//  avec son unité, sa période (TT.MM.JJJJ) et sa source ; ce qui manque est dit (« nicht gemessen », « nicht gelesen »). Monté par
//  QuellenBand.jsx SEULEMENT sous fix:v2_messwert_luecken_1220 (+ concept:v2_quellen_zeit_1218, droit plan). Lecture seule.
// ============================================================
import { tt } from "../../../i18n.js";
import { sollIst } from "../l0/messung.js";

const NICHT_GEMESSEN = "nicht gemessen";
const FEHLT = { Quelle: "nicht gelesen", Zeitraum: NICHT_GEMESSEN, Einheit: NICHT_GEMESSEN };   // Quelle absente : nicht gelesen ; Zeitraum, Einheit : nicht gemessen

export function MesswertBand({ soll, ist }) {
  const b = sollIst(soll, ist);
  return (
    <div className="v2e-leise" data-v2-messwerte="" data-vollstaendig={b.vollstaendig ? "ja" : "nein"}>
      <p><b>{tt("Soll / Ist")}</b> · {tt("Einheit, Zeitraum und Quelle")}</p>
      {b.zeilen.map((z) => <p key={z.rolle} data-messwert={z.rolle === "Soll" ? "soll" : "ist"}>{tt(z.text)}</p>)}
      {b.vollstaendig ? null : <p data-messwert-luecken="">{tt("Es fehlt")}: {b.luecken.map((l) => `${l} ${tt(FEHLT[l.split(": ")[1]] || NICHT_GEMESSEN)}`).join(" · ")}</p>}
    </div>
  );
}
