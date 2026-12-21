// HÔTES L6 · 21.12.2026 (C3, autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221) — banc lot-390.mjs --lot=hotes-l6.
// « avant » : planspiel:v2_gedaechtnis_ort_1221 AN, fix:planspiel_l6_ecrans_v2_1221 AUS (« nicht verfügbar ») ; « apres » : les deux AN.
import { VUES as L6 } from "./vues-gedaechtnis.mjs";
const FIX = "fix:planspiel_l6_ecrans_v2_1221";
const vue = (id) => L6.find((v) => v.id === id);
const avant = (id, neu, titel) => ({ ...vue(id), id: neu, titel, tun: vue("nachher-sprung").tun });
const apres = (id, neu, titel) => ({ ...vue(id), id: neu, query: `${vue(id).query},${FIX}`, titel });
export const VUES = [
  avant("nachher-sprung", "avant-bloc", "AUS fix · « Gedächtnis » › bloc V2 : Ergebnis et Nutzen « nicht verfügbar »"),
  apres("nachher-1.3-ergebnis", "apres-1.3-ergebnis", "AN fix · §1.3 Ergebnis (bilan du soir) : la Zwilling-Steuerung montée"),
  apres("nachher-15.1-beweise", "apres-15.1-beweise", "AN fix · §15.1 Beweisstufen"),
  apres("nachher-15.2-lektion", "apres-15.2-lektion", "AN fix · §15.2 Lektion"),
  apres("nachher-18.6-nutzen", "apres-18.6-nutzen", "AN fix · §18.6 Nutzen für Josan"),
];
