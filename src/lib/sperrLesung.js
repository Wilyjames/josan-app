// ============================================================
//  30.10.2026 · K3 SPERRE-FAILCLOSED (Audit Business 17-M4, 16-K5 ;
//  GESAMT-K3 Welle 3 « Sperre fail-closed als eine Regel »).
//
//  `sGet` rend, quand la lecture tombe, le dernier état connu ou le REPLI
//  (`{}`) — pour un verrou de mois, le repli veut dire « ouvert ». Un 401, un
//  délai dépassé, une 5xx : le mois clos devenait modifiable, et l'écriture
//  partait en file pour se rejouer plus tard dans le mois payé (fail-open).
//
//  UNE SEULE RÈGLE pour les verrous (Monatsabschluss, Büro-Abschluss ; la
//  Lohn-Freigabe a déjà la sienne au gel 39 : S5 `lohn:freigabe_sperre_lesefehler`) :
//   · `sperrLesen(key, fb, { streng })` rend `{ wert, sicher }`. Sûr = la
//     lecture a ATTEINT le serveur (`frischGelesen`). Hors ligne
//     (navigator.onLine === false), le dernier état connu fait foi — sauf en
//     mode `streng` (l'argent du Büro et de la paie : 16-K5).
//   · un verrou lu « pas sûr » ne s'ouvre PAS : il est « unbekannt », et qui
//     écrit refuse (`sperreUnbekanntFehler`) — jamais une mise en file.
//  Bancs : src/__tests__/k3-sperre/sperre-failclosed.test.js
// ============================================================
import { sGet, frischGelesen } from "./storage.js"; import * as speicher from "./storage.js"; import { leseFehlerFuer } from "./leseFehler.js"; import { schalterAn } from "../data/backendFlag.js";

// P1 P27 (train 41, couloir LE-a, 14.11.2026) — interrupteur read_from["lohn:sperre_failclosed"], AUS par défaut.
// AUS : chaque porte lit son verrou comme avant (le repli `{}` ouvre) ; EIN : la règle ci-dessus.
// Les portes demandent `sperreFailClosedAn()` avant d'appeler ce module. Fiche : docs/schalter/lohn-sperre-failclosed.md
export const SPERRE_FAILCLOSED_SCHALTER = "lohn:sperre_failclosed";
export function sperreFailClosedAn() { try { return schalterAn(SPERRE_FAILCLOSED_SCHALTER); } catch { return false; } }

export const SPERRE_UNBEKANNT_TEXT = "Sperrstand nicht lesbar — die Änderung ist gesperrt, bis er wieder gelesen werden kann. Bitte erneut versuchen.";

const offline = () => { try { return typeof navigator !== "undefined" && navigator.onLine === false; } catch { return false; } };

/** Z3 26.12 (netz:nicht_warten_1226) : le tunnel, où le téléphone se croit en ligne, vaut « hors ligne », si l'appareil a une copie datée du verrou. */
const stumm = (key) => { try { return speicher.netzStummMitKopie(key) === true; } catch { return false; } };

/** Après un `sGet(key)` : peut-on se fier à ce qu'il a rendu pour OUVRIR le verrou ? */
export function sperrSicher(key, { streng = false } = {}) {
  let frisch;
  try { frisch = !!frischGelesen(key); } catch { frisch = true; }   // doublure de banc sans `frischGelesen` : le comportement d avant
  try { if (leseFehlerFuer(key)) frisch = false; } catch { /* doublure sans leseFehler */ }   // P27 : la même certitude que H3 (abschluss/monatUnlesbar.js#monatSicherGelesen)
  return frisch || (!streng && (offline() || stumm(key)));
}

/** Lit une clé de verrou ; `sicher` dit si l'on peut s'y fier pour OUVRIR. */
export async function sperrLesen(key, fb, { streng = false } = {}) {
  let wert;
  try { wert = await sGet(key, fb); } catch { return { wert: fb, sicher: false }; }
  return { wert, sicher: sperrSicher(key, { streng }) };
}

/** Le doute se voit : une trace et un événement (`josan:sperre-unbekannt`), sans rien bloquer d'autre. */
export function sperreUnbekanntMelden(key, monat) {
  try { console.warn(`[sperre] ${key} ${monat || ""} : Stand nicht lesbar — gesperrt (fail-closed)`); } catch { /* sans console */ }
  try { if (typeof window !== "undefined" && typeof window.dispatchEvent === "function" && typeof CustomEvent === "function") window.dispatchEvent(new CustomEvent("josan:sperre-unbekannt", { detail: { key, monat: monat || null } })); } catch { /* hors navigateur */ }
}

/** Le refus d'une écriture dont le verrou n'a pas pu être lu. */
export function sperreUnbekanntFehler(was, monat) {
  const e = new Error(`${was} ${monat}: ${SPERRE_UNBEKANNT_TEXT}`);
  e.sperreUnbekannt = true;
  return e;
}
