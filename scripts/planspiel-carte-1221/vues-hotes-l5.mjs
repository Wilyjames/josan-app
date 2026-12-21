// HÔTES L5 · 21.12.2026 (C3, autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221) — banc carte-390.mjs
//  --vues=vues-hotes-l5.mjs --sortie=docs/plan-1217/compte3/captures-planspiel-hotes-l5-1221.
// « avant » : planspiel:v2_wenn_r3_1221 AN, fix:planspiel_l5_ecrans_v2_1221 AUS (la cause dite) ; « apres » : les deux AN (V2Modi).
import { VUES as L5 } from "./vues-wenn-r3-1221.mjs";
const FIX = "fix:planspiel_l5_ecrans_v2_1221";
const v = L5.find((x) => x.id === "apres-10-3-10-7-blockiert");
export const VUES = [
  { ...v, id: "avant-10-3-10-7", titel: "AUS fix · §10.3 §10.7 Digitaler Zwilling : la cause dite" },
  { ...v, id: "apres-10-3-10-7", query: `${v.query},${FIX}`, titel: "AN fix · §10.3 §10.7 Digitaler Zwilling : V2Modi monté" },
];
