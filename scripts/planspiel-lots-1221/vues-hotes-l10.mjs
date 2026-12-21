// HÔTES L10 · 21.12.2026 (C3, autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221) — banc lot-390.mjs --lot=hotes-l10.
// « avant » : planspiel:v2_assistent_stimme_1221 AN, fix:planspiel_l10_ecrans_v2_1221 AUS ; « apres » : les deux AN (rahmenZeilen).
import { VUES as L10 } from "./vues-assistent-stimme.mjs";
const FIX = "fix:planspiel_l10_ecrans_v2_1221";
const vue = (id) => L10.find((v) => v.id === id);
const avant = (id, neu, titel) => ({ ...vue(id), id: neu, titel });
const apres = (id, neu, titel) => ({ ...vue(id), id: neu, query: `${vue(id).query},${FIX}`, titel });
export const VUES = [
  avant("nachher-15.3-motor-annehmen", "avant-15.3-annehmen", "AUS fix · « Baustelle annehmen? » › So wurde gerechnet"),
  avant("nachher-15.3-motor-fahrer", "avant-15.3-fahrer", "AUS fix · « Fahrer fällt aus » › So wurde gerechnet"),
  apres("nachher-15.3-motor-annehmen", "apres-15.3-annehmen", "AN fix · « Baustelle annehmen? » › So wurde gerechnet : les six lignes du cadre"),
  apres("nachher-15.3-motor-fahrer", "apres-15.3-fahrer", "AN fix · « Fahrer fällt aus » › So wurde gerechnet : les six lignes du cadre"),
];
