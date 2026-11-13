// T45 · interrupteur PROPOSÉ `read_from["audit:kennzahlen_schirm"] = "an"`, STANDARD AUS
// (fiche docs/schalter/audit-kennzahlen-schirm.md). La page s'ajoute sous l'Audit-Mappe,
// un écran existant : AUS = rien ne se monte, aucune lecture de plus. A l'allume après preuve.
import { schalterAn } from "../../data/backendFlag.js";

export const KENNZAHLEN_SCHIRM_SCHALTER = "audit:kennzahlen_schirm";

/** Le seul lecteur de l'interrupteur. `an` force la valeur (bancs). */
export function kennzahlenSchirmAn({ an } = {}) {
  if (an !== undefined) return an === true;
  try { return schalterAn(KENNZAHLEN_SCHIRM_SCHALTER) === true; } catch { return false; }
}
