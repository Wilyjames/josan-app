// B1 (17.11.2026) · « le travail l'emporte » (décision A, 10.11) voit le POINTAGE : une Schicht pointée
// dont le constat de Durchführung est encore ouvert est PAYÉE par la paie (un pointage suffit) — le jour
// d'Urlaub accordé ce jour-là n'est donc ni payé en plus, ni débité.
// Clé lohn:urlaub_arbeit_mit_ist_1117 — AUS = la paie d'avant, au centime. MONDE INVENTÉ.
import { describe, it, expect, afterEach } from "vitest";
import { kategorienAusDaten } from "../../modules/lohn/nachweis.js";
import { kategorienJeMaBauer } from "../../modules/lohn/lohnMonatQuelle.js";
import { berechneLohnMonat } from "../../modules/lohn/logic.js";
import { belegteTageAusFakten } from "../../modules/verwaltung/logic.js";
import { urlaubArbeitKonflikte } from "../../modules/abwesenheit/arbeitStattUrlaub.js";
import { statusWirkung } from "../../lib/lohn.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";
import { LOHN_SCHALTER_1117_B1 } from "../../lib/lohnSchalter1117b1.js";

const KEY = LOHN_SCHALTER_1117_B1.urlaubArbeitMitIst;
const MA = { id: "ma-b1", name: "Bank Berta", vertrag: "vollzeit" };
const SD = { mitarbeiter: [MA], loehne: { [MA.id]: { std: 20 } } };
const TAG = "2026-10-12";   // lundi, passé, ≥ KONSTAT_PFLICHT_AB (01.10.2026)
const E = { id: "e-b1", name: MA.name, funktion: "", baustelle: "BS-Fiktiv", von: "08:00", bis: "16:00", net: 450,
  date: new Date(TAG + "T00:00:00"), status: "", uhrzeit: "08:00-16:00", wirk: statusWirkung(""), konstatOffen: true };
const IST = { [E.id]: { von: "08:00", bis: "16:00", st: "ok" } };
const URLAUB = { id: "a-b1", typ: "urlaub", status: "genehmigt", name: MA.name, maId: MA.id, von: TAG, bis: TAG };
const HEUTE = "2026-11-17";
const zeile = (ist) => {
  const kats = kategorienAusDaten({ monat: "2026-10", ma: MA, antraege: [URLAUB], einsaetze: [E], sd: SD, heute: HEUTE, ist: IST });
  const A = berechneLohnMonat({ einsaetze: [E], sd: SD, konfig: {}, ist, monat: "2026-10", kategorienJeMa: new Map([[MA.name, kats]]) }).rows[0];
  return { count: A.count, grund: A.grund, katStunden: A.katStunden, katBetrag: A.katBetrag, brutto: A.brutto };
};

afterEach(() => lohnEntscheidSetzen(KEY, null));

describe("B1 · Urlaub sur un jour travaillé et pointé, constat de Durchführung ouvert", () => {
  it("AN : la Schicht est payée, le jour d'Urlaub ne l'est pas en plus (7,5 h × 20 € = 150 €)", () => {
    lohnEntscheidSetzen(KEY, true);
    expect(zeile(IST)).toEqual({ count: 1, grund: 150, katStunden: 0, katBetrag: 0, brutto: 150 });
  });
  it("AN : la fabrique du Lohn-Monat (kategorienJeMaBauer) transmet le pointage", () => {
    lohnEntscheidSetzen(KEY, true);
    const kats = kategorienJeMaBauer({ antraege: [URLAUB], verwaltung: {}, sd: SD, einsaetze: [E], ist: IST })("2026-10");
    expect([...kats.values()].flat().filter((k) => k.kuerzel === "Urlaub")).toEqual([]);
  });
  it("AN : le compte ne débite pas ce jour (« Arbeit ») et la Verwaltung est prévenue", () => {
    lohnEntscheidSetzen(KEY, true);
    expect(belegteTageAusFakten({ ma: MA, antraege: [URLAUB], einsaetze: [E], heute: HEUTE, ist: IST })[TAG]).toBe("Arbeit");
    expect(urlaubArbeitKonflikte({ antraege: [URLAUB], einsaetze: [E], heute: HEUTE, ist: IST }).map((k) => k.datum)).toEqual([TAG]);
  });
  it("AN, Schicht NON pointée (constat ouvert) : rien n'est payé comme travail, l'Urlaub reste payé", () => {
    lohnEntscheidSetzen(KEY, true);
    const kats = kategorienAusDaten({ monat: "2026-10", ma: MA, antraege: [URLAUB], einsaetze: [E], sd: SD, heute: HEUTE, ist: {} });
    expect(kats.filter((k) => k.kuerzel === "Urlaub").map((k) => k.datum)).toEqual([TAG]);
  });
  it("AUS (défaut) : la paie d'avant, inchangée — travail 150 € + Urlaub 160 € = 310 €", () => {
    lohnEntscheidSetzen(KEY, false);
    expect(zeile(IST)).toEqual({ count: 1, grund: 150, katStunden: 8, katBetrag: 160, brutto: 310 });
    expect(belegteTageAusFakten({ ma: MA, antraege: [URLAUB], einsaetze: [E], heute: HEUTE, ist: IST })[TAG]).toBe("Urlaub");
  });
});
