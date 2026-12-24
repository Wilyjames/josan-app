// LN-ABGLEICH dans la sous-vue « Lohn-Monat » (lot E1, 05.11.2026) — le texte
// des deux bandeaux de LohnBereich, pur (banc). Voir LohnAusgleichHinweis.jsx.
import { tt } from "../i18n.js";
import { euroTausend as euro } from "../lib/format.js";
import { monthLabel } from "../lib/dates.js";

const vz = (x) => (x > 0 ? "+" : "");

/** Le texte des deux bandeaux (pur, pour le banc). */
export function lohnAusgleichSaetze({ mk, ausgleichMonat = null, ausgleichEigen = null } = {}) {
  const out = [];
  if (ausgleichMonat && ausgleichMonat.summe && ausgleichMonat.summe.personen > 0) {
    const s = ausgleichMonat.summe;
    out.push({ art: "vormonat", text: `↺ ${ausgleichMonat.alteRegel ? tt("Ausgleich aus dem nach der alten Regel ausgezahlten Monat") : ausgleichMonat.nachtrag ? tt("Nachtrag nach dem Abschluss von") : tt("Ausgleich aus dem wieder geöffneten Monat")} ${monthLabel(ausgleichMonat.monat)}: ${ausgleichMonat.alteRegel ? tt("bereits ausgezahlt (alte Regel)") : tt("bereits ausgezahlt")} ${euro(s.bereitsAusgezahlt)} · ${tt("neu")} ${euro(s.neu)} → ${tt("Ausgleich")} ${vz(s.ausgleich)}${euro(s.ausgleich)} (${s.personen} ${tt(s.personen === 1 ? "Person" : "Personen")}). ${tt("Verrechnet in „Lohn (automatisch)“ (Lohnart 1012 / 1013) — diese Unteransicht und ihr Export rechnen ihn nicht ein.")}` });
  }
  if (ausgleichEigen && ausgleichEigen.gesamt) {
    const g = ausgleichEigen.gesamt;
    out.push({ art: "eigen", text: `💶 ${monthLabel(mk)}: ${ausgleichEigen.alteRegel ? tt("bereits ausgezahlt (alte Regel)") : tt("bereits ausgezahlt")} ${euro(g.bereitsAusgezahlt)} · ${tt("neu")} ${euro(g.neu)} → ${tt("Ausgleich im ersten nicht ausgezahlten Folgemonat")} ${vz(ausgleichEigen.summe.ausgleich)}${euro(ausgleichEigen.summe.ausgleich)}.${ausgleichEigen.alteRegel ? " " + tt("Dieser Monat ist schon nach der alten Regel ausgezahlt: hier nicht noch einmal auszahlen oder exportieren.") : ""}` });
  }
  return out;
}
