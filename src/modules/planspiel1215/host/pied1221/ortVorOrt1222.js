// PLANSPIEL 1222 · ville-terrain (K8) — le pied des intérieurs « Der Mitarbeiter macht die Stunde » et « Sakra vor Ort » : la chaîne d'une
// personne et sa seule prochaine action. `rang` : en premier ; « Terrain und Telefon » et les autres pieds du lieu suivent, rien n'est retiré.
// Clé planspiel:ville_terrain_1222 (AUS : jamais chargé).
import { villeTerrainAn } from "../plan1222/ville-terrain/schalter.js";
import { TERRAIN_ORT } from "../terrainOrt1221.js";
const ROLLE = Object.freeze({ [TERRAIN_ORT]: "mitarbeiter", "prof.sakra": "sakra" });
export const rang = -10;
export const passt = (id) => { const r = ROLLE[String(id ?? "").trim()]; return r ? { rolle: r } : null; };
export const an = (k) => (k ? villeTerrainAn(k) : villeTerrainAn());
export const laden = () => import("../plan1222/ville-terrain/Pied.jsx").then((m) => m.PiedVorOrt);
