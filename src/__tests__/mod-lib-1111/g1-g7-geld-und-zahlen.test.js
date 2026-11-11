// ============================================================
//  Audit 11.11.2026 (mod-lib) — argent et nombres.
//   G1  kategorienLohn : 14,03 € × 5,5 h = 77,165 → 77,16 (arrondi privé)
//       au lieu de 77,17 (règle de la maison `rund2`).
//   G2  euro() : n'arrondissait pas comme `rund2` (77,16 à côté d'un total
//       77,17), écrivait « -0,00 € » et « NaN € ».
//   G3  zahlAusDe : « 1,234.56 » (anglais) lu 1,23456.
//   G4  zahlAusDe : « 0.500 » lu 500.
//   G5  netMinutes : « 07:60 » lu 08:00 et payé.
//   G6  zuschlagZahlt : un pourcentage négatif « payait ».
//   G7  kommaText : « 19.125 » réaffiché « 19125 ».
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { euro, rund2, zahlAusDe } from "../../lib/format.js";
import { kategorienLohn, netMinutes, zuschlagZahlt, istTagVersatz, lohnMinuteStrengSetzen, lohnMinuteStreng } from "../../lib/lohn.js";
import { kommaText, punktText } from "../../lib/tarifZahl.js";

describe("G1 · kategorienLohn arrondit comme la maison (le demi-centime vers le haut)", () => {
  const MA = { id: "m1", name: "Anna Muster", vertrag: "vollzeit_168" };
  const sd = { mitarbeiter: [{ ...MA }], loehne: { m1: { std: 14.03 } } };
  const lohn = (stunden) => kategorienLohn(sd, MA, [{ kuerzel: "UP", stunden, datum: "2026-11-05" }]);
  it("14,03 € × 5,5 h → 77,17 €", () => {
    const r = lohn(5.5);
    expect(r.stunden).toBe(5.5);
    expect(r.betrag).toBe(77.17);
    expect(r.betrag).toBe(rund2(14.03 * 5.5));
  });
  it("heures entières : inchangé (14,03 × 8 = 112,24)", () => { expect(lohn(8).betrag).toBe(112.24); });
});

describe("G2 · euro() — le même centime que rund2, jamais « -0,00 € » ni « NaN € »", () => {
  it("77,165 → « 77,17 € » (le Grundlohn affiché = le total affiché)", () => {
    expect(euro(330 / 60 * 14.03)).toBe("77,17 €");
    expect(euro(1.005)).toBe("1,01 €");
  });
  it("un zéro négatif s'écrit « 0,00 € »", () => {
    expect(euro(-0.004)).toBe("0,00 €");
    expect(euro(0.3 - (0.1 + 0.2))).toBe("0,00 €");
  });
  it("l'illisible s'écrit « 0,00 € », comme promis", () => {
    for (const x of ["abc", {}, undefined, null, "", NaN]) expect(euro(x)).toBe("0,00 €");
  });
  it("le reste ne bouge pas", () => {
    expect(euro(42930)).toBe("42.930,00 €");
    expect(euro(-1234567.891)).toBe("-1.234.567,89 €");
    expect(euro("12.5")).toBe("12,50 €");
    expect(euro(0)).toBe("0,00 €");
    expect(euro(999.994)).toBe("999,99 €");
    expect(euro(-0.5)).toBe("-0,50 €");
  });
});

describe("G3/G4 · zahlAusDe — jamais un nombre deviné", () => {
  it("le format anglais avec virgule de milliers → null", () => {
    expect(zahlAusDe("1,234.56")).toBe(null);
    expect(zahlAusDe("1.2.3,4")).toBe(null);
  });
  it("« 0.500 » reste un demi, « 0.125 » un huitième", () => {
    expect(zahlAusDe("0.500")).toBe(0.5);
    expect(zahlAusDe("0.125")).toBe(0.125);
    expect(zahlAusDe("-0.250")).toBe(-0.25);
  });
  it("les formes de la maison ne bougent pas", () => {
    expect(zahlAusDe("1.234,56")).toBe(1234.56);
    expect(zahlAusDe("1.234.567,8")).toBe(1234567.8);
    expect(zahlAusDe("1.150")).toBe(1150);
    expect(zahlAusDe("1.234.567")).toBe(1234567);
    expect(zahlAusDe("1150.50")).toBe(1150.5);
    expect(zahlAusDe("5,5")).toBe(5.5);
    expect(zahlAusDe(",5")).toBe(0.5);
    expect(zahlAusDe("− 12,30 €")).toBe(-12.3);
    expect(zahlAusDe("1234,5")).toBe(1234.5);
    expect(zahlAusDe("")).toBe(null);
    expect(zahlAusDe("abc")).toBe(null);
  });
});

// revue 11.11 (P031-F2) : règle de PAIE → derrière l'interrupteur `lohn_minute_streng` (AUS par défaut) ; ce bloc la joue AN, et AUS garde le calcul d'hier
describe("G5 · une minute impossible ne se paie pas (interrupteur AN)", () => {
  beforeAll(() => lohnMinuteStrengSetzen(true));
  afterAll(() => lohnMinuteStrengSetzen(false));
  it("« 07:60 » et « 07:99 » → 0 minute", () => {
    expect(netMinutes("07:60", "15:00")).toBe(0);
    expect(netMinutes("07:99", "15:00")).toBe(0);
    expect(netMinutes("07:00", "15:75")).toBe(0);
  });
  it("une heure réelle ne bouge pas, 24:00 reste minuit", () => {
    expect(netMinutes("22:00", "24:00")).toBe(netMinutes("22:00", "00:00"));
    expect(netMinutes("22:00", "24:00")).toBeGreaterThan(0);
    expect(netMinutes("07:00", "15:59")).toBeGreaterThan(netMinutes("07:00", "15:00"));
    expect(netMinutes("7.30", "15.00")).toBe(netMinutes("07:30", "15:00"));
  });
  it("istTagVersatz ne déplace rien sur une heure impossible", () => {
    expect(istTagVersatz("22:00", "06:00", "01:70", "06:00")).toBe(0);
  });
});

describe("G5 · interrupteur AUS (défaut) : la paie d'hier ne bouge pas", () => {
  it("AUS est la position par défaut, et « 07:60 » s'y lit encore 08:00", () => {
    expect(lohnMinuteStreng()).toBe(false);
    expect(netMinutes("07:60", "15:00")).toBe(netMinutes("08:00", "15:00"));
    expect(netMinutes("07:60", "15:00")).toBeGreaterThan(0);
  });
});

describe("G6 · un pourcentage négatif ne « paie » pas", () => {
  it("zuschlagZahlt", () => {
    expect(zuschlagZahlt({ proz: -10 })).toBe(false);
    expect(zuschlagZahlt({ proz: 0 })).toBe(false);
    expect(zuschlagZahlt({ proz: 25 })).toBe(true);
    expect(zuschlagZahlt({ einheit: "eur", eurProStunde: "1,5" })).toBe(true);
  });
});

describe("G7 · kommaText relit ce que punktText a émis", () => {
  it("« 19,125 » → \"19.125\" → « 19,125 »", () => {
    expect(punktText("19,125")).toBe("19.125");
    expect(kommaText("19.125")).toBe("19,125");
    expect(kommaText("1.234")).toBe("1,234");
  });
  it("le reste ne bouge pas", () => {
    expect(kommaText(19.5)).toBe("19,5");
    expect(kommaText("19,5")).toBe("19,5");
    expect(kommaText("")).toBe("");
    expect(kommaText(null)).toBe("");
    expect(kommaText("abc")).toBe("abc");
  });
});
