// M1.ba-03b · L12 (audit M2 docs/AUDIT-1111/lohn.md, MAJEURE statistique) — `mindestAusGeld` (Firmenkosten
// de la Statistik) ne passait à `mindestJeTag` que {date, L} : funktion et status perdus. Un jour Büro 999 de
// 2 h ou un Ausfall bezahlt comptait un plancher 8 h (90 €) ; la paie et le DATEV disent 0.
// Repris de src/modules/lohn/__tests__/audit-1111/l12-mindest-aus-geld.rouge.test.js (M2). DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { mindestAusGeld } from "../logic.js";
const sd = { mitarbeiter: [{ id: "m1", name: "Ma Test", vertrag: "vollzeit_168" }] };
const tag = new Date(2026, 10, 10);
describe("L12 · plancher de la Statistik = plancher de la paie", () => {
  it("Büro 999, 2 h : 0 €", () => {
    const e = { id: "x1", date: tag, name: "Ma Test", funktion: "999" };
    expect(mindestAusGeld({ all: [e], rateBy: { x1: 15 }, netBy: { x1: 120 }, sd }, { sonderfaelle: {} }).summe).toBe(0);
  });
  it("Ausfall bezahlt, 2 h : 0 €", () => {
    const e = { id: "x2", date: tag, name: "Ma Test", funktion: "150", status: "ausfall_bezahlt" };
    expect(mindestAusGeld({ all: [e], rateBy: { x2: 15 }, netBy: { x2: 120 }, sd }, { sonderfaelle: {} }).summe).toBe(0);
  });
  it("Baustelle, 2 h : le plancher reste (6 h × 15 € = 90 €)", () => {
    const e = { id: "x3", date: tag, name: "Ma Test", funktion: "150" };
    expect(mindestAusGeld({ all: [e], rateBy: { x3: 15 }, netBy: { x3: 120 }, sd }, { sonderfaelle: {} }).summe).toBe(90);
  });
});
