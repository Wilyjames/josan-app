// MA-TELEFON (23.12.2026) — « Zurück » du téléphone ferme la feuille (rueckTaste.js), pour les feuilles qui ne peuvent pas porter le crochet elles-mêmes.
// Avant : « Urlaub » et « Panne melden » restaient ouvertes pendant que la page changeait derrière ; « Verlust melden » quittait Material avec la saisie.
import { useRueckTaste } from "./rueckTaste.js";

export default function RueckTaste({ zu }) { useRueckTaste(true, zu); return null; }
