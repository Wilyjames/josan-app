// ============================================================
//  V2 · PILOT · profilTor.js (compte 2, C2-PILOT-PROFIL, lot F10) — le lecteur de la clé maître concept:v2_pilot_profil_1219
//  et la porte par profil pour un hôte V2. Livrée AUS : absente, illisible, ≠ « an » → `v2PilotProfilAn()` faux et
//  `v2SichtbarFuer(clé, profil)` = `schalterAn(clé)`, exactement comme aujourd'hui. Fiche : docs/schalter/concept-v2-pilot-profil-1219.md.
// ============================================================
import { readFromKarte, schalterAn } from "../../../lib/schalterKarte.js";
import { sichtbarFuer } from "./profilSchalter.js";

export const V2_PILOT_PROFIL_SCHALTER = "concept:v2_pilot_profil_1219";
export const v2PilotProfilAn = () => { try { return schalterAn(V2_PILOT_PROFIL_SCHALTER) === true; } catch { return false; } };
/** La porte d'un écran V2 pour un profil, sur la carte déjà chargée (aucune lecture de plus). */
export function v2SichtbarFuer(key, profil) {
  try { return sichtbarFuer(key, profil, readFromKarte()); } catch { return false; }
}
