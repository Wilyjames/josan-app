// Z0 · 24.12.2026 — « Wer ist nächsten Monat nicht planbar? » : der Stand am Ende des genannten Zeitraums, nicht der von heute. Erfundene Welt (16.12.2026).
import { describe, it, expect } from "vitest";
import { fragenStellen } from "../../lib/assistent/wissen/fragen/index.js";
import { welt } from "../../lib/assistent/wissen/fragen/__tests__/welt.js";
const K = { drole: "chefin" }, frag = (q) => { const r = fragenStellen(q, K, welt()); return r && r.antwort; };
describe("nicht planbar, mit Zeitraum", () => {
  it("ohne Zeitraum : der Stand von heute, wie bisher", () => { const a = frag("Wer ist nicht planbar?"); expect(a.kopf).toMatch(/^\d+ Person(en)? (ist|sind) nicht oder nur teilweise planbar\.$/); expect(a.grenze || "").not.toContain("Gerechnet für den"); });
  it("nächsten Monat : wer bis zum Monatsende einen Nachweis verliert, zählt mit, und der Satz nennt den Monat und den Tag", () => {
    const heute = frag("Wer ist nicht planbar?"), dann = frag("Wer ist nächsten Monat nicht planbar?");
    expect(dann.kopf).toMatch(/^Januar 2027: \d+ Personen sind nicht oder nur teilweise planbar\.$/); expect(dann.grenze).toContain("Gerechnet für den 31.01.2027"); expect(dann.zeilen.length).toBeGreaterThan(heute.zeilen.length);
  });
});
