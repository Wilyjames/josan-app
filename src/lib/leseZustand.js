// ============================================================
//  W1-j (Audit 30.10.2026, 08-B1 · 09-M3 · 17-M5) — LESEFEHLER IST NICHT LEER.
//
//  Ein Bereich mit mehreren Abfragen kennt drei Zustände, nicht zwei:
//    · "laedt"  — noch nichts da, es wird gelesen (Skelett);
//    · "fehler" — eine Abfrage ist gescheitert und hat KEINEN Stand im Cache
//                 (deutscher Text und „Erneut versuchen“, nie ein Skelett ohne
//                 Ende, nie eine leere Liste);
//    · "bereit" — jede Abfrage hat Daten. Ist eine davon beim Nachlesen
//                 gescheitert (offline), bleibt der letzte Stand sichtbar und
//                 `veraltet` ist true.
//  Dasselbe Muster wie das Netz von K4-MA-SPINNER (lib/ladeWache.js): reine
//  Regel hier, ohne DOM, damit eine Bank sie liest.
// ============================================================

const hatDaten = (q) => !!q && (q.isSuccess === true || q.data !== undefined);

/** @param {Array<object>} abfragen  TanStack-Query-Ergebnisse
 *  @returns {{ zustand: "laedt"|"fehler"|"bereit", veraltet: boolean, erneut: () => Promise<void> }} */
export function leseZustand(abfragen) {
  const qs = (abfragen || []).filter(Boolean);
  const bereit = qs.every(hatDaten);
  const fehler = qs.some((q) => q.isError && !hatDaten(q));
  const veraltet = bereit && qs.some((q) => q.isError);
  const erneut = () => Promise.all(qs.filter((q) => q.isError && typeof q.refetch === "function")
    .map((q) => q.refetch())).then(() => {}, () => {});
  return { zustand: bereit ? "bereit" : fehler ? "fehler" : "laedt", veraltet, erneut };
}
