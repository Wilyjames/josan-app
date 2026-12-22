// ============================================================
//  C2-PS-INTERIEURS-3 · 22.12.2026 — LA CLÉ de l'intérieur modèle « Einsatzleitung » du Planspiel (AUS par défaut).
//  Avis du Chef (22.12) : « Les intérieurs ne sont pas là, les interactions sont nulles. » Fiche :
//  docs/schalter/planspiel-innen-modell-einsatzleitung-1222.md. AUS, absente ou illisible : l'intérieur d'hier, à l'octet.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const INNEN_MODELL_SCHALTER = "planspiel:innen_modell_einsatzleitung_1222";
/** Le domaine sous lequel l'hôte rend cet intérieur (sa vue : host/innenAnsichten.js#ZUSATZ_ANSICHTEN). */
export const INNEN_MODELL_DOMAENE = "einsatzmodell";
export const INNEN_MODELL_PROFIL = "einsatzleiter";

export function innenModellAn(an = schalterAn) {
  try { return typeof an === "function" && an(INNEN_MODELL_SCHALTER) === true; } catch { return false; }
}
