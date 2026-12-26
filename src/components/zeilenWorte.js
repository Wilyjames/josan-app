// S5 (24.12.2026) — les mots d'une ligne qui réunit plusieurs cas (lib/entscheidungZeilen.js), les mêmes dans le Kompass, la Koordination et le Digest.
import { tt } from "../i18n.js";
import { monthLabel } from "../lib/dates.js"; import { faelleZahl } from "../lib/faelleZahl1224.js";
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
/** CSS-BUERO (24.12.2026) : sous la phrase simple, seulement ce qu'elle ne dit pas : « 79 Fälle ». */
/** Eine Sache kann mehrere Fälle bündeln (« Bei dir liegen 23 Sachen », darunter « Zusammen 24 Fälle ») : das Wort sagt, dass es dieselbe Liste ist. */
export const nurFaelle = (faelle) => (faelle === 1 ? `1 ${tt("Fall")}` : `${tt("Zusammen")} ${faelle} ${tt("Fälle")}`);
/** Z0 (24.12.2026) — LA PHRASE SIMPLE au-dessus des nombres : les mêmes nombres que `zeilenFaelle` (des lignes, et celles qui pressent), dits en mots. `bestand` null : pas lu, rien. PUR. */
// 25.12.2026 : solange noch etwas lädt und bisher nichts der Person gehört, stand « Bei dir liegen 3 Sachen … Fang dort an », Sekunden später « Dir selbst ist nichts zugeteilt ».
// `offen` : das weiss noch niemand, also sagt der Satz nur, was gelesen ist. `mitlesen` steht erst fest, wenn alles da ist (mitlesenStand).
export const mitlesenStand = (karten, ganz) => { const fremd = Array.isArray(karten) && karten.length > 0 && karten.every((e) => e && e.meins === false); return { mitlesen: fremd && !!ganz, offen: fremd && !ganz }; };
const SATZ_ZEILEN = 5;   // so viele Zeilen zeigt die Karte zuerst (zwillingNeu/kern/liste.js, VORN)
export const einfachSatz = (bestand, { mitlesen = false, offen = false, weitereDaneben = false } = {}) => {
  if (!bestand) return ""; const n = Number(bestand.offen) || 0, rot = Math.min(n, Number(bestand.rot) || 0);
  // JUMEAU-2 (24.12.2026) : rien n'est à cette personne, elle ne fait que voir : « Bei dir liegen 23 Sachen » et dessous « Dir selbst ist nichts zugeteilt » se contredisaient
  if (mitlesen && n) return `${tt("Dir selbst ist nichts zugeteilt.")} ${n === 1 ? tt("Du siehst 1 Sache mit, zuständig sind andere.") : `${tt("Du siehst")} ${n} ${tt("Sachen mit, zuständig sind andere.")}`}${rot ? ` ${rot === 1 ? tt("Eine davon ist dringend.") : `${rot} ${tt("davon sind dringend.")}`}` : ""}`;
  if (offen && n) return `${n === 1 ? tt("Bisher gelesen: 1 Sache, zuständig sind andere.") : `${tt("Bisher gelesen")}: ${n} ${tt("Sachen, zuständig sind andere.")}`} ${tt("Der Rest wird noch geladen.")}`;
  if (!n) return bestand.weitere ? "" : tt("Bei dir liegt gerade nichts.");
  // 26.12.2026 (Unterkunft, 390 px) : « Bei dir liegt 1 Sache. Sie ist dringend. », darunter zwei Zeilen, und dringend war die andere. Stehen auf der Karte (fünf Zeilen) mehr Zeilen als der Satz zählt, sagt er sie dazu.
  const mehr = Number(bestand.weitere) || 0, mehrRot = Math.min(mehr, Number(bestand.weitereRot) || 0);
  const eigen = mehr && n < SATZ_ZEILEN ? einfachSatz({ offen: n, rot: Math.max(0, (Number(bestand.rot) || 0) - mehrRot) }) : ""; if (eigen && weitereDaneben) return eigen;   // der Schirm schreibt « 1 weiterer Punkt » schon selbst daneben
  if (eigen) return `${eigen} ${tt("Dazu")} ${mehr} ${tt(mehr === 1 ? "weiterer Punkt" : "weitere Punkte")}${mehrRot ? `, ${mehr === 1 ? "" : `${mehrRot} `}${tt("dringend")}` : ""}.`;
  if (n === 1) return `${tt("Bei dir liegt 1 Sache.")} ${tt(rot ? "Sie ist dringend." : "Sie ist nicht dringend.")}`;
  return `${tt("Bei dir liegen")} ${n} ${tt("Sachen")}. ${rot === 0 ? tt("Keine davon ist dringend.") : rot === n ? tt("Alle sind dringend.") : rot === 1 ? tt("Eine davon ist dringend: Fang dort an.") : `${rot} ${tt("davon sind dringend: Fang dort an.")}`}`;
};
export const zeilenKnopf = (z) => (z.monat ? "Lohn-Monat öffnen" : "Öffnen");
/** L'écran du Lohn s'ouvre sur le mois de la ligne ; une autre ligne : rien. */
export const zeileVorOeffnen = (z) => { if (z.gruppe && z.monat) lohnMonatWuenschen(z.monat); };
