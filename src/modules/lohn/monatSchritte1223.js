// 23.12.2026 (C2, vitesse) — le Lohn-Monat en étapes, sans React (components/MonatRuhig1223.jsx le déroule sous perf:app_tempo_1223).
import { monthKey } from "../../lib/dates.js";
import { berechneLohnMonat } from "./logic.js";
import { lohnAusgleichBauer, lohnMonatArgumente } from "./lohnMonatQuelle.js";
import { ausgleichPlatz, monatPlatz } from "./lohnGeteilt1223.js";

export const vormonatVon = (m) => { const [j, n] = m.split("-").map(Number); return n === 1 ? `${j - 1}-12` : `${j}-${String(n - 1).padStart(2, "0")}`; };
/** Les mois que MonatTab demandera : celui qu'il ouvre et les deux d'avant, tant que le plan en porte. */
export function ersteMonate(mitDaten, gewaehlt, jetzt = monthKey(new Date())) {
  const mk = gewaehlt || (mitDaten.includes(jetzt) ? jetzt : mitDaten[mitDaten.length - 1] || jetzt);
  const v = vormonatVon(mk); return [mk, ...[v, vormonatVon(v)].filter((m) => !mitDaten[0] || m >= mitDaten[0])];
}

/** Le même Ausgleich que MonatTab, dans la même place. */
export const monatAusgleich = ({ abschluesse, antraege, verwaltung, einsaetze, sd, konfig, ist, statusMap, kategorienJeMaFuer, befund, sonderfaelle, azkAuszahlungFuer }) =>
  ausgleichPlatz([abschluesse, antraege, verwaltung, einsaetze, sd, konfig, ist, statusMap, kategorienJeMaFuer, befund, sonderfaelle, azkAuszahlungFuer], () => lohnAusgleichBauer({ abschluesse: abschluesse || null,
    altQuellen: { antraege, verwaltung, ...((azkAuszahlungFuer && azkAuszahlungFuer.quellen) || {}) }, einsaetze, sd, konfig, ist, statusMap, kategorienJeMaFuer, befund, sonderfaelle, azkAuszahlungFuer }));
/** Le mois et les deux d'avant, une étape à la fois ; chaque résultat va dans sa place. */
export function* monatSchritte({ monate, ...q }) {
  const { einsaetze, sd, konfig, ist, statusMap, kategorienJeMaFuer, befund, sonderfaelle, azkAuszahlungFuer } = q;
  for (const m of monate) { kategorienJeMaFuer(m); yield; yield* azkAuszahlungFuer.schritte(m); yield; }
  const ausgleichFuer = monatAusgleich(q); yield;
  ausgleichFuer(monate[0]); yield; ausgleichFuer.eigen(monate[0]); yield;
  for (const monat of monate) {
    ausgleichFuer(monat); yield;
    monatPlatz([monat, einsaetze, sd, konfig, ist, statusMap, kategorienJeMaFuer, befund, sonderfaelle, azkAuszahlungFuer, ausgleichFuer], () => berechneLohnMonat(lohnMonatArgumente({ einsaetze, sd, konfig, ist, monat, statusMap, kategorienJeMaFuer, befund, sonderfaelle, azkAuszahlungFuer, ausgleichFuer }))); yield;
  }
}
