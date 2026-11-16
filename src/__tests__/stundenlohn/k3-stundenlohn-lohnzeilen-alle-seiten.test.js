// ============================================================
//  K3-STUNDENLOHN · 30.10.2026 (Meldung Nr. 12) — `lohnZeilenLesen` liest die
//  Barème GANZ. PostgREST kappt eine Auswahl ohne `range` bei `max_rows`
//  (Supabase : 1000) ; Prod trägt 1549 Sätze. Ohne Seiten fehlten 549 Zeilen,
//  und das Nachziehen der Tabelle (lohnsaetze.js, Dateiende) schickte für sie
//  `alt: null` — `satz_geaendert` an einer Zeile, die es gibt.
//  Das Double hier ist PostgREST, wie es antwortet : höchstens 1000 Zeilen je
//  Anfrage, `range` wirkt, `order` wirkt ; der Tag kommt einmal mit Uhrzeit.
// ============================================================
import { it, expect, vi } from "vitest";

const MAX_ROWS = 1000;
const ZEILEN = Array.from({ length: 1549 }, (_, i) => ({
  source_key: `state:lohnsaetze|loehne|ma-${String(i).padStart(4, "0")}|grundlohn`, mitarbeiter_ref: `ma-${String(i).padStart(4, "0")}`,
  art: "grundlohn", funktion: null, satz: "18.0000", gueltig_ab: i % 2 ? "1970-01-01" : "1970-01-01T00:00:00.000Z",
}));
vi.mock("../../supabase.js", () => {
  const from = (tabelle) => {
    const q = { ab: 0, bis: null, ord: null };
    const rows = () => (tabelle === "lohn_stundensaetze" ? ZEILEN : []);
    const kette = {
      select() { return kette; },
      order(s) { q.ord = s; return kette; },
      range(a, b) { q.ab = a; q.bis = b; return kette; },
      then(ok, nein) {
        let r = rows().slice();
        if (q.ord) r.sort((x, y) => String(x[q.ord]).localeCompare(String(y[q.ord])));
        r = r.slice(q.ab, q.bis == null ? undefined : q.bis + 1).slice(0, MAX_ROWS);
        return Promise.resolve({ data: r, error: null }).then(ok, nein);
      },
    };
    return kette;
  };
  return { supabase: { from }, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} };
});
const { lohnZeilenLesen } = await import("../../data/repositories/stammdatenTabellen.js");

it("⑥ alle 1549 Sätze kommen an — über max_rows hinweg, auch mit Uhrzeit am Tag", async () => {
  const { saetze } = await lohnZeilenLesen();
  expect(saetze.size).toBe(1549);
  expect(saetze.get("state:lohnsaetze|loehne|ma-1548|grundlohn")).toMatchObject({ ref: "ma-1548", satz: 18 });
});
