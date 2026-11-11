// l-revue-c 11.11 — reprise de l'audit mod-lib G1 et G6 (a/rev-lib-1111, bced4c0ab), part C.
// Les deux CHANGENT un calcul de paie : chacun vit derrière son interrupteur, AUS par défaut
// (docs/schalter/lohn-abwesenheit-rund2.md, docs/schalter/lohn-zuschlag-negativ-streng.md).
// Personnes et taux du banc : inventés.
import { describe, it, expect, afterEach } from "vitest";
import { rund2 } from "../../lib/format.js";
import { kategorienLohn, zuschlagZahlt, lohnAbwesenheitRund2Setzen, lohnAbwesenheitRund2, lohnZuschlagNegativStrengSetzen, lohnZuschlagNegativStreng } from "../../lib/lohn.js";

const MA = { id: "m1", name: "Anna Muster", vertrag: "vollzeit_168" };
const sd = { mitarbeiter: [{ ...MA }], loehne: { m1: { std: 14.03 } } };
const lohn = (stunden) => kategorienLohn(sd, MA, [{ kuerzel: "UP", stunden, datum: "2026-11-05" }]);

afterEach(() => { lohnAbwesenheitRund2Setzen(false); lohnZuschlagNegativStrengSetzen(false); });

describe("G1 · lohn_abwesenheit_rund2", () => {
  it("AUS est le défaut : 14,03 € × 5,5 h reste 77,16 € (la paie d'hier)", () => {
    expect(lohnAbwesenheitRund2()).toBe(false);
    expect(lohn(5.5).betrag).toBe(77.16);
    expect(lohn(8).betrag).toBe(112.24);
  });
  it("AN : 14,03 € × 5,5 h → 77,17 € (rund2, le demi-centime vers le haut)", () => {
    lohnAbwesenheitRund2Setzen(true);
    const r = lohn(5.5);
    expect(r.stunden).toBe(5.5);
    expect(r.betrag).toBe(77.17);
    expect(r.betrag).toBe(rund2(14.03 * 5.5));
  });
  it("AN : heures entières inchangées (14,03 × 8 = 112,24)", () => {
    lohnAbwesenheitRund2Setzen(true);
    expect(lohn(8).betrag).toBe(112.24);
  });
});

describe("G6 · lohn_zuschlag_negativ_streng", () => {
  it("AUS est le défaut : un pourcentage négatif « paie » encore (le calcul d'hier)", () => {
    expect(lohnZuschlagNegativStreng()).toBe(false);
    expect(zuschlagZahlt({ proz: -10 })).toBe(true);
    expect(zuschlagZahlt({ proz: 0 })).toBe(false);
    expect(zuschlagZahlt({ proz: 25 })).toBe(true);
  });
  it("AN : un pourcentage négatif ne paie pas ; le reste ne bouge pas", () => {
    lohnZuschlagNegativStrengSetzen(true);
    expect(zuschlagZahlt({ proz: -10 })).toBe(false);
    expect(zuschlagZahlt({ proz: 0 })).toBe(false);
    expect(zuschlagZahlt({ proz: 25 })).toBe(true);
    expect(zuschlagZahlt({ einheit: "eur", eurProStunde: "1,5" })).toBe(true);
  });
});
