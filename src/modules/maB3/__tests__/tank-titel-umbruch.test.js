// B3 · fx90 : in « Meine Anfragen » (Tank) endet der Kartentitel auf « … », statt unter der Statuspille nackt abgeschnitten zu werden (320–480 px).
// Mutant : der alte nowrap + overflow:hidden muss ROT sein.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const B3_CSS = readFileSync(fileURLToPath(new URL("../ma-b3.css", import.meta.url)), "utf8");

const ok = (css) => {
  const basis = css.replace(/@media[^{]*\{(?:[^{}]*\{[^}]*\})*[^}]*\}/g, "");   // die Regel ohne @media (der schmale Umbruch ist B3-2)
  const regeln = [...basis.matchAll(/\.maapp \.mx-tkc \.mx-l1 b\{([^}]*)\}/g)].map((m) => m[1]);
  const letzte = regeln[regeln.length - 1] || "";   // die letzte Regel gewinnt
  return /text-overflow:ellipsis/.test(letzte);
};
describe("fx90 · Titel der Anfrage-Karte", () => {
  it("die wirksame Regel setzt « … »", () => { expect(ok(B3_CSS)).toBe(true); });
  it("Mutant : text-overflow:clip als letzte Regel ist ROT", () => {
    expect(ok(B3_CSS + "\n.maapp .mx-tkc .mx-l1 b{text-overflow:clip}")).toBe(false);
  });
  // B3-2 : unter 380 px bricht der Titel um (kein « Beson… »). Gemessen bei 320 : 6 abgeschnittene Titel ohne die Regel, 0 mit.
  const UMBRUCH = /@media \(max-width:379px\)\{[^@]*?\.maapp \.mx-tkc \.mx-l1 b\{[^}]*white-space:normal;/;
  it("B3-2 : unter 380 px darf der Titel umbrechen", () => { expect(UMBRUCH.test(B3_CSS)).toBe(true); });
  it("B3-2 Mutant : ohne die Regel (Titel nowrap + …) ROT", () => {
    expect(UMBRUCH.test(B3_CSS.replace("white-space:normal;text-overflow:clip;overflow-wrap:break-word", ""))).toBe(false);
  });
});

