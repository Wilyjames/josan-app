// ============================================================
//  30.10.2026 · K3-COCKPIT-29 · K29.29 — EIN LESEFEHLER IST KEINE FEHLENDE AKTE.
//
//  Gemessen am Schirm (Staging, Konto Mitarbeiter, Kaltstart 14:36Z und 14:50Z) :
//  `app_state_eigen_lesen app:stammdaten` fällt mit 57014 (statement timeout) bzw.
//  503 ; `sGet` gibt den Rückfall `null`, `normSd(null)` eine LEERE Mitarbeiterliste,
//  und `maStartZiel` urteilte « keine_akte » — der Mitarbeiter las « Kein
//  Mitarbeiter-Datensatz … wende dich an die Disposition », obwohl seine Akte da ist.
//
//  Die Regel : « keine_akte » gilt nur nach einer GELUNGENEN Lesung. Ist die Lesung
//  von `app:stammdaten` gefallen (lib/leseFehler.js, von `sGet` gemeldet, von einer
//  gelungenen Lesung gelöscht), heißt das Ziel « lesefehler » : der Schirm sagt es
//  und bietet « Erneut laden » (components/LeseFehler.jsx#LeseFehlerHinweis).
//  Eine gefundene Akte bleibt eine gefundene Akte, auch wenn eine Nachlesung fiel.
// ============================================================
import { leseFehlerFuer, leseFehlerErneut } from "./leseFehler.js";

/** Der Schlüssel, aus dem die Akte des Mitarbeiters gelesen wird. */
export const MA_START_QUELLE = "app:stammdaten";

/** Das Urteil von `maStartZiel` (lib/profil-laden.js), nachgeschärft : ist die Lesung der
 *  Stammdaten gefallen, wird aus « keine_akte » « lesefehler ». Alles andere bleibt, wie es ist.
 *  @param {{ziel:string, name:string|null}} ziel  das Ergebnis von `maStartZiel`
 *  @returns {{ ziel: "ma"|"warten"|"keine_akte"|"lesefehler"|"rolle_unbekannt", name: string|null }} */
export function maStartUrteil(ziel, { fehler = leseFehlerFuer(MA_START_QUELLE) } = {}) {
  const z = ziel || { ziel: "warten", name: null };
  if (z.ziel === "keine_akte" && fehler) return { ziel: "lesefehler", name: null };
  return z;
}

/** Ist die Lesung der Stammdaten gerade gefallen ? (für den Text des Ersatzschirms) */
export const maStartLeseFehler = () => !!leseFehlerFuer(MA_START_QUELLE);

/** « Erneut laden » des Ersatzschirms : die Stammdaten neu lesen (eine gelungene Lesung
 *  löscht den Lesefehler, lib/leseFehler.js) und die App IMMER auffrischen lassen
 *  (`refresh({keys:["app:stammdaten"]})`, App.jsx `frischLesen`), auch wenn der Fehler
 *  inzwischen schon gelöscht ist — sonst bliebe `data.stammdaten` die leere Liste.
 *  Nacharbeit Leitstand-3 (30.10.2026) zu K29.29. */
export async function maStartNeuLaden(refresh, { erneut = leseFehlerErneut } = {}) {
  try { await erneut([MA_START_QUELLE]); } catch { /* der Schirm bleibt beim Hinweis */ }
  if (typeof refresh === "function") await refresh({ keys: [MA_START_QUELLE] });
}
