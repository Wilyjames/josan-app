// ============================================================
//  ma-v19-angleich 2a-b (07.11.2026) — CE QUE LE MITARBEITER LIT SOUS « ZEITEN
//  ERFASSEN ».
//
//  La maquette v19 (Mitarbeiter-App) montre, sous la saisie de l'Ist-Zeit, deux
//  phrases : la tolérance (« mehr als 15 Min. neben dem Plan : die
//  Einsatzleitung prüft, bis dahin zählt der Plan ») et la règle des pauses
//  (« ab 5 Std. → 30 Min., ab 9 Std. → 45 Min., ab 10 Std. → 60 Min. »). Il n'y
//  a PAS de champ Pause : la saisie reste von/bis.
//
//  AFFICHAGE SEUL. Rien ici ne calcule la paie. Les deux chiffres se LISENT à
//  leur source — `stammdaten.istToleranz` (défaut 15, lib/lohn.js) et
//  `PAUSENREGEL` (lib/lohn.js) — jamais recopiés : une règle réglée à 5 / 9 / 10
//  dans les Stammdaten change la phrase sans toucher ce fichier.
// ============================================================
import { PAUSENREGEL } from "../../lib/lohn.js";

const TOLERANZ_STANDARD = 15;

/** Les deux phrases, en allemand (`tt` les dit dans les cinq autres langues). */
export function maIstHinweise(stammdaten, regel = PAUSENREGEL) {
  const roh = stammdaten && stammdaten.istToleranz;
  const tol = Number.isFinite(Number(roh)) && roh !== null && roh !== "" ? Number(roh) : TOLERANZ_STANDARD;
  const abweichung = tol > 0
    ? `Mehr als ${tol} Min. neben dem Plan: die Einsatzleitung prüft. Bis dahin zählt der Plan.`
    : "Jede Abweichung vom Plan prüft die Einsatzleitung. Bis dahin zählt der Plan.";
  const stufen = (Array.isArray(regel) ? regel : [])
    .filter((r) => r && Number.isFinite(Number(r.h)) && Number.isFinite(Number(r.min)))
    .sort((a, b) => a.h - b.h)
    .map((r) => `ab ${r.h} Std. → ${r.min} Min.`);
  const pause = stufen.length
    ? `Pausen laut Pausenregel (Stammdaten, einstellbar): ${stufen.join(", ")}`
    : "Pausen laut Pausenregel (Stammdaten, einstellbar).";
  return [abweichung, pause];
}
