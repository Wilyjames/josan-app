// l-revue-c 11.11 — reprise de l'audit mod-lib G1 et G6 (a/rev-lib-1111, bced4c0ab), part C.
// Les deux CHANGENT un calcul de paie : derrière l'interrupteur unique `lohn_revue_lib`, AUS par défaut
// (docs/schalter/lohn-revue-lib.md ; décision A.chef-lib : un seul interrupteur pour G1/G5/G6).
// Personnes et taux du banc : inventés.
import { describe, it, expect, afterEach } from "vitest";
import { rund2 } from "../../lib/format.js";
import { kategorienLohn, zuschlagZahlt, lohnRevueLibSetzen, lohnRevueLib } from "../../lib/lohn.js";

const MA = { id: "m1", name: "Anna Muster", vertrag: "vollzeit_168" };
const sd = { mitarbeiter: [{ ...MA }], loehne: { m1: { std: 14.03 } } };
const lohn = (stunden) => kategorienLohn(sd, MA, [{ kuerzel: "UP", stunden, datum: "2026-11-05" }]);

afterEach(() => { lohnRevueLibSetzen(false); });

describe("G1 · lohn_revue_lib", () => {
  it("AUS est le défaut : 14,03 € × 5,5 h reste 77,16 € (la paie d'hier)", () => {
    expect(lohnRevueLib()).toBe(false);
    expect(lohn(5.5).betrag).toBe(77.16);
    expect(lohn(8).betrag).toBe(112.24);
  });
  it("AN : 14,03 € × 5,5 h → 77,17 € (rund2, le demi-centime vers le haut)", () => {
    lohnRevueLibSetzen(true);
    const r = lohn(5.5);
    expect(r.stunden).toBe(5.5);
    expect(r.betrag).toBe(77.17);
    expect(r.betrag).toBe(rund2(14.03 * 5.5));
  });
  it("AN : heures entières inchangées (14,03 × 8 = 112,24)", () => {
    lohnRevueLibSetzen(true);
    expect(lohn(8).betrag).toBe(112.24);
  });
});

describe("G6 · lohn_revue_lib", () => {
  it("AUS est le défaut : un pourcentage négatif « paie » encore (le calcul d'hier)", () => {
    expect(lohnRevueLib()).toBe(false);
    expect(zuschlagZahlt({ proz: -10 })).toBe(true);
    expect(zuschlagZahlt({ proz: 0 })).toBe(false);
    expect(zuschlagZahlt({ proz: 25 })).toBe(true);
  });
  it("AN : un pourcentage négatif ne paie pas ; le reste ne bouge pas", () => {
    lohnRevueLibSetzen(true);
    expect(zuschlagZahlt({ proz: -10 })).toBe(false);
    expect(zuschlagZahlt({ proz: 0 })).toBe(false);
    expect(zuschlagZahlt({ proz: 25 })).toBe(true);
    expect(zuschlagZahlt({ einheit: "eur", eurProStunde: "1,5" })).toBe(true);
  });
});
