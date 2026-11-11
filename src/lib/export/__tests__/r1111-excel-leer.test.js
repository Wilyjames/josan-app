// Revue 11.11 (A.l-pdf) · FAUTE : un export Excel SANS feuille (un filtre qui ne
// laisse rien, une liste de Baustellen vide) écrivait un classeur sans aucun
// onglet — un fichier qu'Excel déclare endommagé à l'ouverture. Et une ligne
// absente (`null`) dans une feuille faisait lever tout l'export.
// Le classeur porte alors UNE feuille, au gabarit, qui dit « Keine Daten ».
import { describe, it, expect, afterEach, vi } from "vitest";
import { erzeugePremiumExcel } from "../excel.js";
import { downloadFalle, arbeitsmappe } from "./_download.js";

afterEach(() => { vi.unstubAllGlobals(); });

describe("Excel · un export vide reste un fichier lisible", () => {
  it("aucune feuille : un onglet au gabarit, avec « Keine Daten »", async () => {
    const geladen = downloadFalle();
    await erzeugePremiumExcel({ titel: "Rentabilität", untertitel: "Oktober 2026", blaetter: [], dateiname: "leer.xlsx" });
    const wb = await arbeitsmappe(geladen[0].blob);
    expect(wb.worksheets.length).toBe(1);
    const ws = wb.worksheets[0];
    expect(ws.name).toBe("Rentabilität");
    expect(String(ws.getCell("A1").value)).toContain("Rentabilität");
    expect(String(ws.getCell("A2").value)).toContain("Oktober 2026");
    const texte = [];
    ws.eachRow((row) => row.eachCell((c) => texte.push(String(c.value))));
    expect(texte).toContain("Keine Daten");
  });
  it("une ligne absente est sautée, les autres sortent", async () => {
    const geladen = downloadFalle();
    await erzeugePremiumExcel({ titel: "T", dateiname: "n.xlsx", blaetter: [{ name: "A", kopf: ["Name", "Wert"], zeilen: [["eins", 1], null, undefined, ["zwei", 2]], summe: ["Summe", 3] }] });
    const ws = (await arbeitsmappe(geladen[0].blob)).worksheets[0];
    expect([5, 6, 7].map((r) => ws.getCell(`A${r}`).value)).toEqual(["eins", "zwei", "Summe"]);
    expect(ws.getCell("B7").value).toBe(3);
  });
});
