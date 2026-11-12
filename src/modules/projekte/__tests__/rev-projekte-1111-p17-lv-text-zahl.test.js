// ============================================================
//  11.11.2026 · REVUE PROJEKTE — P-17 (décision de l'audit, TRANCHÉE selon la
//  recommandation la plus prudente, délégation de le propriétaire du 10.11).
//  Une cellule TEXTE d'une Mengenermittlung « 1.150 » se lisait 1,15 (la
//  maison lit 1150 partout ailleurs : zahlAusDe), et « 1.234.567 » se lisait
//  0 — une quantité effacée sans un mot. Les nombres Excel, « 1,5 » et
//  « 1.234,56 » se lisent comme avant. Monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import * as XLSX from "xlsx";
import { lvAusWorkbook } from "../lvImport.js";

const lies = (preis, menge) => {
  const ws = XLSX.utils.aoa_to_sheet([
    ["", "Projekt-Nr.", "P-17"],
    ["", "Projekt", "Los P-17 (erfunden)"],
    [],
    ["", "Positionen", "Kurztext", "Preis", "Menge - LV", "Betrag - LV", "Rest - LV", "Menge - NT", "Betrag - NT", "LN 1"],
    ["", "01.01.0010.", "[h] Einsatz Aufsicht", preis, menge, 0, 0, "", 0, 0],
  ]);
  const [p] = lvAusWorkbook({ SheetNames: ["P-17"], Sheets: { "P-17": ws } }).lose[0].positionen;
  return [p.preis, p.mengeLV];
};

describe("P-17 — une cellule texte d'un LV se lit à l'allemande", () => {
  it("« 1.150 » (texte) = 1150 — avant : 1,15", () => { expect(lies("20", "1.150")[1]).toBe(1150); });
  it("« 1.234.567 » = 1234567 — avant : 0", () => { expect(lies("20", "1.234.567")[1]).toBe(1234567); });
  it("inchangés : « 1,5 », « 1.234,56 € », « 12.50 », nombre Excel", () => {
    expect(lies("1.234,56 €", "1,5")).toEqual([1234.56, 1.5]);
    expect(lies("12.50", 40)).toEqual([12.5, 40]);
  });
});
