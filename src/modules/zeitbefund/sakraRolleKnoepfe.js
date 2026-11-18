// ============================================================
//  18.11.2026 · Décision du propriétaire (via M6) — MA › Plan › fiche du Sakra, « Zeiterfassung — mein Team »
//  (Zeiterfassung sicht="sakra") : les boutons que le RÔLE Sakra ne peut jamais utiliser dans cette vue sont MASQUÉS
//  au lieu d'être montrés pâles (désactivés) — « An den Nachweis », « An die LNW-Vorbereitung », « Monat abschließen »,
//  « Stunden abrechnen », les gestes de Kasten, Freigeben, Korrektur, Durchführung, Abwesenheit, Rücknahme.
//  Un bouton désactivé pour une AUTRE raison (rien à enregistrer, mois clos, ligne sans Schicht…) reste visible.
//  Sous `read_from["ze:sakra_rolle_knoepfe_aus"] = "an"` (clé NEUVE ; AUS = l'écran d'aujourd'hui, mot pour mot).
//  Aucun serveur, aucune paie : seul l'affichage change ; les portes et leurs refus restent ceux d'hier.
//  Fiche : docs/schalter/ze-sakra-rolle-knoepfe.md. Banc : src/__tests__/ma-sakra-rolle-knoepfe-1118/.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const SAKRA_ROLLE_KNOEPFE_SCHALTER = "ze:sakra_rolle_knoepfe_aus";

/** La clé. Toute lecture ratée vaut AUS. */
export function sakraRolleKnoepfeAn(lese = schalterAn) {
  try { return lese(SAKRA_ROLLE_KNOEPFE_SCHALTER) === true; } catch { return false; }
}

/** Masquer, dans CETTE vue, ce que le rôle ferme ? Seulement la vue du Sakra, seulement clé AN. Pur. */
export function rolleKnoepfeVerstecken(sicht, an) {
  return sicht === "sakra" && an === true;
}
