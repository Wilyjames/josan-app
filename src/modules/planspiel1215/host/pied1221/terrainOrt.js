// L9 P-V2-TERRAIN-ORT · 21.12.2026 (C3) — le pied du lieu « Der Mitarbeiter macht die Stunde » (registre host/innenPied1221.js).
// Clé planspiel:v2_terrain_ort_1221.
import { terrainOrtAn, TERRAIN_ORT } from "../terrainOrt1221.js";
export const passt = (id) => (id != null && String(id).trim() === TERRAIN_ORT ? { ort: TERRAIN_ORT } : null);
export const an = (k) => (k ? terrainOrtAn(k) : terrainOrtAn());
export const laden = () => import("../TerrainOrt1221.jsx").then((m) => m.TerrainOrt);
