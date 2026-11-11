// AUDIT-1111 Lohn · L12 (MAJEURE, statistique) — src/modules/lohn/logic.js:1919 mindestAusGeld ne passe à
// mindestJeTag que {date, L} : funktion, status (Ausfall) et lmEntschieden perdus. Un jour Büro 999 de 2 h ou un
// Ausfall bezahlt compte un plancher 8 h dans les Firmenkosten ; la paie et le DATEV disent 0.
// ATTENDU : 0, comme la paie. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import process from "node:process";
import { mindestAusGeld, mindestJeTag } from "../../logic.js";
const AN = process.env.LOHN_AUDIT_ROUGE === "1";   // ROUGE tant que la faute est ouverte : ne joue que sur demande (ne rougit pas un train)
const sd = { mitarbeiter: [{ id: "m1", name: "Ma Test", vertrag: "vollzeit_168" }] };
const tag = new Date(2026, 10, 10);
describe.skipIf(!AN)("L12 .rouge · plancher statistique = plancher paie", () => {
  it("Büro 999, 2 h : 0", () => {
    const e = { id: "x1", date: tag, name: "Ma Test", funktion: "999" };
    expect(mindestJeTag([{ ...e, L: { netMin: 120, rate: 15 } }], { name: e.name, sonderfaelle: {}, sd }).eur).toBe(0);
    expect(mindestAusGeld({ all: [e], rateBy: { x1: 15 }, netBy: { x1: 120 }, sd }, { sonderfaelle: {} }).summe).toBe(0);   // prod : 90
  });
  it("Ausfall bezahlt, 2 h : 0", () => {
    const e = { id: "x2", date: tag, name: "Ma Test", funktion: "150", status: "ausfall_bezahlt" };
    expect(mindestAusGeld({ all: [e], rateBy: { x2: 15 }, netBy: { x2: 120 }, sd }, { sonderfaelle: {} }).summe).toBe(0);
  });
});
