// Der gesetzliche Mindestlohn je Stunde (Z4, 26.12.2026). Nur ein Hinweis (Entscheidung 4 vom 14.11.) : kein Lohn ändert sich.
// Quelle : § 1 MiLoV5 (gesetze-im-internet.de, gelesen am 26.12.2026). Der Wert der Lohn-Einstellungen (« Gesetzlicher Mindestlohn », gültig ab) geht immer vor ; 0 = kein Hinweis.
import { schalterAn } from "./schalterKarte.js";
import { lohnEinstellungWert, monatVonDatum } from "./lohnEinstellungenWirkung.js";

export const MINDESTLOHN_SCHALTER = "lohn:mindestlohn_hinweis_1226";
export const MINDESTLOHN_SCHLUESSEL = "hinweis.mindestlohn";
export const MINDESTLOHN_GESETZ = Object.freeze([Object.freeze({ ab: "2026-01", eur: 13.9 }), Object.freeze({ ab: "2027-01", eur: 14.6 })]);
export const mindestlohnAn = () => { try { return schalterAn(MINDESTLOHN_SCHALTER) === true; } catch { return false; } };

/** Der Mindestlohn des Gesetzes im Monat (« JJJJ-MM » oder Tag), sonst null. */
export function mindestlohnGesetz(datum) { const m = monatVonDatum(datum); return m ? MINDESTLOHN_GESETZ.filter((x) => x.ab <= m).reduce((_, x) => x.eur, null) : null; }
/** Der geltende Wert : erst der Mensch, dann das Gesetz. */
export function mindestlohnAm(datum) { const g = mindestlohnGesetz(datum); return g == null ? null : lohnEinstellungWert(MINDESTLOHN_SCHLUESSEL, datum, g); }

const zahl = (w) => { const n = typeof w === "number" ? w : Number(String(w ?? "").trim().replace(",", ".")); return Number.isFinite(n) ? n : 0; };
const naechsterErster = (tag) => { const [j, m] = tag.split("-").map(Number); return m === 12 ? `${j + 1}-01-01` : `${j}-${String(m + 1).padStart(2, "0")}-01`; };
/** Liegt der Satz heute oder ab dem nächsten Ersten darunter ? `satzAm(tag)` gibt den Satz des Tages (datierte Konditionen). `{ grenze, ab }` oder null ; `ab` leer = schon heute. */
export function unterMindestlohn(satzAm, heute) {
  if (!mindestlohnAn()) return null;
  for (const [tag, ab] of [[heute, ""], [naechsterErster(heute), naechsterErster(heute)]]) { const g = mindestlohnAm(tag), s = zahl(satzAm(tag)); if (g > 0 && s > 0 && s < g) return { grenze: g, ab }; }
  return null;
}
