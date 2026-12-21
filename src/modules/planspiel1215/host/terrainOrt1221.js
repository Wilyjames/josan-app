// ============================================================
//  PLANSPIEL · L9 P-V2-TERRAIN-ORT (compte 3, 21.12.2026, ordre n°138) — l'écran Terrain V2 (concept §10.5 : ce que voit le
//  téléphone d'un salarié, et le terrain du jour pour le bureau) DANS le lieu « Der Mitarbeiter macht die Stunde » (prof.mitarbeiter).
//  Clé planspiel:v2_terrain_ort_1221, livrée AUS (lecteur pur de la carte : exactement « an »).
//  AUS : rien n'est chargé, l'intérieur du lieu ne reçoit aucun pied → Planspiel identique à l'octet.
//  AN : la section « Terrain und Telefon » (host/TerrainOrt1221.jsx, chargée à la demande) MONTE les écrans existants de
//  v2/ansicht/terrain : V2TerrainLeitung (le jour sur les Baustellen, réel ou copie marquée) et TerrainMaKarte sur la COPIE inventée
//  (maFiktiv, bandeau « Kopie ») : la forme de l'écran du téléphone, sans nom. Branché par host/pied1221/terrainOrt.js.
//  PUR : aucune horloge, aucune lecture de données, aucune écriture.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const TERRAIN_ORT_SCHALTER = "planspiel:v2_terrain_ort_1221";
export function terrainOrtAn(an = schalterAn) {
  try { return an(TERRAIN_ORT_SCHALTER) === true; } catch { return false; }
}
/** Le lieu « Der Mitarbeiter macht die Stunde » de la ville. */
export const TERRAIN_ORT = "prof.mitarbeiter";
/** La clé de l'écran Terrain lui-même (les deux vues montées la portent déjà ailleurs). */
export const ECRAN_TERRAIN = "concept:v2_ecran_terrain_1217";
export function ecranTerrainZustand(an = schalterAn) {
  try { return an(ECRAN_TERRAIN) === true ? "an" : "aus"; } catch { return "aus"; }
}
