// A4 · 23.12.2026 — ressourcen:info_1223 : la carte d'une voiture dit km, réservoir et défauts du dernier protocole valable.
import { describe, it, expect } from "vitest";
import { letzteUebergabeText } from "../letzteUebergabe1223.js";
const p = (o) => ({ id: "1", fahrzeugId: "f", art: "uebernahme", km: 48200, tank: "1/2", maengel: "Kratzer hinten", ts: "2026-11-13T23:30:00Z", ...o });
describe("letzte Übergabe", () => {
  it("sagt Tag (Berlin), km, Tank und Mängel", () => expect(letzteUebergabeText([p()], "f")).toBe("Übergabe am 14.11.2026 · 48.200 km · Tank 1/2 · Mängel: Kratzer hinten"));
  it("ein widerrufenes Protokoll zählt nicht", () => expect(letzteUebergabeText([p({ km: 1 }), p({ km: 9, widerrufen: true })], "f")).toMatch(/· 1 km ·/));
  it("fehlt etwas, steht es da; nicht gelesen ist kein Satz", () => {
    expect(letzteUebergabeText([p({ km: 0, tank: null, maengel: "", art: "rueckgabe" })], "f")).toBe("Rückgabe am 14.11.2026 · km-Stand nicht eingetragen · keine Mängel eingetragen");
    expect(letzteUebergabeText([], "f")).toMatch(/^Noch kein Übergabe-Protokoll/); expect(letzteUebergabeText(null, "f")).toBe("");
  });
});
