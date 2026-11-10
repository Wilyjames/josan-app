// AUDIT 10.11.2026 · URLAUB m3 — Schicht-Tausch : « ✓ Genehmigen » proposé à l'étape « Wartet auf Kollegen », puis
// refus « Der Kollege hat noch nicht zugestimmt ». Et « VORSCHÜSSE (1 offen) » sans dire qu'il n'y a plus rien à
// décider. ROUGE sur b3166c1009.
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { AntragKarte } from "../components/SonstigeAntraegeBereich.jsx";

const sa = {};
const knopfVor = (html) => { const i = html.indexOf("Genehmigen</button>"); return i < 0 ? "" : html.slice(html.lastIndexOf("<button", i), i); };
const T = { id: "t1", typ: "tausch", status: "beantragt", name: "MA-A", zielMitarbeiterId: "m2", kollegeAntwort: null, grund: "x" };

describe("Urlaub m3 · pas de « Genehmigen » avant l'accord du collègue", () => {
  it("① collègue désigné sans réponse (« Wartet auf Kollegen »), le bouton est grisé avec le motif de la porte", () => {
    const html = renderToStaticMarkup(createElement(AntragKarte, { a: T, sa, drole: "master", toast: null, mitarbeiter: [] }));
    const knopf = knopfVor(html);
    expect(knopf).toContain("disabled");
    expect(knopf).toContain("Der Kollege hat noch nicht zugestimmt");
  });
  it("② après son « ja », le bouton est libre", () => {
    const html = renderToStaticMarkup(createElement(AntragKarte, { a: { ...T, kollegeAntwort: "ja" }, sa, drole: "master", toast: null, mitarbeiter: [] }));
    const knopf = knopfVor(html);
    expect(knopf).not.toContain("disabled");
  });
  it("③ le titre des Vorschüsse dit combien attendent encore la décision", () => {
    const S = readFileSync(new URL("../components/SonstigeAntraegeBereich.jsx", import.meta.url), "utf8");
    expect(S).toContain('tt("zu entscheiden")');
  });
});
