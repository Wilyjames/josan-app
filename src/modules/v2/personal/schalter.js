// V2 · R-B — la clé du lot : `concept:v2_personal_1216`, livrée AUS. Lecteur pur de la carte (lib/schalterKarte.js,
// aucun import). Sans carte, carte illisible, toute autre valeur que « an » : éteinte.
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_PERSONAL_SCHALTER = "concept:v2_personal_1216";
export function v2PersonalAn() {
  try { return schalterAn(V2_PERSONAL_SCHALTER) === true; } catch { return false; }
}
