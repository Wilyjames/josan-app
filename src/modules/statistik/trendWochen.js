// ============================================================
//  A6-LEITUNG · 23.12.2026 — « Trend — letzte n WOCHEN » (Tagesübersicht).
//  Hier stand `data.weeks.slice(-12)` : die letzten ANGELEGTEN Wochen, also auch
//  geplante Wochen der Zukunft (am 23.12. endete der Trend am 10.01.). Eine
//  « letzte » Woche hat begonnen : Montag heute oder früher.
// ============================================================
/** Die letzten n begonnenen Wochen, älteste zuerst. `montagVon(w)` liefert ein Date oder null. */
export function letzteBegonneneWochen(weeks, { jetzt = new Date(), n = 12, montagVon } = {}) {
  const grenze = jetzt.getTime();
  return (weeks || []).map((w) => ({ w, t: montagVon(w) })).filter((x) => x.t && x.t.getTime() <= grenze)
    .sort((a, b) => a.t - b.t).slice(-n).map((x) => x.w);
}
