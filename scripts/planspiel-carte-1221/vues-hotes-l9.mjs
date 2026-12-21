// HÔTES L9 · 21.12.2026 (C3, autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221) — banc carte-390.mjs
//  --vues=vues-hotes-l9.mjs --sortie=docs/plan-1217/compte3/captures-planspiel-hotes-l9-1221.
// « avant » : planspiel:v2_terrain_ort_1221 AN, fix:planspiel_l9_ecrans_v2_1221 AUS (« nicht verfügbar ») ; « apres » : les deux AN.
import { VUES as L9 } from "./vues-terrain-ort.mjs";
const FIX = "fix:planspiel_l9_ecrans_v2_1221";
const vue = (id) => L9.find((x) => x.id === id);
export const VUES = [
  { ...vue("apres-10.5-heute"), id: "avant-10.5-heute", titel: "AUS fix · §10.5 Heute auf den Baustellen : « nicht verfügbar »" },
  { ...vue("apres-10.5-telefon"), id: "avant-10.5-telefon", titel: "AUS fix · §10.5 Telefon : « nicht verfügbar »" },
  { ...vue("apres-10.5-heute"), id: "apres-10.5-heute", query: `${vue("apres-10.5-heute").query},${FIX}`, titel: "AN fix · §10.5 Heute auf den Baustellen (V2TerrainLeitung)" },
  { ...vue("apres-10.5-telefon"), id: "apres-10.5-telefon", query: `${vue("apres-10.5-telefon").query},${FIX}`, titel: "AN fix · §10.5 Telefon (Kopie, TerrainMaKarte)" },
];
