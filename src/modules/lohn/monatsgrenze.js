// ============================================================
//  30.10.2026 · AUDIT 15-K4 — DIE NACHTSCHICHT ÜBER DAS MONATSENDE.
//
//  Die Regel lebt in `logic.js#berechneLohnMonat` (`monthKey(e.date) !== monat`,
//  `e.date` = Starttag) : eine Schicht vom 31. auf den 1. zählt mit allen
//  Stunden und Zuschlägen zum Monat ihres BEGINNS. Hier wird sie nur benannt,
//  nicht ein zweites Mal gerechnet : der Hinweis im Nachweis erscheint, wenn
//  der gezeigte Monat eine solche Schicht hat. Bank :
//  __tests__/k3-lohn-sammelfreigabe-15-h1.test.js (⑤ Monatsgrenze).
// ============================================================
import { monthKey } from "../../lib/dates.js";
import { clean, gleicherName } from "../../lib/format.js";

export const NACHTSCHICHT_MONATSENDE_TEXT =
  "Eine Schicht über Mitternacht zählt mit allen Stunden und Zuschlägen zum Tag und Monat ihres Beginns — auch über das Monatsende.";

const minuten = (hhmm) => {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(hhmm || ""));
  return m ? (+m[1]) * 60 + (+m[2]) : null;
};

/** Beginnt diese Schicht am letzten Tag ihres Monats und endet nach Mitternacht ? */
export function schichtUeberMonatsende(e) {
  if (!e || !e.date) return false;
  const v = minuten(e.von); const b = minuten(e.bis);
  if (v == null || b == null || !(b < v) || b === 0) return false;   // S8 (c-lohn1, 11.11) : finir à 00:00 pile ne déborde pas sur le mois suivant
  const d = new Date(e.date);
  if (Number.isNaN(d.getTime())) return false;
  const morgen = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
  return monthKey(morgen) !== monthKey(d);
}

/** Die Schichten von `name`, die im Monat `monat` beginnen und in den nächsten hineinreichen. */
export const monatsendeSchichten = (einsaetze, monat, name) => (einsaetze || [])
  .filter((e) => e && (!clean(name) || gleicherName(e.name, name)) && monthKey(e.date) === monat
    && schichtUeberMonatsende(e));
