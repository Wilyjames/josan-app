// ============================================================
//  17.11.2026 · LOHN-PRÜFUNG, Los C3 — STUNDENZETTEL : DIE PAUSE EINES ABGERECHNETEN TAGES.
//  Die Abrechnung des Lohn-Managers trägt MINUTEN und behält die Grenzen des Vorschlags (lib/lohn.js#istEinsatz).
//  Der Stundenzettel leitete die Spalte « Pause » aus Spanne − Netto ab : ist die Abrechnung länger als die Spanne
//  (« Schicht vor Ort verlängert »), wird die gedruckte Pause NEGATIV ; ist sie kürzer, schluckt die « Pause » die
//  gestrichenen Stunden (4 h Pause).
//  Unter dem Schalter : die Pause eines abgerechneten Tages ist die Pause des PLANS, höchstens Spanne − Netto,
//  nie negativ. Nur die gedruckte Spalte — die bezahlten Stunden bleiben die der Abrechnung.
//  Schalter lohn:nachweis_pause_abrechnung_1117 (app_config.read_from = "an") ; AUS = die Spalte von heute.
// ============================================================
import { lohnEntscheidAn } from "../../lib/lohnEntscheide1111.js";

export const NACHWEIS_PAUSE_ABRECHNUNG_SCHALTER = "lohn:nachweis_pause_abrechnung_1117";

/** `roh` = Spanne − Netto (Minuten), wie bisher gerechnet. `planPause` = Spanne − Netto des PLANS (Minuten). */
export function pauseMinBeiAbrechnung(abgerechnet, roh, planPause) {
  if (!abgerechnet || !lohnEntscheidAn(NACHWEIS_PAUSE_ABRECHNUNG_SCHALTER)) return roh;
  return Math.max(0, Math.min(+roh || 0, Math.max(0, +planPause || 0)));
}
