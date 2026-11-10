// Audit métier 10.11.2026 · baustelle-ln m3 — (a) la carte Nachtrag disait deux fois « Budget-Schwelle erreicht »
// (ZahlBlock klein + kf-item-z) ; (b) « Verbraucht » du projet (plan) et « Alle Lose » du LV ne se parlaient pas :
// la case dit désormais d'où vient son chiffre quand le projet a un LV. Rien ne se décale (ProjekteBereich cité par
// numéro de ligne). ROUGE sur b3166c1009, VERT après.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
const src = readFileSync(new URL("../components/ProjekteBereich.jsx", import.meta.url), "utf8");
describe("audit 10.11 ln m3", () => {
  it("le type du Nachtrag ne se dit qu'une fois", () => {
    expect(src).not.toMatch(/klein=\{n\.menge > 0 \? [^\n]*: tt\(n\.typLabel \|\| n\.typ\)\}/);
    expect(src).toMatch(/<span className="fns">\{tt\(n\.typLabel \|\| n\.typ\)\}<\/span>/);
  });
  it("« Verbraucht » nomme sa source à côté du LV", () => {
    expect(src).toMatch(/label=\{tt\("Verbraucht"\)\} wert=\{euro\(stand\.verbraucht\)\} titel=\{\(projekt\.lose \|\| \[\]\)\.length \? tt\("Aus dem Plan/);
    expect(src.split("\n")[785]).toMatch(/<LvLosePanel /);
  });
});
