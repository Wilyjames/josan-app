// ============================================================
//  AUDIT MODUL STAMMDATEN · 11.11.2026 — « Ziel-Stunden/Woche » : ganze oder
//  halbe Stunden zwischen 1 und 168 (stammSchirm.js). « 0,2 » wurde zu 0
//  gerundet und als 0 geschrieben — das Feld zeigte danach 40.
// ============================================================
import { describe, it, expect } from "vitest";
import { zielStundenNormal } from "../../modules/stammdaten/stammSchirm.js";

describe("Audit Stammdaten · Ziel-Stunden : nie unter 1", () => {
  it("0,2 / 0.1 / 0,7 : der gespeicherte Wert bleibt (kein Schreiben von 0 oder 0,5)", () => {
    const n = zielStundenNormal(38);
    expect(n("0,2")).toBe(38);
    expect(n("0.1")).toBe(38);
    expect(n("0,7")).toBe(38);
    expect(n("0,24")).toBe(38);
  });
  it("gültige Werte unverändert : 1 · 0,8 → 1 · 37,5 · 168", () => {
    const n = zielStundenNormal(38);
    expect(n("1")).toBe(1);
    expect(n("0,8")).toBe(1);
    expect(n("37,5")).toBe(37.5);
    expect(n("37,74")).toBe(37.5);
    expect(n("168")).toBe(168);
    expect(n("168,3")).toBe(38);
  });
});
