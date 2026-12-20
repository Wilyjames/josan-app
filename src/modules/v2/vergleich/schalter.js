// V2 · C2-VERGLEICH (lot F2 = R11, concept 17.3 / 17.4) — la clé `concept:v2_vergleich_1219`, livrée AUS (Empfehlung: an).
// Lecteur pur de la carte (lib/schalterKarte.js, aucun import). Sans carte, carte illisible, toute autre valeur que « an » :
// éteinte → personne n'appelle vergleich/ : app identique à l'octet. Fiche : docs/schalter/concept-v2-vergleich-1219.md.
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_VERGLEICH_SCHALTER = "concept:v2_vergleich_1219";
export function v2VergleichAn() {
  try { return schalterAn(V2_VERGLEICH_SCHALTER) === true; } catch { return false; }
}
