// ============================================================
//  Z1 / AUTO-RES (14.12.2026) — LA CLÉ DU DOMAINE RESSOURCES.
//  Le domaine (Fuhrpark, Material, Unterkunft, Fahrgemeinschaft, PSA) agit seul seulement si
//  read_from["autopilot:ressourcen_1214"] = "an" ET read_from["zwilling:autopilot_1214"] = "an" (clé maîtresse, AUTO).
//  Une seule AUS (ou illisible) = faux, sans autre lecture : l'app d'aujourd'hui, bit pour bit.
//  Côté serveur : rien ne lit cette clé (le journal 20261214170000 est retiré, décision DOK 14.12).
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const AUTOPILOT_RESSOURCEN_SCHALTER = "autopilot:ressourcen_1214";
export const AUTOPILOT_MASTER_SCHALTER = "zwilling:autopilot_1214";

/** @param {(k: string) => boolean} [lesen] — injecté par les bancs ; par défaut la carte read_from. */
export function autopilotRessourcenAn(lesen = schalterAn) {
  try {
    return lesen(AUTOPILOT_RESSOURCEN_SCHALTER) === true && lesen(AUTOPILOT_MASTER_SCHALTER) === true;
  } catch {
    return false;
  }
}
