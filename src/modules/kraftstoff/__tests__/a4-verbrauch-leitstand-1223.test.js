// A4 (23.12.2026) : la consommation réelle se calcule aussi sur la vue du Leitstand (Beleg rattaché à l'Anfrage).
import { describe, it, expect } from "vitest";
import { echterVerbrauch } from "../logic.js";
import { leitstandAus } from "../fuelreqRein.js";

const S = {
  anfragen: ["1", "2"].map((n) => ({ id: "a" + n, fahrzeugId: "f1", name: "Person " + n })),
  transaktionen: ["1", "2"].map((n) => ({ id: "t" + n, anfrageId: "a" + n, betrag: 100 })),
  belege: [{ id: "b1", transaktionId: "t1", belegBetrag: 80, kmStand: 10000, createdAt: "2026-12-01T08:00:00Z" },
    { id: "b2", transaktionId: "t2", belegBetrag: 90, kmStand: 10500, createdAt: "2026-12-08T08:00:00Z" }],
  bewegungen: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [],
};
const opt = { preisEurL: 1.8, fahrzeuge: [{ id: "f1", kennzeichen: "XX-UE 100", verbrauch: 8 }] };

describe("Verbrauch von Tank zu Tank", () => {
  it("magasin et vue du Leitstand : le même résultat, 50 l auf 500 km = 10 l/100 km", () => {
    const magasin = echterVerbrauch(S, opt), sicht = echterVerbrauch(leitstandAus(S), opt);
    expect(magasin[0].istVerbrauch).toBe(10);
    expect(sicht).toEqual(magasin);
  });
  it("un Beleg retiré ne compte pas ; sans rien, une liste vide", () => {
    expect(echterVerbrauch(leitstandAus({ ...S, belege: S.belege.map((b, i) => (i ? { ...b, geloescht: true } : b)) }), opt)[0].messungen).toBe(0);
    expect(echterVerbrauch({}, opt)).toEqual([]);
    expect(echterVerbrauch(null, opt)).toEqual([]);
  });
});
