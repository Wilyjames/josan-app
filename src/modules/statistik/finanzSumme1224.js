// 24.12.2026 — die Summe der Statistik für Kosten & Erlöse, und was ihr fehlt (Regeln : quellenGelesen1224.js).
import { useMemo } from "react"; import { tt } from "../../i18n.js";
import { mitLuecken, SPALTEN_WORT } from "./quellenGelesen1224.js"; import { useLuecken } from "./useLuecken1224.js";

export const LOHN_JE_EINSATZ = "Lohn je Einsatz, gezählt wie in der Statistik. Was zu keinem Einsatz gehört (z. B. Mindestlohn-Aufstockung), steht nur im Überblick beim Lohn.";

/** Die Summe der Statistik für Kosten & Erlöse, mit dem, was ihr fehlt (`ohne`). Alle Kosten gefallen : keine Summe, also kein Gewinn. */
export function useSummeEhrlich(res, fuelwk, st) {
  const luecken = useLuecken({ fuelwk, ungelesen: st.ungelesen });
  return useMemo(() => (st.fehler ? null : (mitLuecken(res, luecken) || {}).summe || null), [res, luecken, st.fehler]);
}
/** « Kraftstoff, Material » ; "" wenn alles gelesen ist. */
export const nichtGelesenText = (summe) => ((summe && summe.ohne) || []).map((k) => tt(SPALTEN_WORT[k])).join(", ");
