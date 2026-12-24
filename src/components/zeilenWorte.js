// S5 (24.12.2026) — les mots d'une ligne qui réunit plusieurs cas (lib/entscheidungZeilen.js), les mêmes dans le Kompass, la Koordination et le Digest.
import { tt } from "../i18n.js";
import { monthLabel } from "../lib/dates.js"; import { faelleZahl } from "../lib/entscheidungZeilen.js";
import { lohnMonatWuenschen } from "../modules/lohn/monatWunsch1223.js";

const std = (min) => `${(min / 60).toLocaleString("de-DE", { maximumFractionDigits: 2 })} ${tt("Std.")}`;
/** « Oktober 2026: 138 Schichten mit anderen Stunden als geplant, … » ; une autre ligne : le nom commun, le nombre à côté. */
export const zeilenTitel = (z) => (z.monat ? `${monthLabel(z.monat)}: ${z.anzahl} ${tt(z.text)}` : tt(z.text));
/** « Mehr: 312,5 Std. · Weniger: 8 Std. » ; un total incomplet le dit : « (Stunden für 120 von 138 gelesen) ». */
export const zeilenStunden = (z) => (!z.monat ? "" : z.stunden ? `${tt("Mehr")}: ${std(z.stunden.mehr)} · ${tt("Weniger")}: ${std(z.stunden.weniger)}${z.stunden.von < z.anzahl ? ` (${tt("Stunden für")} ${z.stunden.von} ${tt("von")} ${z.anzahl} ${tt("gelesen")})` : ""}` : `${tt("Stunden")}: ${tt("nicht gelesen")}`);
/** « 5 Zeilen · 298 Fälle » : la même phrase partout où des lignes se comptent (COORD4, 24.12, Wortlaut 294). Rien : « 0 ». `dringend` compte des lignes, il se dit à côté d'elles : « 38 Zeilen, 18 dringend · 178 Fälle ». */
export const zeilenFaelle = (zeilen, faelle, dringend = 0) => (zeilen ? `${zeilen} ${tt(zeilen === 1 ? "Zeile" : "Zeilen")}${dringend ? `, ${dringend} ${tt("dringend")}` : ""} · ${faelle} ${tt(faelle === 1 ? "Fall" : "Fälle")}` : "0");
/** « · 2 auf später » : ce que la personne a reporté sort de la liste mais reste compté au menu ; la phrase explique l'écart. Des cas, comme au menu ; rien de reporté : rien. */
export const spaeterFaelle = (vertagt) => { const n = Array.isArray(vertagt) ? faelleZahl(vertagt) : Number(vertagt) || 0; return n ? ` · ${n} ${tt("auf später")}` : ""; };
export const zeilenKnopf = (z) => (z.monat ? "Lohn-Monat öffnen" : "Öffnen");
/** L'écran du Lohn s'ouvre sur le mois de la ligne ; une autre ligne : rien. */
export const zeileVorOeffnen = (z) => { if (z.gruppe && z.monat) lohnMonatWuenschen(z.monat); };
