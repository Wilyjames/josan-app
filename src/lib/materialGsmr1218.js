// ============================================================
//  REPRISE (18.12.2026) — clé client `fix:material_gsmr_1218`. Fiche : docs/schalter/fix-material-gsmr-1218.md.
//  Chefin : le matériel écrit « GSM-R » (ou « Gsmr », « GMSR ») est l'article du Lager « Orange-GSMR » (std-gmsr).
//  La clé de comparaison de « GSM-R » est « gsmr » ; celle de « Orange-GSMR » est « orang gsmr » : sans cette règle,
//  l'import Excel ne rattache pas « GSM-R » à l'article renommé.
//  AN : la clé « orang gsmr » se range sous « gsmr » (les deux côtés passent par la même table, l'ordre n'a pas d'effet).
//  AUS (absente, ≠ « an », carte illisible) : la clé rendue telle quelle — l'app d'hier, à l'octet.
//  Pur : aucun React, aucun DOM, aucun magasin ; ne lève jamais. Lu APRÈS le cache des clés : basculer la clé vaut
//  au prochain appel, sans vider le cache.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const MATERIAL_GSMR_SCHALTER = "fix:material_gsmr_1218";
const ALIAS = Object.freeze({ "orang gsmr": "gsmr" });

export function materialGsmrAn() {
  try { return schalterAn(MATERIAL_GSMR_SCHALTER) === true; } catch { return false; }
}

/** La clé de comparaison, rangée sous « gsmr » quand la clé est AN. */
export function gsmrSigle(k) {
  return Object.prototype.hasOwnProperty.call(ALIAS, k) && materialGsmrAn() ? ALIAS[k] : k;
}
