// ============================================================
//  r363.7.2 · MA-PLAN RUHIG — reine Hilfen des Plan-Schirms (ohne React,
//  getrennt von maPlanSchirm.jsx wegen react-refresh/only-export-components).
// ============================================================

/** Führendes Emoji (und Leerraum) eines Wortlauts weglassen ; der Text bleibt. */
export const ohneEmoji = (s) => String(s == null ? "" : s).replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u, "");

/** Die Leiste unter dem Plan klebt NUR, wenn « Wochenplan bestätigen » zu zeigen ist ; sonst steht sie im Fluss. */
export function cbarKlasse({ week, best, eins = [] }) {
  const knopf = !!(best && best.faellige && best.faellige.length && !best.alleGruen && eins.some((e) => (e.wirk && e.wirk.zaehlt) || e.unbestaetigt));
  return "cbar" + (week && !knopf ? " cbar-status" : "");
}
