// ============================================================
//  11.11.2026 · REVUE MA-DESIGN — complément de comportement au commit 5 de l'audit (« Jetzt melden » désactivé tant
//  que le texte est vide) : son banc ne lisait que la SOURCE. Ici la feuille « Problem melden » du Plan (ProblemBlatt) est RENDUE
//  (document minimal sans racine .maapp : Blatt rend en place) : vide / espaces → bouton désactivé avec son motif ;
//  un texte → actif, sans motif. Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ProblemBlatt } from "../../modules/maDesign2/plan/Plan.jsx";

const vorher = globalThis.document;
beforeAll(() => { globalThis.document = { querySelector: () => null, getElementById: () => null, head: { appendChild: () => {} }, createElement: () => ({ setAttribute() {}, appendChild() {} }) }; });
afterAll(() => { if (vorher === undefined) delete globalThis.document; else globalThis.document = vorher; });

const knopf = (ptxt) => {
  const html = renderToStaticMarkup(createElement(ProblemBlatt, { k: {
    prob: { baustelle: "BS-014", tag: 0 }, setProb: () => {}, ptxt, setPtxt: () => {}, sendProblem: () => {} } }));
  const m = /<button[^>]*>Jetzt melden<\/button>/.exec(html);
  return m ? m[0] : "";
};

describe("revue 11.11 · Plan, feuille « Problem melden » rendue", () => {
  it("texte vide ou blanc : « Jetzt melden » désactivé et dit pourquoi", () => {
    for (const t of ["", "   \n"]) {
      const b = knopf(t);
      expect(b).toContain("disabled");
      expect(b).toContain('title="Bitte beschreibe kurz, was los ist."');
    }
  });
  it("un texte : actif, sans motif", () => {
    const b = knopf("Zufahrt blockiert");
    expect(b).not.toBe("");
    expect(b).not.toContain("disabled");
    expect(b).not.toContain("title=");
  });
});
