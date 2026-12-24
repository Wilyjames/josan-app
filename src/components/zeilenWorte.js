// S5 (24.12.2026) — les mots d'une ligne qui réunit plusieurs cas (lib/entscheidungZeilen.js), les mêmes dans le Kompass, la Koordination et le Digest.
import { tt } from "../i18n.js";
import { monthLabel } from "../lib/dates.js";
import { lohnMonatWuenschen } from "../modules/lohn/monatWunsch1223.js";

const std = (min) => `${(min / 60).toLocaleString("de-DE", { maximumFractionDigits: 2 })} ${tt("Std.")}`;
/** « Oktober 2026: 138 Schichten mit anderen Stunden als geplant, … » ; une autre ligne : le nom commun, le nombre à côté. */
export const zeilenTitel = (z) => (z.monat ? `${monthLabel(z.monat)}: ${z.anzahl} ${tt(z.text)}` : tt(z.text));
/** « Mehr: 312,5 Std. · Weniger: 8 Std. » ; un total incomplet le dit : « (Stunden für 120 von 138 gelesen) ». */
export const zeilenStunden = (z) => (!z.monat ? "" : z.stunden ? `${tt("Mehr")}: ${std(z.stunden.mehr)} · ${tt("Weniger")}: ${std(z.stunden.weniger)}${z.stunden.von < z.anzahl ? ` (${tt("Stunden für")} ${z.stunden.von} ${tt("von")} ${z.anzahl} ${tt("gelesen")})` : ""}` : `${tt("Stunden")}: ${tt("nicht gelesen")}`);
export const zeilenKnopf = (z) => (z.monat ? "Lohn-Monat öffnen" : "Öffnen");
/** L'écran du Lohn s'ouvre sur le mois de la ligne ; une autre ligne : rien. */
export const zeileVorOeffnen = (z) => { if (z.gruppe && z.monat) lohnMonatWuenschen(z.monat); };
