// A6 · 23.12.2026 — DATEV Buchungsstapel : ce qui reste sans compte est dit en mots, et aucune écriture = aucun fichier.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react"; import { renderToStaticMarkup } from "react-dom/server";
import { datevOhneKontoText, datevOhneKontoSatz } from "../kostenKategorien.js";
import { buchungsstapelExtf, extfSaetze } from "../../../lib/export/datevBuchungsstapel.js";
import DatevKonten from "../components/DatevKonten.jsx"; import DatevEinstellungen from "../components/DatevEinstellungen.jsx";
describe("DATEV: Buchungen ohne Konto", () => {
  it("Wörter statt interner Schlüssel", () => {
    const t = datevOhneKontoText([{ kategorie: "erloes", anzahl: 4 }, { kategorie: "Material", anzahl: 1 }, { kategorie: "kraftstoff", anzahl: 3 }, { kategorie: "—", anzahl: 2 }]);
    expect(t).toContain("Erlöse (Rechnungen) (4)"); expect(t).toContain("Ausgabe „Material“ (1)"); expect(t).toContain("ohne Kategorie (2)"); expect(t).not.toMatch(/erloes|kraftstoff/);
  });
  it("null Buchungen: keine Datei", () => {
    const s = readFileSync("src/modules/statistik/components/StatistikBereich.jsx", "utf8"), i = s.indexOf("if (!p.zeilen.length)");
    expect(i).toBeGreaterThan(0); expect(i).toBeLessThan(s.indexOf("csvDownload(p.text, `DATEV_Buchungen_"));
  });
  // décision COORD4 : le nombre avant et après, la liste exacte, le chemin vers le compte ; aucun compte inventé.
  const ausgaben = [{ id: "a1", kategorie: "Material", bezeichnung: "Dübel", betrag: 12.5, datum: "2026-12-02" }, { id: "a2", kategorie: "Material", bezeichnung: "Gutschrift", betrag: -2.5, datum: "2026-12-03" }, { id: "a3", kategorie: "kraftstoff", betrag: 40, datum: "2026-12-04" }];
  const datev = { berater: "12345", mandant: "77", wjBeginn: "01-01", sachkontenlaenge: 4, skr: "SKR03", konten: { kraftstoff: { konto: "4530", gegenkonto: "1200" } } };
  const stapel = (d) => buchungsstapelExtf(extfSaetze({ ausgaben }), d, { von: "2026-12-01", bis: "2026-12-31" });
  it("die Liste ist genau das, was die Datei nicht enthält", () => {
    const p = stapel(datev); expect(p.zeilen).toHaveLength(1); expect(p.ohneKonto).toMatchObject([{ kategorie: "Material", anzahl: 2, summe: 10 }]);
    expect(p.ohneKonto[0].saetze.map((x) => x.betrag)).toEqual([12.5, -2.5]); expect(datevOhneKontoSatz(p.ohneKonto)).toBe("2 Ausgaben ohne DATEV-Konto, nicht in der Datei");
  });
  it("Rechnungen und Ausgaben getrennt gezählt ; nichts offen = kein Satz", () => {
    expect(datevOhneKontoSatz([{ kategorie: "erloes", anzahl: 1 }, { kategorie: "x", anzahl: 7 }])).toBe("1 Rechnung und 7 Ausgaben ohne DATEV-Konto, nicht in der Datei"); expect(datevOhneKontoSatz([])).toBe("");
  });
  it("vor dem Export steht der Satz mit beiden Knöpfen ; ohne Schreibrecht kein « Konto wählen »", () => {
    const h = (darf) => renderToStaticMarkup(createElement(DatevKonten, { zustand: { p: stapel(datev) }, einstellungen: { datev }, darf }));
    expect(h(true)).toContain("2 Ausgaben ohne DATEV-Konto, nicht in der Datei"); expect(h(true)).toContain("Liste ansehen"); expect(h(true)).toContain("Konto wählen"); expect(h(false)).not.toContain("Konto wählen");
  });
  // 24.12. (Z2, question de COORD4) : quoi faire et à qui
  it("der Schirm sagt, wer die Nummer nennt, wer eintragen darf und was ohne Kategorie zu tun ist", () => {
    const p = stapel(datev), h = (darf, z = p) => renderToStaticMarkup(createElement(DatevKonten, { zustand: { p: z }, einstellungen: { datev }, darf }));
    expect(h(true)).toContain("Die Kontonummern nennt der Steuerberater."); expect(h(true)).not.toContain("Eintragen können"); expect(h(true)).not.toContain("ohne Kategorie:");
    expect(h(false)).toContain("Eintragen können: Geschäftsführung, Statistiker.");
    const leer = { ...p, ohneKonto: [{ kategorie: "—", anzahl: 2, summe: 3, saetze: [] }] };
    expect(h(true, leer)).toContain("2 ohne Kategorie: zuerst an der Ausgabe die Kategorie eintragen, dann das Konto."); expect(h(true, leer)).not.toContain("Steuerberater.</div>");
  });
  it("das eigene Wort bekommt eine leere Zeile, und das dort gesetzte Konto bringt die Ausgabe in die Datei", () => {
    const h = renderToStaticMarkup(createElement(DatevEinstellungen, { einstellungen: { datev }, eigene: ["Material", "—"] }));
    expect(h).toContain("Ausgabe „Material“"); expect(h).not.toContain("ohne Kategorie");
    const p = stapel({ ...datev, konten: { ...datev.konten, Material: { konto: "3000", gegenkonto: "1200" } } }); expect(p.zeilen).toHaveLength(3); expect(p.ohneKonto).toEqual([]);
  });
});
