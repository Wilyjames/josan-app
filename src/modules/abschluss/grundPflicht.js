// FAUTE-A2-partiels-25 (audit 13.11) — « Trotzdem schließen » (erzwungen) SANS motif.
// Règle 17-M3 : motif obligatoire ; elle n'était tenue que par l'écran (dialogTexte.js). La porte acceptait
// `erzwungen: true` sans `notiz` (scripts, portes legacy, reprise). INTERRUPTEUR AUS `abschluss:grund_pflicht` :
// AN = la porte refuse erzwungen sans motif ; AUS (Standard) = comme aujourd'hui. Retire un chemin d'écriture → AUS.
// Toujours (sans interrupteur, rien ne se perd) : le motif de CHAQUE clôture entre au `verlauf` du mois.
// Runbook : docs/schalter/abschluss-grund-pflicht.md.
import { schalterAn } from "../../data/backendFlag.js";
export const GRUND_PFLICHT = "abschluss:grund_pflicht";
export function grundPflichtAn() { try { return schalterAn(GRUND_PFLICHT) === true; } catch { return false; } }
/** Le refus (texte) d'une clôture forcée sans motif, interrupteur AN ; sinon null. */
export function erzwungenOhneGrund({ erzwungen, notiz } = {}, an = grundPflichtAn()) {
  return an && erzwungen && !String(notiz == null ? "" : notiz).trim() ? "Trotzdem schließen braucht einen Grund." : null;
}
