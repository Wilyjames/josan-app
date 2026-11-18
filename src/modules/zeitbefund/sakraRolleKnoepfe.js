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
import { AUSFALL_GRUENDE, durchMeta } from "../durchfuehrung/logic.js";

export const SAKRA_ROLLE_KNOEPFE_SCHALTER = "ze:sakra_rolle_knoepfe_aus";

/** La clé. Toute lecture ratée vaut AUS. */
export function sakraRolleKnoepfeAn(lese = schalterAn) {
  try { return lese(SAKRA_ROLLE_KNOEPFE_SCHALTER) === true; } catch { return false; }
}

/** Masquer, dans CETTE vue, ce que le rôle ferme ? Seulement la vue du Sakra, seulement clé AN, et seulement quand
 *  le refus VIENT DU RÔLE : la session est celle d'un Mitarbeiter (istMaRolle → refus ZEIT_MA_NUR_IST, définitif).
 *  Un refus d'une autre nature (droit d'un profil Dispo, Sperre du jour, mois clos, ligne sans Schicht) ne masque rien.
 *  (CTRL 18.11 : « masquer seulement quand la raison est le rôle ».) Pur. */
export function rolleKnoepfeVerstecken(sicht, an, maSitzung) {
  return sicht === "sakra" && an === true && maSitzung === true;
}

/** La Durchführung en LECTURE SEULE (le choix est masqué, l'état ne l'est pas) : « état — motif ». Pur. */
export function durchfuehrungLesen(d, tt = (x) => x) {
  const status = (d && d.status) || "offen";
  const grund = status === "nicht_durchgefuehrt" && d && d.grundId ? AUSFALL_GRUENDE.find((g) => g.id === d.grundId) : null;
  return tt(durchMeta(status).label) + (grund ? " — " + tt(grund.label) : "");
}
