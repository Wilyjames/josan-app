// Z2, 25.12.2026 — « Gib mir die Statistik für November als PDF » : Wily merkt den Wunsch, öffnet die Rentabilität, und der Schirm lädt die Datei mit SEINEM Knopf herunter.
// Gerechnet wird nur dort. Der Wunsch gilt einmal und nur zwei Minuten ; er liegt im Speicher des Fensters und geht nirgendwohin.
import { PERIODEN, periodeSchreiben } from "./logic.js";
export const EXPORT_ARTEN = Object.freeze(["pdf", "excel", "csv", "datev"]);
let wunsch = null; const FRIST = 120000;
export function exportWuenschen({ art, periode, anker } = {}, jetzt = Date.now()) {
  if (!EXPORT_ARTEN.includes(art) || !PERIODEN.includes(periode) || !/^\d{4}-\d{2}-\d{2}$/u.test(String(anker || ""))) return false;
  wunsch = { art, periode, anker, um: jetzt }; try { periodeSchreiben(globalThis.sessionStorage, periode); } catch { /* ohne Speicher öffnet der Schirm mit dem Jahr */ } return true;
}
const gueltig = (jetzt) => (wunsch && jetzt - wunsch.um <= FRIST ? wunsch : null);
/** Mit diesem Tag öffnet der Schirm. `null` : heute, wie immer. */
export const exportAnker = (jetzt = Date.now()) => { const w = gueltig(jetzt); return w ? new Date(`${w.anker}T12:00:00`) : null; };
/** Einmal : danach ist der Wunsch weg. */
export function exportNehmen(jetzt = Date.now()) { const w = gueltig(jetzt); wunsch = null; return w ? w.art : null; }
export const exportSteht = (jetzt = Date.now()) => !!gueltig(jetzt);
