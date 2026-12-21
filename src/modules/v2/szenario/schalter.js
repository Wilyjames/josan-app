// V2 · R-B vague 2 — la clé du lot scénario : `concept:v2_szenario_1216`, livrée AUS. Lecteur pur de la carte.
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_SZENARIO_SCHALTER = "concept:v2_szenario_1216";
export function v2SzenarioAn() {
  try { return schalterAn(V2_SZENARIO_SCHALTER) === true; } catch { return false; }
}
