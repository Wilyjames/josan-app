// ============================================================
//  V2 · R-C vague 2 — PROPAGATION (§12), DROITS ET AUDIT (§16.5). Clé `concept:v2_propagation_1216`, livrée AUS.
//  Aucun écran ne l'importe ; aucun envoi (SIGNALE distribue). Fiche : docs/schalter/concept-v2-propagation-1216.md. PUR.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_PROPAGATION_SCHALTER = "concept:v2_propagation_1216";
export function v2PropagationAn() {
  try { return schalterAn(V2_PROPAGATION_SCHALTER) === true; } catch { return false; }
}

export * from "./ereignisse.js";
export * from "./dossier.js";
export * from "./benachrichtigung.js";
export * from "./sichtbarkeit.js";
