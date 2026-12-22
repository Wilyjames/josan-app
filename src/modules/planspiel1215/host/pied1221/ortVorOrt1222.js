// PLANSPIEL 1222 · ville-terrain (K8) — le pied des intérieurs « Der Mitarbeiter macht die Stunde » et « Sakra vor Ort » : la chaîne d'une
// personne et sa seule prochaine action. Lu avant terrainOrt.js (ordre des noms de fichiers) ; il rend AUSSI la section « Terrain und
// Telefon » d'hier quand sa clé est AN : rien n'est retiré. Clé planspiel:ville_terrain_1222 (AUS : jamais chargé, le pied d'hier).
import { villeTerrainAn } from "../plan1222/ville-terrain/schalter.js";
import { terrainOrtAn, TERRAIN_ORT } from "../terrainOrt1221.js";
const ROLLE = Object.freeze({ [TERRAIN_ORT]: "mitarbeiter", "prof.sakra": "sakra" });
export const passt = (id) => { const r = ROLLE[String(id ?? "").trim()]; return r ? { rolle: r } : null; };
export const an = (k) => (k ? villeTerrainAn(k) : villeTerrainAn());
export const laden = () => import("../plan1222/ville-terrain/Pied.jsx").then((m) => (terrainOrtAn() ? import("../TerrainOrt1221.jsx").then((t) => m.piedMit(t.TerrainOrt)) : m.piedMit(null)));
