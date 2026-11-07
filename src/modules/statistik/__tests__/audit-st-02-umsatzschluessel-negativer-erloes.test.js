// AUDIT-STATISTIK ST-02 (banc ROUGE attendu sur a1f95e4a4)
// Pool « Pauschal nach Umsatz » : un chantier dont l'Erlös de la période est
// NÉGATIF (Gutschrift sans facture d'origine payée dans la période, ou
// Gutschrift > encaissé) reçoit une part NÉGATIVE du pool — ses coûts
// baissent — et l'autre chantier porte PLUS que 100 % du pool.
import { describe, it, expect } from "vitest";
import { rentabilitaetJeBaustelle } from "../logic.js";

const W = { zaehlt: true, lohn: true, zuschl: true, fuel: true };
const e = (id, baustelle, date) => ({ id, baustelle, date: new Date(date + "T08:00:00"), wirk: W, net: 480, wi: 0, tag: 0, name: "MA " + id });

describe("ST-02 — clé « nach Umsatz » et Erlös négatif", () => {
  it("aucune part de pool n'est négative, aucune ne dépasse le pool", () => {
    const res = rentabilitaetJeBaustelle({
      einsaetze: [e("1", "Nord", "2026-10-05"), e("2", "Süd", "2026-10-06")],
      lohnBy: { 1: 0, 2: 0 }, fuelBy: {},
      erloes: { 1: -500, 2: 1500 },          // Nord : Gutschrift −500 dans la période
      kostenPositionen: [{ id: "K1", kategorie: "frei", betrag: 1000, datum: "2026-10-10", wirkung: "pauschal_umsatz" }],
      periode: "monat", ankerIso: "2026-10-15",
    });
    const z = Object.fromEntries(res.zeilen.map((r) => [r.baustelle, r]));
    // ROUGE : Nord −500,00 / Süd 1500,00
    expect(z.Nord.pauschalUmlage).toBeGreaterThanOrEqual(0);
    expect(z["Süd"].pauschalUmlage).toBeLessThanOrEqual(1000);
  });
});
