// R3.3 Statistik (Runde 2) — Dieselbe Lücke wie beim CSV (23a4024e) im PDF- und
// Excel-Export der Rentabilität: Die Summe-Zeile enthält die Töpfe „ohne
// Baustelle“ (Gemeinkosten, Mindestlohn-Aufstockung …), die Tabellenzeilen nicht.
//
// Rechenbeispiel: Baustelle A Kosten 400 €, Lohn 400 €, Erlös 1.000 €;
//   Gemeinkosten 50 €, Mindestlohn-Aufstockung 30 €.
//   Summe: Kosten 480 €, Lohn 430 €, Gewinn 520 €.
//   Zeilen vorher: Kosten 400 €. Jetzt: 400 + 50 + 30 = 480 €.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { rentabilitaetJeBaustelle } from "../logic.js";
import * as logic from "../logic.js";
import { mitFirmenKosten } from "../firmenkosten.js";

const res = mitFirmenKosten(rentabilitaetJeBaustelle({
  einsaetze: [{ id: "e1", date: new Date("2026-10-05T08:00:00"), baustelle: "A", wirk: { zaehlt: true }, wi: "w", tag: "2026-10-05" }],
  lohnBy: { e1: 400 }, erloes: { e1: 1000 }, periode: "monat", ankerIso: new Date("2026-10-15T12:00:00"),
}), { gemeinkosten: 50, mindest: 30 });

describe("R3.3 Statistik — PDF/Excel: die Töpfe ohne Baustelle stehen als Zeilen", () => {
  it("die Export-Zeilen (Baustellen + Töpfe) ergeben die Summe", () => {
    expect(typeof logic.seauExportZeilen).toBe("function");
    const alle = [...res.zeilen, ...logic.seauExportZeilen(res)];
    const sum = (f) => Math.round(alle.reduce((s, z) => s + (+z[f] || 0), 0) * 100) / 100;
    expect(sum("kosten")).toBe(480);
    expect(sum("lohn")).toBe(430);
    expect(sum("gewinn")).toBe(520);
    expect(res.summe.kosten).toBe(480);
  });
  it("PDF und Excel bauen ihre Zeilen aus Baustellen UND Töpfen", () => {
    const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "components", "StatistikBereich.jsx"), "utf8");
    const pdf = src.slice(src.indexOf("const pdf = async"), src.indexOf("const excel = async"));
    const excel = src.slice(src.indexOf("const excel = async"), src.indexOf("Export DATEV"));
    expect(pdf).toMatch(/const res = resExport;/);
    expect(excel).toMatch(/const res = resExport;/);
    // K4-Lücke G15/G16 : les lignes Baustelle viennent de la sicht d'export, les Töpfe restent.
    expect(src).toMatch(/const exportZeilen = \[\.\.\.sicht\.res\.zeilen, \.\.\.seauExportZeilen\(res\)\]/);
    expect(src).toMatch(/const resExport = \{ \.\.\.sicht\.res, zeilen: exportZeilen \}/);
  });
});
