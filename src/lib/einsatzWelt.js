// ============================================================
//  PERF 03.11 · LE STAND DU MONDE QUE `weekEinsaetze` LIT.
//
//  `weekEinsaetze(week)` ne dépend pas que de la semaine : la porte de
//  confirmation (conf / conf2), le constat Durchführung, la règle de pause,
//  le catalogue des fonctions et l'option « Ausfall bezahlt » changent son
//  résultat. Chacun de ces réglages se pose par UN setter ; chacun dit ici
//  qu'il a changé, et le cache (weekEinsaetzeCache.js) jette ce qu'il
//  savait dès que ce compteur bouge.
//
//  Un setter rappelé avec la MÊME valeur (normSd repasse à chaque lecture
//  des Stammdaten) ne fait pas bouger le compteur : la comparaison se fait
//  par source, sur une signature (identité d'objet ou texte).
// ============================================================
import { weltGueteMerken } from "./weltGuete1222.js";
let STAND = 0;
const LETZTE = new Map(); const HOERER = new Set();

/** Le stand courant : il ne fait que croître. */
export function einsatzWeltStand() { return STAND; }

/** Même contenu (JSON : objets, listes, valeurs simples) ? S'arrête à la première différence. */
export function gleicherInhalt(a, b) {
  if (Object.is(a, b)) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object" || Array.isArray(a) !== Array.isArray(b)) return false;
  const k = Object.keys(a); if (k.length !== Object.keys(b).length) return false;
  for (const x of k) if (!Object.prototype.hasOwnProperty.call(b, x) || !gleicherInhalt(a[x], b[x])) return false;
  return true;
}
/** Une GRANDE carte relue (conf, conf2) : un objet neuf au même contenu ne jette plus toutes les semaines dépliées. Une carte vide passe
 *  toujours par la règle d'avant (une lecture tombée pose {} : sa relecture doit être jugée). C2-TEMPO 1223. */
export function einsatzWeltKarte(quelle, karte) {
  const alt = LETZTE.get(quelle);
  if (alt && karte && alt !== karte && typeof alt === "object" && Object.keys(alt).length && gleicherInhalt(alt, karte)) return STAND;
  return einsatzWeltGeaendert(quelle, karte);
}

/** `quelle` a (peut-être) changé. Avec `signatur`, rien ne bouge si la
 *  signature est celle de la dernière fois. */
export function einsatzWeltGeaendert(quelle, signatur) {
  if (arguments.length >= 2) {
    if (LETZTE.has(quelle) && Object.is(LETZTE.get(quelle), signatur)) return STAND;
    LETZTE.set(quelle, signatur);
    weltGueteMerken(quelle);
  }
  STAND += 1;
  for (const f of [...HOERER]) { try { f(STAND); } catch { /* un écouteur en erreur ne bloque aucun setter */ } }
  return STAND;
}
/** C2-PLAN-QUELLEN 1222 : la dernière valeur posée par `quelle` (undefined : jamais posée). */
export function einsatzWeltWert(quelle) { return LETZTE.get(quelle); }
/** PLAN 1222 — être prévenu quand un de ces réglages change (la porte de confirmation arrive après le plan) ; rend la fonction d'arrêt.
 *  Appelé PENDANT le setter : l'écouteur remet son travail à plus tard (microtâche). */
export function einsatzWeltAbonnieren(f) { HOERER.add(f); return () => HOERER.delete(f); }
