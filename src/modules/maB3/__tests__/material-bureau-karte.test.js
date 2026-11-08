// B3 · Material am Bürobildschirm (dk-material.png) : die Karte « Noch bei mir » hält Kategorie-Zeile und BS/seit-Zeile auf einer Zeile.
// Mutant : ohne die Bürobreiten-Regel ROT.
import { describe, it, expect } from "vitest";
import { MA_APP_CSS } from "../../../styles/ma-app.js";

const REGEL = /@media \(min-width:1024px\)\{\.maapp \.mx-mtc\{gap:10px\}\.maapp \.mx-mtc-m\{column-gap:8px\}\.maapp \.mx-mtc \.mx-tx small\{letter-spacing:-\.012em\}\}/;
describe("Material Büro · Karte", () => {
  it("die Regel ist da", () => { expect(REGEL.test(MA_APP_CSS)).toBe(true); });
  it("Mutant : ohne sie ROT", () => { expect(REGEL.test(MA_APP_CSS.replace(".maapp .mx-mtc{gap:10px}", ""))).toBe(false); });
});
