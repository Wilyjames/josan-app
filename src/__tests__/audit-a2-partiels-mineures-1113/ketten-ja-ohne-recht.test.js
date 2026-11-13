// FAUTE-A2-partiels-12 (audit 13.11, mineure) — « Ja geben » (ou Start) sans droit sur l'étape : la porte rend
// `verweigert` sans `refus`, et l'écran se taisait. Monde inventé.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import * as W from "../../modules/ketten/wortlaut.js";

describe("FAUTE-A2-partiels-12 · un oui sans droit se dit", () => {
  it("freigeben : rien de donné, verweigert falsche_rolle → un texte", () => {
    expect(W.nichtsGegebenText).toBeTypeOf("function");
    expect(W.nichtsGegebenText({ gegeben: [], verweigert: [{ code: "plan_ersetzen", grund: "falsche_rolle", bereich: "dispo" }], schon: [] })).toMatch(/darf/);
  });
  it("starten : rien de donné, le noyau sans droit (plan.ohneRecht) → un texte", () => {
    expect(W.nichtsGegebenText({ gegeben: [], verweigert: [], schon: [], plan: { freigegeben: [], eigenesJa: [], ohneRecht: ["plan_ersetzen"] } })).toMatch(/Kern/);
  });
  it("témoins : un oui posé, un oui déjà là, une autre réponse → rien à dire", () => {
    expect(W.nichtsGegebenText({ gegeben: ["a"], verweigert: [{ grund: "falsche_rolle" }] })).toBe("");
    expect(W.nichtsGegebenText({ gegeben: [], verweigert: [], schon: ["a"] })).toBe("");
    expect(W.nichtsGegebenText({ kette: {} })).toBe("");
  });
  it("l'hôte le lit dans refusText (sag → toast et kette.host-refus)", () => {
    const d = fs.readFileSync(path.resolve(process.cwd(), "src/modules/ketten/components/ErsatzKetteHost.jsx"), "utf8");
    expect(d).toContain("return nichtsGegebenText(r);");
  });
});
