// ============================================================
//  V2-TERRAIN (plan 1217, fenêtre V2-TERRAIN) — la clé de l'écran « Terrain et téléphone » (concept 10.5, trou T3 de C26).
//  concept:v2_ecran_terrain_1217, livrée AUS. Lecteur pur de la carte (lib/schalterKarte.js). Sans carte, carte illisible,
//  toute autre valeur que « an » : éteinte → les hôtes (Heute de l'app MA, Lage) rendent exactement ce qu'ils rendaient.
//  Fiche : docs/schalter/concept-v2-ecran-terrain-1217.md.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_ECRAN_TERRAIN = "concept:v2_ecran_terrain_1217";
export const terrainAn = () => { try { return schalterAn(V2_ECRAN_TERRAIN) === true; } catch { return false; } };
