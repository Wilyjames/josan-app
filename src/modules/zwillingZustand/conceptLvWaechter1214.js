// ============================================================
//  AUTO-GELD (14.12.2026) — CONCEPT #133 : les deux sens qui manquaient, LV-Wächter et Pflichten-Deckung
//  (clé `concept:lv_waechter_1214`, AUS par défaut ; fiche docs/schalter/concept-lv-waechter-1214.md).
//  Ils écrivent dans la file existante (useSinnMelden → zwilling_fakten_melden), sans planificateur neuf :
//  chacun publie ce que son écran calcule DÉJÀ. Il faut aussi les deux clés de la file (alle_sinne + ein_zustand).
//  AUS : les constructeurs rendent null, rien n'est bâti, aucun appel ne part (l'app d'hier).
//  Aucun montant (ni budget, ni reste en euros), aucun nom de personne, aucun type de pièce médicale.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const LV_WAECHTER_SCHALTER = "concept:lv_waechter_1214";
export function conceptLvWaechterAn() {
  try { return schalterAn(LV_WAECHTER_SCHALTER) === true; } catch { return false; }
}
