// FAUTE-A2-partiels-20 (audit 13.11 ; décision M1 07:48Z : AUD-D16-G5-002 l'emporte sur Q15).
// « UN MOIS SE FERME APRÈS SON DERNIER JOUR » (Wortlaut 156) : l'écran l'interdisait déjà (MonatsAbschluss.jsx,
// `monatLaeuftNoch`) ; la PORTE fermait encore le mois en cours (règle Q15 plus ancienne). INTERRUPTEUR AUS
// `abschluss:nach_monatsende` : AN = la porte refuse aussi le mois en cours (même forcé) ; AUS (Standard) = Q15 :
// tout mois futur refusé, le mois courant permis. Runbook : docs/schalter/abschluss-nach-monatsende.md.
import { schalterAn } from "../../data/backendFlag.js";
import { monatLaeuftNoch } from "./logic.js";
export const NACH_MONATSENDE = "abschluss:nach_monatsende";
export function nachMonatsendeAn() { try { return schalterAn(NACH_MONATSENDE) === true; } catch { return false; } }
/** Le refus (texte) d'une clôture du mois EN COURS, interrupteur AN ; sinon null. `heute` = AAAA-MM-JJ (Berlin). */
export function laufenderMonatFehler(monat, heute, an = nachMonatsendeAn()) {
  return an && monatLaeuftNoch(monat, heute) ? "Ein Monat wird erst nach seinem letzten Tag geschlossen" : null;
}
