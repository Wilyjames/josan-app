// m1/ba-04-chantier-1111 (11.11.2026) — ERREUR VUE au navigateur (local, Playwright, 390 et 1440 px) :
//  ouvrir un projet → console « In HTML, whitespace text nodes cannot be a child of <tr> … hydration error ».
//  Cause : ProjekteBereich.jsx, en-tête de la grille SOLL — `<tr><th /> {CODES.map(…)}` : l'espace entre
//  `<th />` et `{` devient un nœud texte dans <tr>. Attendu : aucun nœud texte dans une ligne de tableau.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(new URL("../components/ProjekteBereich.jsx", import.meta.url), "utf8");

describe("E1 · la grille SOLL n'a pas de texte dans <tr>", () => {
  it("aucune ligne de tableau ne porte un espace entre deux cellules JSX", () => {
    const fautes = SRC.split("\n").map((l, i) => [i + 1, l]).filter(([, l]) => /<tr[^>]*>(?:(?!<\/tr>).)*(?:<t[hd][^>]*\/>|<\/t[hd]>) \{/.test(l));
    expect(fautes).toEqual([]);
  });
});
