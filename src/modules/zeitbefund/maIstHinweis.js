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
//  AFFICHAGE SEUL. Rien ici ne calcule la paie. Les deux phrases se LISENT à
//  leur source, jamais recopiées :
//   · la tolérance : `stammdaten.istToleranz` (défaut 15, lib/lohn.js) ;
//   · les pauses : la phrase est DÉRIVÉE de `pauseMinFor` lui-même (lib/lohn.js),
//     la fonction que la paie applique, pour le jour de la Schicht. On la sonde
//     minute par minute et on note où la pause change : ainsi « ≥ » ou « > »,
//     l'échéance LN-Konformität (pausenregelAb, pause6hAb) et une règle
//     réglée dans les Stammdaten sont suivies sans rien recopier. Lire les seuils
//     bruts de PAUSENREGEL était FAUX (verdict C.rel-k4 : 6 h → la phrase disait
//     30 min, la paie 0).
//  Les phrases sont en allemand ; elles ne sont PAS au dictionnaire des langues.
// ============================================================
import { pauseMinFor } from "../../lib/lohn.js";
import { schalterAn } from "../../data/backendFlag.js";

// T42 · P1 P57 — read_from["zeit:ist_hinweis_strikt"], AUS par défaut. AN : le seuil « > » se reconnaît à
// TOUTE minute (sonde d'une demi-minute avant le changement), pas seulement à l'heure pleine. AUS : aujourd'hui.
export const IST_HINWEIS_STRIKT_SCHALTER = "zeit:ist_hinweis_strikt";
export function istHinweisStriktAn() { try { return schalterAn(IST_HINWEIS_STRIKT_SCHALTER) === true; } catch { return false; } }

const TOLERANZ_STANDARD = 15;

/** Les paliers de pause tels que `pauseMinFor` les applique pour `datum` :
 *  [{ ab: minutes brutes où la pause change, strikt: ">" au lieu de "≥", min }]. */
export function pausenStufen(datum = null, pause = pauseMinFor, { strikteSonde = istHinweisStriktAn() } = {}) {
  const stufen = [];
  let vorher = 0;
  for (let m = 1; m <= 16 * 60; m++) {
    const p = pause(m, datum);
    if (p !== vorher) {
      // AUS : « plus de 6 h » se reconnaît seulement à l'heure pleine (la première minute qui change est 6 h 01).
      // AN (P57) : à toute minute — si la pause a DÉJÀ changé une demi-minute avant `m`, le seuil est « > m − 1 ».
      const strikt = strikteSonde ? pause(m - 0.5, datum) === p : m % 60 === 1;
      stufen.push({ std: strikt ? (m - 1) / 60 : m / 60, strikt, min: p });
      vorher = p;
    }
  }
  return stufen;
}

const stdText = (x) => String(Math.round(x * 100) / 100).replace(".", ",");

/** Les deux phrases, en allemand. `datum` = le jour de la Schicht (ISO) ; sans
 *  lui, la règle SANS date, exactement comme `pauseMinFor(m)` sans date. */
export function maIstHinweise(stammdaten, datum = null, pause = pauseMinFor) {
  const roh = stammdaten && stammdaten.istToleranz;
  const tol = Number.isFinite(Number(roh)) && roh !== null && roh !== "" ? Number(roh) : TOLERANZ_STANDARD;
  const abweichung = tol > 0
    ? `Mehr als ${tol} Min. neben dem Plan: die Einsatzleitung prüft. Bis dahin zählt der Plan.`
    : "Jede Abweichung vom Plan prüft die Einsatzleitung. Bis dahin zählt der Plan.";
  const stufen = pausenStufen(datum, pause)
    .map((s) => `${s.strikt ? "mehr als" : "ab"} ${stdText(s.std)} Std. → ${s.min} Min.`);
  const pauseText = stufen.length
    ? `Pausen laut Pausenregel (Stammdaten, einstellbar): ${stufen.join(", ")}`
    : "Pausen laut Pausenregel (Stammdaten, einstellbar): keine Pause.";
  return [abweichung, pauseText];
}
