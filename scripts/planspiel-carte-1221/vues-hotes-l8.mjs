// HÔTES L8 · 21.12.2026 (C3, autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221) — banc carte-390.mjs
//  --vues=vues-hotes-l8.mjs --sortie=docs/plan-1217/compte3/captures-planspiel-hotes-l8-1221.
// « avant » : planspiel:v2_kanal_ort_1221 AN, fix:planspiel_l8_ecrans_v2_1221 AUS (« nicht verfügbar ») ; « apres » : les deux AN.
import { VUES as L8 } from "./vues-kanal-ort.mjs";
const FIX = "fix:planspiel_l8_ecrans_v2_1221";
const v = L8.find((x) => x.id === "apres-4.1-tausch");
export const VUES = [
  { ...v, id: "avant-4.1-tausch", titel: "AUS fix · §4.1 Tausch : « nicht verfügbar »" },
  { ...v, id: "apres-4.1-tausch", query: `${v.query},${FIX}`, titel: "AN fix · §4.1 Tausch : le Verlauf réel (TauschVerlauf)" },
];
