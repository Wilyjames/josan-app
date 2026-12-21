// ============================================================
//  M3.w5 · 22.11.2026 — n°1038 · « EST-IL SAKRA ? » POUR LES AUSHÄNGE, JUGÉ AU maId.
//  `read_from["ma:sakra_aushang_maid_1122"] = "an"`, STANDARD AUS : absent ou toute autre valeur → le NOM,
//  `istSakra(data, name)`, comme aujourd'hui (un homonyme d'un Sakra lit les Aushänge « Sakra »).
//  Sous la clé : `istSakraRolle(data, name, maId)` (lib/sakraMaId.js, n°457) — la règle du Plan, qui
//  suit elle-même ma:sakra_maid_1121 (AUS ou sans maId : le nom).
//  Lecteurs : App.jsx (heuteQuellen.istSakra, MaAnschlaege ×2), maHeute/components/TeamRestZaehler.jsx.
//  Fiche : docs/schalter/ma-sakra-aushang-maid-1122.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { istSakra } from "../ln/logic.js";
import { istSakraRolle } from "../../lib/sakraMaId.js";

export const SAKRA_AUSHANG_MAID = "ma:sakra_aushang_maid_1122";
export function sakraAushangMaIdAn() {
  try { return schalterAn(SAKRA_AUSHANG_MAID) === true; } catch { return false; }
}
/** Le lecteur « Sakra » des Aushänge : AN → au maId (istSakraRolle), AUS → au nom (istSakra), octet pour octet. */
export function sakraAushangIstSakra(data, name, maId) {
  return sakraAushangMaIdAn() ? istSakraRolle(data, name, maId) : istSakra(data, name);
}
