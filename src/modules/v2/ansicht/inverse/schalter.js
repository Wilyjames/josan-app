// ============================================================
//  V2 · ÉCRANS · inverse/schalter.js (C2-INVERSE, lot 5) — clé concept:v2_inverse_1219, livrée AUS (fiche
//  docs/schalter/concept-v2-inverse-1219.md, Empfehlung: an). Le niveau stratégique (concept 8.5) n'est visible
//  QUE pour la Geschäftsführung (drole « chefin ») et l'Administrator (« master »). Sans carte, carte illisible,
//  valeur ≠ « an », autre profil, aucun acteur : rien n'est rendu, rien n'est calculé.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { verlaufAkteur } from "../../../../lib/akteurKarte.js";

export const V2_INVERSE = "concept:v2_inverse_1219";
export const GF_PROFILE = Object.freeze(["chefin", "master"]);

export const v2InverseAn = () => { try { return schalterAn(V2_INVERSE) === true; } catch { return false; } };
export function istGeschaeftsfuehrung(drole) {
  const d = drole === undefined ? ((verlaufAkteur() || {}).drole) : drole;
  return GF_PROFILE.includes(String(d == null ? "" : d).trim());
}
