// AUDIT 10.11.2026 · ÉCRANS m9 — Kosten & Erlöse (FinanzenView) : la liste des Baustellen (28 lignes de tableau en
// démo) n'avait aucun champ de recherche. Mesuré sur 5441 (Administrator) : 13 cartes → 1 en tapant le début d'un
// nom ; « Keine Baustelle passt zur Suche. » quand rien ne passe. ROUGE sur 9e51b34016.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const A = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
const F = A.slice(A.indexOf("function FinanzenView("), A.indexOf("function FinanzenView(") + 60000);

describe("Écrans m9 · Kosten & Erlöse se cherche", () => {
  it("① un champ de recherche (FilterSuche) au-dessus de la liste", () => {
    expect(F).toContain('<FilterSuche label={tt("Baustelle suchen")} platzhalter={tt("Baustelle, Kunde, A-Nr. …")} wert={bstSuche} setzen={setBstSuche}/>');
    expect(F).toContain('<div className="fin-bst-liste">{rowsB.filter(bstTrifft).map(');
  });
  it("② la recherche lit le nom, la semaine, les Kunden et les A-Nr.", () => {
    expect(F).toContain("[r.title,r.wtag,...r.kunden,...r.anrs].some(x=>String(x||\"\").toLowerCase().includes(q))");
  });
  it("③ une recherche sans résultat le dit", () => {
    expect(F).toContain('{!!rowsB.length&&!rowsB.some(bstTrifft)&&<Empty>{tt("Keine Baustelle passt zur Suche.")}</Empty>}');
  });
});
