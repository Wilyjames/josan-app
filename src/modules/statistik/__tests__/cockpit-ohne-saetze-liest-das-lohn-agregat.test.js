// ============================================================
//  27.10.2026 · BEFUND DU STAGING-SMOKE RELEASE 3 (Koordination) — chefin :
//  Statistik « Rentabilität je Baustelle » Jahr 50 023,82 €, Zahlen-Cockpit
//  48 433,22 € ; Δ 1 590,60 € = genau die Lohn-Spalte der Statistik.
//  Ursache : wer die Sätze nicht hat (chefin), dem rechnet `buildGeld` den
//  Lohn zu null ; die Statistik liest dann das Agregat, das ein Profil MIT
//  Sätzen hinterlegt hat (lohnkosten.js), der Cockpit las es nicht.
//  Jetzt dieselbe Tür für beide : `mitLohnAgregat` in `firmenErgebnis`.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { firmenErgebnis } from "../firmenkosten.js";
import { agregatVon } from "../lohnkosten.js";
import { normFin } from "../../../lib/geld.js";
import { demoData } from "../../../lib/demoData.js";

const lies = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");
const ct = (x) => Math.round((+x || 0) * 100);
const ST = { zuordnungen: {}, einstellungen: { kostenmodell: {} }, echterKraftstoff: new Set(), alleKosten: [] };

let MIT, OHNE, fin;
beforeAll(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-10-27T10:00:00.000Z"));
  MIT = demoData(); fin = normFin({});
  // ce que voit un profil sans taux : la Stammdaten sans `loehne`
  OHNE = { ...MIT, stammdaten: { ...MIT.stammdaten, loehne: {} } };
});
afterAll(() => vi.useRealTimers());

describe("le Cockpit sans taux lit le Lohn déposé, comme la Statistik", () => {
  it("avec l'agrégat : le même Lohn et les mêmes Kosten que chez qui a les taux", () => {
    const J0 = firmenErgebnis({ data: MIT, fin, st: ST, quellen: null, periode: "jahr", anker: new Date() });
    expect(J0.lohnDatenFehlen).toBe(false);
    expect(J0.res.summe.lohn).toBeGreaterThan(0);
    const ag = { [J0.res.ankerKey]: agregatVon(J0.res.zeilen) };
    const J1 = firmenErgebnis({ data: OHNE, fin, st: ST, quellen: null, periode: "jahr", anker: new Date(), lohnAgregate: ag });
    expect(J1.lohnDatenFehlen).toBe(true);
    expect(ct(J1.res.summe.lohn)).toBe(ct(J0.res.summe.lohn));
    expect(ct(J1.res.summe.kosten)).toBe(ct(J0.res.summe.kosten));
    expect(J1.lohnFehlt).toBe(false);
  });
  it("sans agrégat : le Lohn n'est pas mesuré, et il le dit", () => {
    const J = firmenErgebnis({ data: OHNE, fin, st: ST, quellen: null, periode: "jahr", anker: new Date() });
    expect(J.lohnFehlt).toBe(true);
  });
  it("les deux écrans passent par la même porte", () => {
    const gf = lies("../../koordination/components/GfCockpit.jsx");
    expect(gf).toMatch(/firmenErgebnis\(\{[^}]*lohnAgregate: lkQ\.data/);
    expect(gf).toContain('zahlen.lohnFehlt ? tt("nicht gemessen")');
    const sb = lies("../components/StatistikBereich.jsx");
    expect(sb).toContain("return mitLohnAgregat(roh, lkQ.data);");
  });
});
