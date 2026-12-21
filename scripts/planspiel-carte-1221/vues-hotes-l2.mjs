// HÔTES L2 · 21.12.2026 (C3, autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221) — banc carte-390.mjs
//  --vues=vues-hotes-l2.mjs --sortie=docs/plan-1217/compte3/captures-planspiel-hotes-l2-1221.
// « avant » : planspiel:v2_tafel_bahnhof_1221 AN, fix:planspiel_l2_ecrans_v2_1221 AUS (« nicht verfügbar ») ;
// « apres » : les deux AN (les écrans V2 réels). DONNÉES INVENTÉES.
import { VUES as L2 } from "./vues-tafel-bahnhof.mjs";
const FIX = "fix:planspiel_l2_ecrans_v2_1221";
const vue = (id) => L2.find((v) => v.id === id);
const mit = (v, neu, query, titel) => ({ ...v, id: neu, query, titel });
const AN = vue("apres-g4-teile").query;
const AN_FIX = `${AN},${FIX}`;
export const VUES = [
  mit(vue("apres-6.4"), "avant-6.2-6.7", AN, "AUS fix · gare 4 › §6.2/§6.3/§6.4/§6.7 : « nicht verfügbar »"),
  mit(vue("apres-4.2"), "avant-4.2", AN, "AUS fix · gare 5 › §4.2 : « nicht verfügbar »"),
  mit(vue("apres-6.4"), "apres-6.4", AN_FIX, "AN fix · gare 4 › §6.4 V2Tafel montée"),
  mit(vue("apres-6.2"), "apres-6.2", AN_FIX, "AN fix · gare 4 › §6.2"),
  mit(vue("apres-6.3"), "apres-6.3", AN_FIX, "AN fix · gare 4 › §6.3"),
  mit(vue("apres-6.7"), "apres-6.7", AN_FIX, "AN fix · gare 4 › §6.7"),
  mit(vue("apres-4.2"), "apres-4.2", AN_FIX, "AN fix · gare 5 › §4.2 V2BelegStand / V2Nachweis"),
];
