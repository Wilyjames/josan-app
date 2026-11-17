// B1d (17.11.2026) · la paie Büro transmet le pointage à « le travail l'emporte » quand elle reçoit des Einsätze.
// Clé lohn:urlaub_arbeit_mit_ist_1117 — AUS = la paie d'avant. MONDE INVENTÉ.
import { describe, it, expect, afterEach } from "vitest";
import { bueroKategorienJeMa } from "../../modules/lohn/buero.js";
import { statusWirkung } from "../../lib/lohn.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";
import { LOHN_SCHALTER_1117_B1 } from "../../lib/lohnSchalter1117b1.js";

const KEY = LOHN_SCHALTER_1117_B1.urlaubArbeitMitIst;
const MA = { id: "ma-bd", name: "Bank Dora", vertrag: "vollzeit", bereich: "buero", einsatzbereich: "buero" };
const SD = { mitarbeiter: [MA], loehne: { [MA.id]: { std: 20 } } };
const TAG = "2026-10-12";
const E = { id: "e-bd", name: MA.name, funktion: "", baustelle: "BS-Fiktiv", von: "08:00", bis: "16:00", net: 450,
  date: new Date(TAG + "T00:00:00"), status: "", uhrzeit: "08:00-16:00", wirk: statusWirkung(""), konstatOffen: true };
const IST = { [E.id]: { von: "08:00", bis: "16:00", st: "ok" } };
const URLAUB = { id: "a-bd", typ: "urlaub", status: "genehmigt", name: MA.name, maId: MA.id, von: TAG, bis: TAG };
const urlaub = (extra) => [...bueroKategorienJeMa({ sd: SD, monat: "2026-10", antraege: [URLAUB], einsaetze: [E], konfig: { [MA.id]: { modus: "stunde", satz: 20 } }, ...extra }).values()]
  .flat().filter((k) => k.kuerzel === "Urlaub").map((k) => k.datum);

afterEach(() => lohnEntscheidSetzen(KEY, null));

describe("B1d · paie Büro, Urlaub sur un jour de chantier pointé (constat ouvert)", () => {
  it("témoin : la personne Büro a bien son jour d'Urlaub sans Einsatz", () => {
    lohnEntscheidSetzen(KEY, true);
    expect([...bueroKategorienJeMa({ sd: SD, monat: "2026-10", antraege: [URLAUB], konfig: { [MA.id]: { modus: "stunde", satz: 20 } } }).values()].flat().filter((k) => k.kuerzel === "Urlaub").map((k) => k.datum)).toEqual([TAG]);
  });
  it("AN + pointage : le jour travaillé n'est pas aussi un jour d'Urlaub payé", () => {
    lohnEntscheidSetzen(KEY, true);
    expect(urlaub({ ist: IST })).toEqual([]);
  });
  it("AN sans pointage transmis : comme avant", () => {
    lohnEntscheidSetzen(KEY, true);
    expect(urlaub({})).toEqual([TAG]);
  });
  it("AUS (défaut) : comme avant, même avec le pointage", () => {
    lohnEntscheidSetzen(KEY, false);
    expect(urlaub({ ist: IST })).toEqual([TAG]);
  });
});
