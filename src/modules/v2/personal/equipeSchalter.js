// V2 · C2-EQUIPE (lot 3, compte 2) — la clé de la preuve d'équipe (concept 7.6) et du chiffrage du nouveau chantier
// (concept 7.7) : `concept:v2_equipe_1219`, livrée AUS. Lecteur pur de la carte. Sans carte, carte illisible, toute
// autre valeur que « an » : éteinte. Fiche : docs/schalter/concept-v2-equipe-1219.md.
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_EQUIPE_SCHALTER = "concept:v2_equipe_1219";
export function v2EquipeAn() {
  try { return schalterAn(V2_EQUIPE_SCHALTER) === true; } catch { return false; }
}
