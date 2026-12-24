// ============================================================
//  24.12.2026 (ordre du Chef) — COMBIEN DE LN DE PROJETS SONT PRÉPARÉS, pour la pastille de l'onglet « Vorbereitete LN der Projekte ».
//  La même coupe (`projektTeilen`) et la même règle (`istVorbereitetLn`) que l'onglet : le nombre = sa liste. Rien n'est écrit.
// ============================================================
import { useMemo } from "react";
import { useBueroProjekte } from "./useBueroProjekte.js";
import { lnPostfachDesign1212An } from "./lnPostfachDesign1212.js";
import { projektTeilen, istVorbereitetLn } from "./lnProjektPostfach.js";

/** `lesung` : la lecture du Postfach (null = pas lue → null, jamais 0). */
export function useVorbereitetZahl(lesung, weeks) {
  const bueroProjekte = useBueroProjekte();
  return useMemo(() => (lesung && lnPostfachDesign1212An() ? projektTeilen(lesung, { weeks: Array.isArray(weeks) ? weeks : null, bueroProjekte }).projekt.filter(istVorbereitetLn).length : null),
    [lesung, weeks, bueroProjekte]);
}
