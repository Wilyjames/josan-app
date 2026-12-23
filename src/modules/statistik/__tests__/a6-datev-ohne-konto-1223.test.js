// A6 · 23.12.2026 — DATEV Buchungsstapel : ce qui reste sans compte est dit en mots, et aucune écriture = aucun fichier.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { datevOhneKontoText } from "../kostenKategorien.js";
describe("DATEV: Buchungen ohne Konto", () => {
  it("Wörter statt interner Schlüssel", () => {
    const t = datevOhneKontoText([{ kategorie: "erloes", anzahl: 4 }, { kategorie: "Material", anzahl: 1 }, { kategorie: "kraftstoff", anzahl: 3 }, { kategorie: "—", anzahl: 2 }]);
    expect(t).toContain("Erlöse (Rechnungen) (4)"); expect(t).toContain("Ausgabe „Material“ (1)"); expect(t).toContain("ohne Kategorie (2)"); expect(t).not.toMatch(/erloes|kraftstoff/);
  });
  it("null Buchungen: keine Datei", () => {
    const s = readFileSync("src/modules/statistik/components/StatistikBereich.jsx", "utf8"), i = s.indexOf("if (!p.zeilen.length)");
    expect(i).toBeGreaterThan(0); expect(i).toBeLessThan(s.indexOf("csvDownload(p.text, `DATEV_Buchungen_"));
  });
});
