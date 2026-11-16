// AUDIT 10.11.2026 · URLAUB m2 — MA : Urlaub 02.–03.11 (jours « durchgeführt ») → « Antrag gesendet », sans
// avertissement. La demande reste possible, mais se dit avant l'envoi (frage). ROUGE sur b3166c1009.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { urlaubImVergangenen, URLAUB_VERGANGEN_TEXT } from "../arbeitStattUrlaub.js";

describe("Urlaub m2 · un congé dans le passé se dit avant l'envoi", () => {
  it("① la règle : commence avant aujourd'hui", () => {
    expect(urlaubImVergangenen("2026-11-02", "2026-11-10")).toBe(true);
    expect(urlaubImVergangenen("2026-11-10", "2026-11-10")).toBe(false);
    expect(urlaubImVergangenen("2026-11-20", "2026-11-10")).toBe(false);
  });
  it("② le formulaire du MA pose la question (frage, jamais window.confirm)", () => {
    const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    expect(APP).toContain('if(typ==="urlaub"&&urlaubImVergangenen(von,isoDay(new Date()))&&!await frage({titel:tt("Urlaub in der Vergangenheit?"),text:tt(URLAUB_VERGANGEN_TEXT)');
    expect(URLAUB_VERGANGEN_TEXT).toMatch(/zählt die Arbeit/);
  });
});
