// ============================================================
//  23.11.2026 · M3 n°606 (D3-04) — `tagSetzen` NE DÉPLACE PERSONNE « VERS RIEN ».
//  Clé read_from["unterkunft:d3_04_1123"] === "an" (AUS par défaut ; fiche docs/schalter/unterkunft-d3_04_1123.md).
//  Sous AN : un `unterkunftId` donné qui ne désigne aucune maison est refusé, nommé (« Unterkunft nicht gefunden. »),
//  AVANT toute écriture, tout journal et toute cloche. AUS, ou `unterkunftId` absent : la porte d'aujourd'hui.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const D3_04_SCHALTER = "unterkunft:d3_04_1123";
export function d304An() { try { return schalterAn(D3_04_SCHALTER) === true; } catch { return false; } }

/** Lève sous AN si `unterkunftId` est donné et ne désigne aucune maison de `liste`. */
export function tagSetzenHausPruefen(liste, unterkunftId) {
  if (!unterkunftId || !d304An()) return;
  if (!(liste || []).some((u) => u && u.id === unterkunftId)) throw new Error("Unterkunft nicht gefunden.");
}
