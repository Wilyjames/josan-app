// ============================================================
//  Z1 / AUTO-LN (14.12.2026) — LES CLÉS DU LN-AUTOPILOT.
//  Ordre de la propriétaire : « tout le système tourne seul, von allein, sauf la paie ».
//  Le domaine « LN & Projekte » n'agit seul que si SA clé (autopilot:ln_1214) ET la clé maîtresse
//  (zwilling:autopilot_1214, posée par AUTO) sont « an ». L'une AUS = l'app d'aujourd'hui, bit pour bit :
//  rien n'est lu, rien n'est rendu, rien n'est écrit. Fiche : docs/schalter/autopilot-ln-1214.md
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";

export const LN_AUTOPILOT_SCHALTER = "autopilot:ln_1214";
export const AUTOPILOT_MASTER_SCHALTER = "zwilling:autopilot_1214";

let ERZWUNGEN;
/** Test seulement. */
export function lnAutopilotSetzen(an) { ERZWUNGEN = an == null ? undefined : !!an; }

/** Les deux clés « an » ; toute erreur = AUS. */
export function lnAutopilotAn() {
  if (ERZWUNGEN !== undefined) return ERZWUNGEN;
  try { return schalterAn(LN_AUTOPILOT_SCHALTER) === true && schalterAn(AUTOPILOT_MASTER_SCHALTER) === true; } catch { return false; }
}
