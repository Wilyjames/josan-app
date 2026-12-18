// ============================================================
//  V2-MZ (plan 1217, fenêtre V2-MZ) — la clé de l'apport V2 dans « Mein digitaler Zwilling » pour le bureau (concept 10.4).
//  concept:v2_ecran_mz_1217, livrée AUS. Lecteur pur de la carte (lib/schalterKarte.js). Sans carte, carte illisible,
//  toute autre valeur que « an » : éteinte → l'hôte rend exactement ce qu'il rendait (aucun nœud, aucun calcul).
//  Fiche : docs/schalter/concept-v2-ecran-mz-1217.md.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_ECRAN_MZ = "concept:v2_ecran_mz_1217";
export const v2MzAn = () => { try { return schalterAn(V2_ECRAN_MZ) === true; } catch { return false; } };
