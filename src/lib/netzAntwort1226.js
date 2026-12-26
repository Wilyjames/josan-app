// Z3 · 26.12.2026 (netz:nicht_warten_1226) — der Augenblick, in dem das Netz zuletzt WIRKLICH geantwortet hat (jeder Status zählt, ein Abbruch nicht).
// supabase.js legt `mitNetzAntwort` um das innerste fetch : eine Antwort aus einem Puffer der App kommt hier nie vorbei. Gelesen von storage.js.
let zuletzt = null;
/** Zeitpunkt der letzten Antwort (0 : noch keine) ; null : niemand misst. */
export const letzteNetzAntwort = () => zuletzt;
export function mitNetzAntwort(fetchEcht) {
  if (typeof fetchEcht !== "function") return fetchEcht;
  if (zuletzt === null) zuletzt = 0;
  return async (...a) => { const r = await fetchEcht(...a); zuletzt = Date.now(); return r; };
}
/** Nur für Bänke. */
export const _netzAntwortSetzen = (t) => { zuletzt = t; };
