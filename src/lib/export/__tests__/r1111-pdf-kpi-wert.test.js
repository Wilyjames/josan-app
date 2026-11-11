// Revue 11.11 (A.l-pdf) · FAUTE : le chiffre d'une Kennzahl (15 pt) plus large
// que sa tuile (« 123.456,78 € » sur huit tuiles) était replié par jsPDF
// (« 123.456,7 » / « 8 € ») : la 2e ligne tombait sur le `sub`.
import { describe, it, expect } from "vitest";
import { neuesDokument, kpiBlock } from "../dokument.js";
import { seiten } from "./_pdfLesen.js";

describe("PDF · le chiffre d'une Kennzahl reste d'un seul tenant", () => {
  it("huit montants larges : entiers, dans la tuile, au-dessus du sub", async () => {
    const kpis = Array.from({ length: 8 }, (_, i) => ({ label: "Summe", wert: `12${i}.456,78 €`, sub: `Hinweis ${i} zum Betrag des Monats` }));
    const [s] = await seiten(neuesDokument({ titel: "T", querformat: true, bloecke: [kpiBlock(kpis)] }));
    const cw = (s.W - 80 - 70) / 8;
    kpis.forEach((k, i) => {
      const w = s.items.find((x) => x.s === k.wert);
      expect(w, `« ${k.wert} » doit sortir entier`).toBeTruthy();
      const x0 = 40 + i * (cw + 10);
      expect(w.x + w.w).toBeLessThanOrEqual(x0 + cw);
      const sub = s.items.filter((x) => x.s.startsWith(`Hinweis ${i}`));
      expect(sub.length, "le sub tient sur une ligne").toBe(1);
      expect(sub[0].x + sub[0].w).toBeLessThanOrEqual(x0 + cw);
      expect(w.y).toBeGreaterThan(sub[0].y + sub[0].h * 0.8);
    });
  });

  it("un chiffre court garde son corps de 15 pt", async () => {
    const [s] = await seiten(neuesDokument({ titel: "T", bloecke: [kpiBlock([{ label: "Offen", wert: "37" }])] }));
    expect(Math.round(s.items.find((x) => x.s === "37").h)).toBe(15);
  });
});
