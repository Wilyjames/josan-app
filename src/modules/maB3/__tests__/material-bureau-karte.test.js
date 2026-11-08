// B3 · Material am Bürobildschirm (dk-material.png) : die Karte « Noch bei mir » hält Kategorie-Zeile und BS/seit-Zeile auf einer Zeile.
// Mutant : ohne die Bürobreiten-Regel ROT.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const B3_CSS = readFileSync(fileURLToPath(new URL("../ma-b3.css", import.meta.url)), "utf8");

const REGEL = /@media \(min-width:1024px\)\{\.maapp \.mx-mtc\{gap:calc\(var\(--sp-2\) \+ var\(--sp-1\) \/ 2\)\}\.maapp \.mx-mtc-m\{column-gap:var\(--sp-2\)\}\.maapp \.mx-mtc \.mx-tx small\{letter-spacing:-\.012em\}\}/;
describe("Material Büro · Karte", () => {
  it("die Regel ist da", () => { expect(REGEL.test(B3_CSS)).toBe(true); });
  it("Mutant : ohne sie ROT", () => { expect(REGEL.test(B3_CSS.replace(".maapp .mx-mtc{gap:calc(var(--sp-2) + var(--sp-1) / 2)}", ""))).toBe(false); });
  it("Gegenprobe : die alten px (10px / 8px) sind ROT", () => { expect(REGEL.test(B3_CSS.replace("calc(var(--sp-2) + var(--sp-1) / 2)", "10px").replace("column-gap:var(--sp-2)", "column-gap:8px"))).toBe(false); });
  it("kein px in der B3-Feuille ausser @media-Grenzen", () => { expect(B3_CSS.replace(/@media \([^)]*\)/g, "").match(/\d(\.\d+)?px/g)).toBeNull(); });
});
