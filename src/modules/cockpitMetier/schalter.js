// T34 · interrupteur `read_from["cockpit:metier"] = "an"`, STANDARD AUS
// (fiche docs/schalter/cockpit-metier.md). AUS : l'écran ne se monte pas, aucune
// lecture de plus — l'app d'aujourd'hui à l'identique. A l'allume après preuve.
import { schalterAn } from "../../data/backendFlag.js";

export const COCKPIT_METIER_SCHALTER = "cockpit:metier";

/** Le seul lecteur de l'interrupteur. `an` force la valeur (bancs). */
export function cockpitMetierAn({ an } = {}) {
  if (an !== undefined) return an === true;
  try { return schalterAn(COCKPIT_METIER_SCHALTER) === true; } catch { return false; }
}
