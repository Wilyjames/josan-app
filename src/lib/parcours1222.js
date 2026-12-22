// V2 · §4.2 « Parcours à conserver et à prolonger » (22.12.2026) — la clé concept:v2_parcours_1222, lue une fois ici.
// Fiche : docs/schalter/concept-v2-parcours-1222.md. Seul « an » allume ; carte illisible = AUS.
import { schalterAn } from "./schalterKarte.js";

export const PARCOURS_SCHALTER = "concept:v2_parcours_1222";
export function parcoursAn() {
  try { return schalterAn(PARCOURS_SCHALTER) === true; } catch { return false; }
}
