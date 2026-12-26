// Die Minijob-Grenze ab Januar 2027 : 633 € statt 603 € (Z4, 26.12.2026, Schlüssel lohn:minijob_grenze_2027_1226). Beträge von Hand.
import { describe, it, expect, vi, beforeEach } from "vitest";
const K = vi.hoisted(() => ({ an: new Set() }));
vi.mock("../../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterAn: (k) => K.an.has(k) }));
import { minijobGrenze, minijobDeckeln, MINIJOB_2027_SCHALTER } from "../../../lib/lnOptimierung.js";
import { eintragFuer } from "../einstellungen/katalog.js";
beforeEach(() => K.an.clear());
describe("Minijob-Grenze", () => {
  it("aus : 603 in jedem Monat, wie bisher", () => { for (const m of ["2026-12", "2027-01", undefined]) expect(minijobGrenze({}, m)).toBe(603); });
  it("an : Dezember 603, ab Januar 633, auch später", () => { K.an.add(MINIJOB_2027_SCHALTER); expect(["2026-12", "2027-01", "2027-01-31", "2028-03"].map((m) => minijobGrenze({}, m))).toEqual([603, 633, 633, 633]); });
  it("an, ohne Monat : nichts geraten", () => { K.an.add(MINIJOB_2027_SCHALTER); expect(minijobGrenze({}, undefined)).toBe(603); });
  it("die Zahl eines Menschen geht vor", () => { K.an.add(MINIJOB_2027_SCHALTER); expect(minijobGrenze({ minijobGrenze: "556,5" }, "2027-01")).toBe(556.5); });
  it("42 Stunden zu 15 € = 630 € : im Januar ganz bezahlt, mit 603 gehen 27 € ins Konto", () => {
    K.an.add(MINIJOB_2027_SCHALTER); const azk = () => ({ aufbau: 0, abbauBezahlt: 0, neu: 0 });
    expect(minijobDeckeln(azk(), { grenze: minijobGrenze({}, "2027-01"), grundlohn: 15, ohneAzk: 630 })).toBe(null);
    expect(minijobDeckeln(azk(), { grenze: minijobGrenze({}, "2026-12"), grundlohn: 15, ohneAzk: 630 })).not.toBe(null);
  });
  it("der Schirm nennt beide Zahlen erst mit dem Schlüssel", () => { expect(eintragFuer("minijob.grenze").standard).not.toMatch(/633/); K.an.add(MINIJOB_2027_SCHALTER); expect(eintragFuer("minijob.grenze").standard).toMatch(/603.*01\.01\.2027.*633/); });
});
