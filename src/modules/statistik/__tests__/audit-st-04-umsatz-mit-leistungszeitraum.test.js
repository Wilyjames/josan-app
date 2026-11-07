// AUDIT-STATISTIK ST-04 (banc ROUGE attendu sur a1f95e4a4)
// Le formulaire Eigene Kosten (StatistikBereich.jsx:1700) propose le
// Leistungszeitraum AUSSI pour « umsatzanteil ». Le moteur
// (logic.js:1103-1124) répartit pourtant tout coût pauschal à Zeitraum
// « pro Kopf & Tag », quelle que soit la règle choisie.
import { describe, it, expect } from "vitest";
import { rentabilitaetJeBaustelle } from "../logic.js";

const W = { zaehlt: true, lohn: true, zuschl: true, fuel: true };
const e = (id, baustelle, date) => ({ id, baustelle, date: new Date(date + "T08:00:00"), wirk: W, net: 480, wi: 0, tag: 0, name: "MA " + id });

describe("ST-04 — « nach Umsatz » + Leistungszeitraum", () => {
  it("la règle « umsatzanteil » choisie est appliquée dans le Zeitraum", () => {
    // Nord : 3 jours, 1000 € d'Erlös ; Süd : 1 jour, 3000 € d'Erlös.
    const res = rentabilitaetJeBaustelle({
      einsaetze: [e("1", "Nord", "2026-10-05"), e("2", "Nord", "2026-10-06"), e("3", "Nord", "2026-10-07"), e("4", "Süd", "2026-10-08")],
      lohnBy: {}, fuelBy: {}, erloes: { 1: 1000 / 3, 2: 1000 / 3, 3: 1000 / 3, 4: 3000 },
      kostenPositionen: [{ id: "K1", kategorie: "frei", betrag: 400, datum: "2026-10-01",
        verteilungsregel: "umsatzanteil", von: "2026-10-01", bis: "2026-10-31" }],
      periode: "monat", ankerIso: "2026-10-15",
    });
    const z = Object.fromEntries(res.zeilen.map((r) => [r.baustelle, r]));
    const nord = z.Nord.sonstige + z.Nord.pauschalUmlage, sued = z["Süd"].sonstige + z["Süd"].pauschalUmlage;
    // attendu nach Umsatz : Nord 100 €, Süd 300 € — ROUGE : Nord 300 €, Süd 100 € (pro Kopf-Tag)
    expect(nord).toBeCloseTo(100, 2);
    expect(sued).toBeCloseTo(300, 2);
  });
});
