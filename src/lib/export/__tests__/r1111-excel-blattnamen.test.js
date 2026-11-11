// Revue 11.11 (A.l-pdf) · FAUTE : le nom d'un onglet Excel était pris tel quel
// (coupé à 31). Excel interdit « \ / ? * [ ] : » dans un nom d'onglet, et deux
// onglets du même nom : ExcelJS LÈVE — « Exportieren » ne rendait rien, pour un
// nom de Baustelle « Gleis 4/5 » ou deux Baustellen homonymes à 31 signes.
import { describe, it, expect, afterEach, vi } from "vitest";
import { erzeugePremiumExcel } from "../excel.js";
import { downloadFalle, arbeitsmappe } from "./_download.js";

afterEach(() => { vi.unstubAllGlobals(); });

const blatt = (name) => ({ name, kopf: ["Position", "Betrag"], format: ["text", "euro"], zeilen: [["Diesel", 12.5]], summe: ["Summe", 12.5] });

describe("Excel · noms d'onglet", () => {
  it("un nom avec « / : ? * [ ] \\ » sort en onglet lisible, l'export aboutit", async () => {
    const geladen = downloadFalle();
    await erzeugePremiumExcel({ titel: "Kraftstoff", blaetter: [blatt("Gleis 4/5: Nord?"), blatt("[Lager]*\\Süd"), blatt("'Zitat'")], dateiname: "x.xlsx" });
    expect(geladen.length).toBe(1);
    const wb = await arbeitsmappe(geladen[0].blob);
    expect(wb.worksheets.map((w) => w.name)).toEqual(["Gleis 4-5- Nord-", "-Lager---Süd", "Zitat"]);
  });
  it("deux onglets homonymes (aussi après la coupe à 31, aussi à la casse près) sortent tous les deux", async () => {
    const geladen = downloadFalle();
    const lang = "Baustelle Hauptbahnhof Nord Gleis ";   // 34 signes : la coupe à 31 rend deux noms égaux
    await erzeugePremiumExcel({ titel: "Rentabilität", blaetter: [blatt(lang + "1"), blatt(lang + "2"), blatt("Lager"), blatt("LAGER"), blatt("")], dateiname: "x.xlsx" });
    const namen = (await arbeitsmappe(geladen[0].blob)).worksheets.map((w) => w.name);
    expect(namen.length).toBe(5);
    expect(new Set(namen.map((n) => n.toLowerCase())).size).toBe(5);
    for (const n of namen) { expect(n.length).toBeLessThanOrEqual(31); expect(n.length).toBeGreaterThan(0); }
    expect(namen[0]).toBe(lang.slice(0, 31));
    expect(namen[2]).toBe("Lager");
    expect(namen[4]).toBe("Rentabilität");
  });
});
