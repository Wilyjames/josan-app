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

/** `quelle` a (peut-être) changé. Avec `signatur`, rien ne bouge si la
 *  signature est celle de la dernière fois. */
export function einsatzWeltGeaendert(quelle, signatur) {
  if (arguments.length >= 2) {
    if (LETZTE.has(quelle) && Object.is(LETZTE.get(quelle), signatur)) return STAND;
    LETZTE.set(quelle, signatur);
    weltGueteMerken(quelle);
  }
  STAND += 1;
  for (const f of HOERER) { try { f(quelle); } catch { /* un auditeur ne casse pas un réglage */ } }
  return STAND;
}

/** C2-PLAN-QUELLEN 1222 (fix:lesung_vollstaendig_1222) : la dernière valeur posée par `quelle` (undefined : jamais posée), et être prévenu. */
export function einsatzWeltWert(quelle) { return LETZTE.get(quelle); }
export function einsatzWeltAbonnieren(f) { HOERER.add(f); return () => HOERER.delete(f); }
