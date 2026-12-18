// V2 · C2-EQUIPES (compte 2, lot 7) — la clé du lot « Arbeit der 15 Profile » : `concept:v2_arbeit_1219`, livrée AUS.
// Lecteur pur de la carte (même lecteur que le lot scénario).
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_ARBEIT_SCHALTER = "concept:v2_arbeit_1219";
export function v2ArbeitAn() {
  try { return schalterAn(V2_ARBEIT_SCHALTER) === true; } catch { return false; }
}
