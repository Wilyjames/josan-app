// ============================================================
//  NUIT 30.11 · L3 vague 2 (C10-LN, étape 5) — LA CROIX DU PLAN SANS
//  DOCUMENT EST « ZU PRÜFEN », PAS « AKZEPTIERT ».
//
//  LE DÉFAUT (base eab71a3d38) : `mapStatus(rec, planX)` (logic.js) rend
//  « akzeptiert » dès que la croix LN du plan est posée et qu'aucun rec
//  n'existe. La liste du LN-Management (management.js) le reprenait : un
//  jour coché au plan sans aucun justificatif sortait de « Ohne LN » ET de
//  « zu prüfen » — le contrôle du lnb (étape 5 du circuit) était sauté.
//  Le dossier (dossier.js §②) refusait déjà ce mensonge ; la liste, non.
//
//  LE GESTE, sous read_from["ln:planx_zu_pruefen_1130"] = "an" (AUS : la
//  liste d'hier) : dans la liste du LN-Management seulement, un jour coché
//  sans rec (ni Zuordnung confirmée de sa box) se lit « eingereicht » (zu
//  prüfen) ; une box toute cochée sans aucun rec accepté aussi. `mapStatus`
//  reste intact pour tous ses autres lecteurs (écran du Sakra, paie, …).
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";   // 04.12 (M9, t40) : le lecteur pur de la carte (posé par backendFlag dans l app) — la règle pure ne tire plus backendFlag (hier : ../../data/backendFlag.js)
import { mapStatus } from "./logic.js";

export const LN_PLANX_ZU_PRUEFEN_SCHALTER = "ln:planx_zu_pruefen_1130";

export function lnPlanxZuPruefenAn() {
  try { return schalterAn(LN_PLANX_ZU_PRUEFEN_SCHALTER) === true; } catch { return false; }
}

/** Le statut d'un jour pour la liste du LN-Management. */
export function lnStatusListe(rec, planX = false) {
  if (planX && (!rec || rec.st == null || rec.st === "") && lnPlanxZuPruefenAn()) return "eingereicht";
  return mapStatus(rec, planX);
}
