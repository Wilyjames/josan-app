// A6 · 23.12.2026 — le classeur s'imprime : A4, toute la largeur sur une feuille, l'en-tête répété. Données inventées.
import { describe, it, expect } from "vitest";
import ExcelJS from "exceljs";
import { erzeugePremiumExcel } from "../excel.js";
const bau = async (n) => {
  let blob = null; const u = URL.createObjectURL, d = globalThis.document, a = { click() {}, remove() {}, style: {}, setAttribute() {} };
  URL.createObjectURL = (b) => { blob = b; return "blob:x"; }; globalThis.document = { createElement: () => a, body: { appendChild() {}, removeChild() {} } };
  try { await erzeugePremiumExcel({ titel: "Liste", dateiname: `d${n}.xlsx`, blaetter: [{ name: "L", kopf: Array.from({ length: n }, (_, i) => "S" + i), zeilen: Array.from({ length: 200 }, () => Array(n).fill("x")) }] }); }
  finally { URL.createObjectURL = u; globalThis.document = d; }
  const wb = new ExcelJS.Workbook(); await wb.xlsx.load(await blob.arrayBuffer()); return wb.worksheets[0].pageSetup;
};
describe("Excel: Druck", () => {
  it("breite Liste quer, schmale hoch, Kopf auf jeder Seite", async () => {
    expect(await bau(12)).toMatchObject({ paperSize: 9, orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: "1:4" });
    expect((await bau(4)).orientation).toBe("portrait");
  });
});
