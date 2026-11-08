// ============================================================
//  08.11.2026 · MA-DESIGN — inventaire n°6 et n°34 (FINITIONS-PREMIUM, coord/uebergabe 73c701d1e6).
//  n°6 : dans la feuille « Abweichung melden » de Heute, les boutons (.mam-btn, styles.js) s'affichaient en texte nu :
//  la remise à zéro `.maapp :where([class*="mx-"] button,…)` pèse (0,1,0) comme .mam-btn et vient plus tard.
//  n°34 : le titre y était dit trois fois (feuille, en-tête du formulaire, bouton d'ouverture) et la croix collait au titre
//  (.mx-ib0 sans margin-left:auto).
//  ① en mode palette, le formulaire s'ouvre directement, boutons de la palette (.mx-btn line / pri), aucun .mam-btn,
//     « Abweichung melden » n'y est pas répété ; ② hors palette (App.jsx), rien ne change ; ③ la croix de la feuille est
//     la .mx-x de la palette (à droite, zone --mx-ziel) ; ④ MaHeute monte le formulaire en mode palette.
//  Mutants tués : `palette ? "mx-btn line" : …` remis à "mam-btn" (①) ; la croix rendue .mx-ib0 (③).
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import MaAbweichungMelden from "../../audit/components/MaAbweichungMelden.jsx";
import { Sheet } from "../MaHeute.jsx";

const html = (props) => renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() },
  createElement(MaAbweichungMelden, { me: { id: "ma-13", name: "MA-13" }, weeks: [], ...props })));

describe("Abweichung melden · la feuille parle la palette", () => {
  it("① palette : formulaire ouvert, boutons .mx-btn, titre non répété", () => {
    const h = html({ palette: true, onZu: () => {} });
    expect(h).toContain('data-anker="ma.abweichung.panel"');
    expect(h).not.toContain("ma.abweichung.oeffnen");
    expect(h).not.toContain("mam-btn");
    expect(h).toMatch(/class="mx-btn line" data-anker="ma\.abweichung\.abbrechen"/);
    expect(h).toMatch(/class="mx-btn pri" data-anker="ma\.abweichung\.senden"/);
    expect(h).not.toContain("Abweichung melden");
    expect(h).toContain('data-anker="ma.abweichung.zahl"');
  });
  it("② hors palette : l'ancien formulaire, intact", () => {
    const h = html({});
    expect(h).toContain('class="mam-btn mam-btn-stark" data-anker="ma.abweichung.oeffnen"');
    expect(h).toContain("Abweichung melden");
    expect(h).not.toContain("mx-btn");
  });
  it("③ la croix de la feuille est la .mx-x de la palette", () => {
    const h = renderToStaticMarkup(createElement(Sheet, { titel: "Abweichung melden", onZu: () => {} }, null));
    expect(h).toMatch(/<button type="button" class="mx-x" data-anker="heute\.panel\.schliessen"/);
    expect(h).not.toContain("mx-ib0");
  });
  it("④ MaHeute monte le formulaire en mode palette", () => {
    const src = readFileSync(new URL("../MaHeute.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/<MaAbweichungMelden [^>]*\bpalette onZu=\{\(\) => setAbwOffen\(false\)\}/);
  });
});
