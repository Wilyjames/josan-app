// A2-TERRAIN · 23.12.2026 — la Baustelle du jour, PROPOSÉE dans la déclaration d'accident (jamais écrite d'office : l'accident
//  peut avoir eu lieu ailleurs ou avant). Clé `arbeitsunfall:baustelle_heute_1223`, livrée AUS : rien n'est lu, l'écran d'hier.
//  Fiche : docs/schalter/arbeitsunfall-baustelle-heute-1223.md
import { schalterAn } from "../../lib/schalterKarte.js";
import { heuteSchichten } from "../maHeute/logic.js";

export const UNFALL_BAUSTELLE_HEUTE = "arbeitsunfall:baustelle_heute_1223";

/** Les noms de ses chantiers d'aujourd'hui, chacun une fois ; clé AUS, plan non lu ou sans Schicht : liste vide. */
export function baustellenHeute({ data = null, name = "", maId = "", jetzt = new Date() } = {}) {
  try {
    if (schalterAn(UNFALL_BAUSTELLE_HEUTE) !== true) return [];
    return [...new Set(heuteSchichten(data, name, maId, jetzt).map((s) => String((s && s.baustelle) || "").trim()).filter(Boolean))];
  } catch { return []; }
}
