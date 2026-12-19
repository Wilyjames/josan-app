// ============================================================
//  V2 · ÉCRANS · szenarienEcht/schalter.js (compte 3, lot K-SZENARIEN-ECHT, 19.12.2026) — clé concept:v2_szenarien_echt_1219,
//  livrée AUS (fiche docs/schalter/concept-v2-szenarien-echt-1219.md). Sans carte, carte illisible ou valeur ≠ « an » :
//  V2Szenarien suit son chemin d'hier, à l'octet ; rien n'est lu ni calculé ici.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_SZENARIEN_ECHT = "concept:v2_szenarien_echt_1219";
export const v2SzenarienEchtAn = () => { try { return schalterAn(V2_SZENARIEN_ECHT) === true; } catch { return false; } };
