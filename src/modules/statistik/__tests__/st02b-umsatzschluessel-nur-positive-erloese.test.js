// LAUF 4 · ST-02 (banc de correction, renforce audit-st-02) : la base « erloes »
// ne compte que les Erlöse POSITIFS — le chantier à Erlös négatif reçoit 0,
// l'autre exactement le pool ; et un Erlös négatif ne bascule pas la clé sur
// une autre base tant qu'un Erlös positif existe. Données inventées.
import { describe, it, expect } from "vitest";
import { rentabilitaetJeBaustelle, anteilSchluessel } from "../logic.js";

const W = { zaehlt: true, lohn: true, zuschl: true, fuel: true };
const e = (id, baustelle, date) => ({ id, baustelle, date: new Date(date + "T08:00:00"), wirk: W, net: 480, wi: 0, tag: 0, name: "MA " + id });

describe("ST-02b — nach Umsatz : seuls les Erlöse positifs", () => {
  it("Nord (−500) 0 €, Süd (+1500) le pool entier", () => {
    const res = rentabilitaetJeBaustelle({
      einsaetze: [e("1", "Nord", "2026-10-05"), e("2", "Süd", "2026-10-06")],
      lohnBy: { 1: 0, 2: 0 }, fuelBy: {}, erloes: { 1: -500, 2: 1500 },
      kostenPositionen: [{ id: "K1", kategorie: "frei", betrag: 1000, datum: "2026-10-10", wirkung: "pauschal_umsatz" }],
      periode: "monat", ankerIso: "2026-10-15",
    });
    const z = Object.fromEntries(res.zeilen.map((r) => [r.baustelle, r]));
    expect(z.Nord.pauschalUmlage).toBeCloseTo(0, 2);
    expect(z["Süd"].pauschalUmlage).toBeCloseTo(1000, 2);
  });
  it("la clé reste « erloes » ; tous négatifs → repli sur la base suivante", () => {
    expect(anteilSchluessel([{ erloesCt: -50000, tage: 1 }, { erloesCt: 150000, tage: 3 }], "erloes").basis).toBe("erloes");
    expect(anteilSchluessel([{ erloesCt: -50000, tage: 1 }, { erloesCt: -1, tage: 3 }], "erloes").basis).toBe("tage");
  });
});
