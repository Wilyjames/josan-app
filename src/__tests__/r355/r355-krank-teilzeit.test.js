// ============================================================
//  R355 · 28.10.2026 — Nachtrag Koordinator-1 (#25 6480248442), wörtlich :
//  « im Büro-Lohn Krank immer bezahlt, auch bei Teilzeit : Soll/Tag aus
//  `bueroSoll`, also `stundenTag` bzw. `stundenWoche/5`, sonst 8 h. Die
//  Baustellen-Regel `krankBezahlt` bleibt unverändert. »
//  Bank : Teilzeit-Büro, krank → Soll/Tag × Satz. Fixtures erfunden.
// ============================================================
import { describe, it, expect } from "vitest";
import { bueroLohnMonat, bueroKategorienJeMa, bueroAbwesenheitDazu } from "../../modules/lohn/buero.js";
import { kategorienLohn } from "../../lib/lohn.js";

const TINA = { id: "t1", name: "Tina Teil", einsatzbereich: "buero", einsatzbereichAb: "2026-01-01", eintritt: "2026-01-01", vertrag: "teilzeit" };
const SD = (ma = TINA, extra = {}) => ({ mitarbeiter: [{ ...ma }], loehne: { t1: { std: 20 } }, zuschlaege: { feiertage: [] }, ...extra });
const KRANK = [{ id: "k", typ: "krank", status: "genehmigt", name: "Tina Teil", von: "2026-10-20", bis: "2026-10-21" }];
const lohn = (sd, konfig = {}) => bueroAbwesenheitDazu(bueroLohnMonat([], sd, "2026-10", konfig), sd, "2026-10",
  bueroKategorienJeMa({ sd, monat: "2026-10", antraege: KRANK, konfig }));

describe("Krank-Teilzeit im Büro-Lohn : immer bezahlt, Soll/Tag × Satz", () => {
  it("Teilzeit, stundenWoche 20 : 2 Tage × 4 h × 20 € = 160 €", () => {
    expect(lohn(SD(), { t1: { modus: "stunden", stundenWoche: 20 } }).t1).toMatchObject({ betrag: 160, abwesenheit: { stunden: 8 } });
  });
  it("Teilzeit, stundenTag 6 : 2 × 6 h × 20 € = 240 €", () => {
    expect(lohn(SD(), { t1: { modus: "stunden", stundenTag: 6, stundenWoche: 20 } }).t1).toMatchObject({ betrag: 240, abwesenheit: { stunden: 12 } });
  });
  it("Teilzeit ohne Vertragsstunden : 8 h je Tag", () => {
    expect(lohn(SD()).t1).toMatchObject({ betrag: 320, abwesenheit: { stunden: 16 } });
  });
  it("auch gegen eine Raster-Regel teilzeit/krank = false (Büro : immer)", () => {
    expect(lohn(SD(TINA, { absenzRegeln: { teilzeit: { krank: false } } }), { t1: { stundenWoche: 20 } }).t1.betrag).toBe(160);
  });
  it("die anderen Kategorien behalten das Raster (teilzeit/urlaub = false bleibt unbezahlt)", () => {
    const sd = SD(TINA, { absenzRegeln: { teilzeit: { urlaub: false } } });
    const kats = bueroKategorienJeMa({ sd, monat: "2026-10", antraege: [{ ...KRANK[0], typ: "urlaub" }] });
    expect(bueroAbwesenheitDazu({}, sd, "2026-10", kats).t1).toBeUndefined();
  });
  it("Baustelle unverändert : kategorienLohn zahlt Krank bei Teilzeit nicht", () => {
    expect(kategorienLohn(SD(), TINA, [{ kuerzel: "K", stunden: 8 }]).betrag).toBe(0);
  });
});
