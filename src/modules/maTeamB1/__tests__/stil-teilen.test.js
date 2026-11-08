// 08.11.2026 · LAUF 4 · B1 — outil commun scripts/maquette/html-zu-jsx.cjs : le style inline se découpe
// sur les « ; » HORS parenthèses et HORS guillemets. Défaut relevé par B2 : url(data:image/png;base64,…)
// coupé en deux → JSX brut invalide (fond du fil #wmsgs).
import { describe, it, expect } from "vitest";
import { createRequire } from "node:module";
const { stilTeilen } = createRequire(import.meta.url)("../../../../scripts/maquette/stil-teilen.cjs");

const DATA = "background:url(data:image/png;base64,iVBORw0KGgo=) center/cover;color:red";
const ALT = (s) => s.split(";").map((d) => d.trim()).filter(Boolean);   // l'ancien découpage (L69)
const tient = (teilen) => {
  const d = teilen(DATA);
  return d.length === 2 && d[0] === "background:url(data:image/png;base64,iVBORw0KGgo=) center/cover" && d[1] === "color:red";
};

describe("html-zu-jsx · découpage du style inline", () => {
  it("url(data:…;base64,…) reste UNE déclaration", () => {
    expect(stilTeilen(DATA)).toEqual(["background:url(data:image/png;base64,iVBORw0KGgo=) center/cover", "color:red"]);
    expect(tient(stilTeilen)).toBe(true);
  });
  it("guillemets et parenthèses imbriquées", () => {
    expect(stilTeilen(`font-family:"a;b", x;--v:calc((1px + 2px));`)).toEqual([`font-family:"a;b", x`, "--v:calc((1px + 2px))"]);
    expect(stilTeilen("a:1;;b:2 ")).toEqual(["a:1", "b:2"]);
  });
  it("contre-preuve : l'ancien découpage casse la déclaration (ROUGE)", () => {
    expect(tient(ALT)).toBe(false);
  });
});
