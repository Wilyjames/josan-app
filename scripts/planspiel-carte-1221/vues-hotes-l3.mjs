// HÔTES L3 · 21.12.2026 (C3, autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221) — banc carte-390.mjs
//  --vues=vues-hotes-l3.mjs --sortie=docs/plan-1217/compte3/captures-planspiel-hotes-l3-1221.
// « avant » : planspiel:v2_zeit_ort_1221 AN, fix:planspiel_l3_ecrans_v2_1221 AUS (« nicht verfügbar ») ; « apres » : les deux AN.
import { VUES as L3 } from "./vues-zeit-ort-1221.mjs";
const FIX = "fix:planspiel_l3_ecrans_v2_1221";
const vue = (id) => L3.find((v) => v.id === id);
const mit = (v, neu, fix, titel) => ({ ...v, id: neu, query: fix ? `${v.query},${FIX}` : v.query, titel });
export const VUES = [
  mit(vue("apres-13-2-13-4-13-5"), "avant-13-2-13-4-13-5", false, "AUS fix · §13.2 / §13.4 / §13.5 : « nicht verfügbar »"),
  mit(vue("apres-13-6"), "avant-13-6", false, "AUS fix · §13.6 : « nicht verfügbar »"),
  mit(vue("apres-13-2-13-4-13-5"), "apres-13-2-13-4-13-5", true, "AN fix · §13.2 / §13.4 / §13.5 : l'écran Zeit V2"),
  mit(vue("apres-13-6"), "apres-13-6", true, "AN fix · §13.6 Folgewoche, Variante"),
];
