// ============================================================
//  PLANSPIEL 1222 · K12 — LES QUATRE MODES ET LE POSTE DE DIRECTION, DANS LA VILLE (concept V2 10.1 à 10.4, 10.7).
//  Clé planspiel:ville_modi_1222, livrée AUS. AUS (absente ou ≠ "an") : teil.js n'est jamais chargé
//  (branchement commun : ../compte4/tor.js), la ville d'hier à l'octet. AN : la MÊME ville ; un bandeau de modes, un poste dans le panneau d'aujourd'hui et des
//  marques sur les vrais bâtiments. Rien n'est retiré. Fiche : docs/schalter/planspiel-ville-modi-1222.md.
// ============================================================
import { schalterAn } from "../../../../../lib/schalterKarte.js";

export const VILLE_MODI_SCHALTER = "planspiel:ville_modi_1222";
export function villeModiAn(an = schalterAn) {
  try { return an(VILLE_MODI_SCHALTER) === true; } catch { return false; }
}
/** La suite (23.12.2026) : le réseau d'un service, ce qui n'a abouti qu'en partie, l'aller-retour avec le Wochenplan. Livrée AUS ; demande aussi la clé des modes. AUS : les modes d'hier. */
export const MODI_NETZ_SCHALTER = "planspiel:ville_modi_netz_1223";
export function modiNetzAn(an = schalterAn) {
  try { return villeModiAn(an) && an(MODI_NETZ_SCHALTER) === true; } catch { return false; }
}
