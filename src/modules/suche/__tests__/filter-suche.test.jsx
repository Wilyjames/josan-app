// 09.11.2026 · SUCHE-MODULE (reprise, choix « a » de A) — le filtre au dessin de la barre.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import FilterSuche from "../FilterSuche.jsx";

describe("SUCHE-MODULE · <FilterSuche>", () => {
  it("la barre de la maison : loupe, champ nommé, valeur tenue par l'écran", () => {
    const h = renderToStaticMarkup(<FilterSuche wert="" setzen={() => {}} label="Suche" platzhalter="Titel oder Beschreibung …" />);
    expect(h).toContain('class="fsearch-bar"');
    expect(h).toContain('class="fsearch-ic"');
    expect(h).toContain('aria-label="Suche"');
    expect(h).not.toContain("fsearch-x");
  });
  it("une valeur → le « × » pour vider", () => {
    expect(renderToStaticMarkup(<FilterSuche wert="abc" setzen={() => {}} />)).toContain("fsearch-x");
  });
  it("Alle Aufgaben garde son filtre (fSuche) et prend la barre", () => {
    const T = fs.readFileSync(path.resolve("src/modules/koordination/components/TeamleiterBereich.jsx"), "utf8");
    expect(T).toContain("wert={fSuche} setzen={setFSuche}");
    expect(T).not.toContain('placeholder={tt("Titel oder Beschreibung …")}\n                value={fSuche}');
  });
});
