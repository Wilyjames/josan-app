// Revue 11.11 (A.l-pdf) · COLLISION : deux clics sur « Exportieren » pendant que
// la pièce se compose (ExcelJS / jsPDF chargés à la demande : la première fois,
// plusieurs centaines de ms) lançaient DEUX compositions et DEUX téléchargements
// du même fichier (« … (1).xlsx »). Une pièce déjà en cours sous le même nom
// n'est pas recomposée : le second clic reçoit la même promesse. Une fois la
// pièce rendue, un nouveau clic exporte de nouveau (ce n'est pas un verrou).
import fs from "node:fs";
import { describe, it, expect, afterEach, vi } from "vitest";
import { erzeugePremiumExcel } from "../excel.js";
import { erzeugePremiumPdf } from "../pdf.js";
import { neuesDokument, textBlock } from "../dokument.js";
import { downloadFalle } from "./_download.js";

// jsPDF en Node écrit le fichier par `fs.writeFileSync` (au lieu du
// téléchargement du navigateur) : on compte ces écritures, sans rien écrire.
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

const mappe = (dateiname) => ({ titel: "Lohn-Monat", dateiname, blaetter: [{ name: "Monat", kopf: ["A", "B"], zeilen: [["x", 1]] }] });

describe("Export · double clic", () => {
  it("Excel : deux clics pendant la composition = un seul fichier ; un clic après = un nouveau", async () => {
    const geladen = downloadFalle();
    const [a, b] = await Promise.all([erzeugePremiumExcel(mappe("Josan_Lohn_2026-10.xlsx")), erzeugePremiumExcel(mappe("Josan_Lohn_2026-10.xlsx"))]);
    expect([a, b]).toEqual([true, true]);
    expect(geladen.map((g) => g.name)).toEqual(["Josan_Lohn_2026-10.xlsx"]);
    await erzeugePremiumExcel(mappe("Josan_Lohn_2026-10.xlsx"));
    expect(geladen.length).toBe(2);
  });
  it("Excel : deux fichiers DIFFÉRENTS demandés ensemble sortent tous les deux", async () => {
    const geladen = downloadFalle();
    await Promise.all([erzeugePremiumExcel(mappe("a.xlsx")), erzeugePremiumExcel(mappe("b.xlsx"))]);
    expect(geladen.map((g) => g.name).sort()).toEqual(["a.xlsx", "b.xlsx"]);
  });
  it("Excel : une composition qui échoue ne bloque pas le clic suivant", async () => {
    const geladen = downloadFalle();
    await expect(erzeugePremiumExcel({ titel: "T", dateiname: "c.xlsx", blaetter: [{ name: "x", kopf: null }] })).rejects.toThrow();
    await erzeugePremiumExcel(mappe("c.xlsx"));
    expect(geladen.length).toBe(1);
  });
  it("PDF : deux clics pendant la composition = un seul fichier ; un clic après = un nouveau", async () => {
    const namen = [];
    vi.spyOn(fs, "writeFileSync").mockImplementation((n) => { namen.push(String(n)); });
    const dok = () => neuesDokument({ titel: "Lohn", bloecke: [textBlock("x")], dateiname: "Josan_Lohn_2026-10.pdf" });
    await Promise.all([erzeugePremiumPdf(dok()), erzeugePremiumPdf(dok())]);
    expect(namen).toEqual(["Josan_Lohn_2026-10.pdf"]);
    await erzeugePremiumPdf(dok());
    expect(namen.length).toBe(2);
  });
});
