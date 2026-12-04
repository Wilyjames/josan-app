// ============================================================
//  M10-C5 (04.12.2026, équipe C Offenbach) — D-C2-5 (décision M10 pt 55) : la règle d'or « signature du bureau avant la
//  Freigabe » rétablie À L'ÉCRAN pour un LN Büro né du plan. Aujourd'hui `bueroFreigabeRefus` ne reconnaît le LN Büro que par
//  son gabarit, sa `variante` (posée seulement À la signature de la zone bureau) ou le projet passé par l'appelant
//  (DokumentAnsicht ne le passe pas) : un LN né du plan (`lnProjekt` posé, sans variante) se libérait SANS signature.
//  Clé CLIENT `ln:freigabe_buero_lnprojekt_1204`, AUS = hier. AN : un document qui porte `lnProjekt` est un LN Büro pour la garde.
//  Fiche : docs/schalter/ln-freigabe-buero-lnprojekt-1204.md. Côté serveur, l'envoi est gardé par ln:mail_signatur_pflicht_1204.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const FREIGABE_BUERO_LNPROJEKT_SCHALTER = "ln:freigabe_buero_lnprojekt_1204";
export function freigabeBueroLnProjektAn() {
  try { return schalterAn(FREIGABE_BUERO_LNPROJEKT_SCHALTER) === true; } catch { return false; }
}
/** Le document est-il un LN Büro par son rattachement au projet (lnProjekt) ? Clé AUS : false. */
export function bueroDurchLnProjekt(dokument, { an = freigabeBueroLnProjektAn() } = {}) {
  return !!(an && dokument && typeof dokument === "object" && typeof dokument.lnProjekt === "string" && dokument.lnProjekt.trim());
}
