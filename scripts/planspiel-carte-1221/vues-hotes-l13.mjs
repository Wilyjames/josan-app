// HÔTES L13 · 21.12.2026 (C3, autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221) — banc carte-390.mjs
//  --vues=vues-hotes-l13.mjs --sortie=docs/plan-1217/compte3/captures-planspiel-hotes-l13-1221.
// « avant » : planspiel:fiche_vertrag_1221 AN, fix:planspiel_l13_ecrans_v2_1221 AUS ; « apres » : les deux AN.
import { VUES as L13 } from "./vues-fiche-vertrag-1221.mjs";
const FIX = "fix:planspiel_l13_ecrans_v2_1221";
const vue = (id) => L13.find((x) => x.id === id);
const mit = (id, neu, fix, titel) => ({ ...vue(id), id: neu, query: fix ? `${vue(id).query},${FIX}` : vue(id).query, titel });
export const VUES = [
  mit("apres-fiche-teil", "avant-fiche-zeit", false, "AUS fix · fiche « Zeit » › Vertragsprüfung / Neu gerechnet"),
  mit("apres-fiche-g4", "avant-fiche-g4", false, "AUS fix · fiche gare 4 › Vertragsprüfung"),
  mit("apres-fiche-teil", "apres-fiche-zeit", true, "AN fix · fiche « Zeit » › Vertragsprüfung / Neu gerechnet réels"),
  mit("apres-fiche-g4", "apres-fiche-g4", true, "AN fix · fiche gare 4 › Vertragsprüfung réelle"),
];
