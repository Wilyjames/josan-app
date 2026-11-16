// R3.3 Etappe 2 · Inhaber-Entscheid (2) — PROGNOSE SYMMETRISCH.
// Vorher: die Kosten wurden im bisherigen Tagesrhythmus bis Projektende
// hochgerechnet, die Erlöse NICHT. Jede halb fertige Baustelle wurde so rot:
//   Erlös 100.000 €, Kosten 80.000 € nach 50 Tagen, 50 Tage Rest:
//   vorher Kosten-Ende 160.000 €, Erlös-Ende 100.000 € → −60.000 € (−60 %), ROT.
// Regel jetzt (Konzept §G „le rythme … projeté sur ce qui reste“, für beide
// Seiten): Erlös UND Kosten laufen im bisherigen Tagesrhythmus weiter; dazu
// kommen die bekannten Einmalwerte (offene Forderungen, Restkosten).
//   Kosten-Ende 80.000 + 80.000/50×50 = 160.000; Erlös-Ende 100.000 + 100.000/50×50 = 200.000
//   → +40.000 € (20 %) — dieselbe Marge wie heute, solange nichts Einmaliges dazukommt.
import { describe, it, expect } from "vitest";
import { prognoseRechnen } from "../wirtschaft.js";

describe("R3.3 E2 (2) — Erlöse und Kosten nach derselben Regel hochgerechnet", () => {
  it("halbe Laufzeit, 20 % Marge: die Prognose bleibt bei 20 %", () => {
    const p = prognoseRechnen({ erloesIst: 100000, kostenIst: 80000, tageGelaufen: 50, tageRest: 50 });
    expect(p.kostenEnde).toBe(160000);
    expect(p.erloesEnde).toBe(200000);
    expect(p.ergebnis).toBe(40000);
    expect(p.marge).toBe(20);
  });
  it("Einmalwerte wirken je auf ihre Seite: 10.000 € offene Forderung, 30.000 € Restkosten", () => {
    const p = prognoseRechnen({ erloesIst: 100000, erloesOffen: 10000, kostenIst: 80000,
      restKosten: 30000, tageGelaufen: 50, tageRest: 50 });
    expect(p.erloesEnde).toBe(210000);
    expect(p.kostenEnde).toBe(190000);
    expect(p.ergebnis).toBe(20000);
  });
  it("ohne Restlaufzeit: keine Hochrechnung, auf keiner Seite", () => {
    const p = prognoseRechnen({ erloesIst: 100, kostenIst: 50, tageGelaufen: 10, tageRest: 0 });
    expect(p.erloesEnde).toBe(100);
    expect(p.kostenEnde).toBe(50);
  });
});
