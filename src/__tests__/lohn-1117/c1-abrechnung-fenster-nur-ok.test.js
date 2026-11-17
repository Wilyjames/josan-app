// C1 (17.11.2026) · décompte du Lohn-Manager + relevé Ist jamais libéré (« offen ») : les Zuschläge ne suivent pas une plage
// que personne n'a tranchée — ils suivent la proposition montrée au Lohn-Manager (le plan, ou l'Ist s'il est libéré).
// Clé lohn:abrechnung_fenster_nur_ok_1117 — AUS = le calcul d'avant. MONDE INVENTÉ.
import { describe, it, expect, afterEach } from "vitest";
import { lohnVoll, netMinutes, ABRECHNUNG_FENSTER_SCHALTER } from "../../lib/lohn.js";
import { vorschlagVon } from "../../modules/zeitbefund/abrechnung.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";

const sd = { mitarbeiter: [{ id: "m1", name: "Testperson Alpha" }], loehne: { m1: { "100 SI": 20 } } };
const DATUM = new Date(2026, 10, 14);   // samedi 14.11.2026, poste de nuit 22:00–06:00
const e = { id: "09.11-15.11.26_0_5_0", name: "Testperson Alpha", weekTag: "09.11-15.11.26", block: 0, tag: 5, pi: 0,
  date: DATUM, von: "22:00", bis: "06:00", net: netMinutes("22:00", "06:00", DATUM), funktion: "100 SI", status: "Erfolgreich", uhrzeit: "22:00-06:00" };
const OFFEN = { von: "14:00", bis: "22:00", abgleich: "offen" }, OK = { von: "21:00", bis: "05:00", abgleich: "ok" };
const bild = (ist) => { const L = lohnVoll(sd, e, DATUM, ist); return { von: L.von, bis: L.bis, zuschlag: +L.zu.sum.toFixed(2), total: +L.total.toFixed(2) }; };
const ABR = { abrechnung: { minuten: 450 } };

afterEach(() => lohnEntscheidSetzen(ABRECHNUNG_FENSTER_SCHALTER, null));

describe("C1 · décompte + Ist non libéré", () => {
  it("témoin : la proposition montrée au Lohn-Manager est le plan 22:00–06:00", () => {
    expect(vorschlagVon({ tag: "2026-11-14", plan: { von: "22:00", bis: "06:00", netto: e.net }, ist: OFFEN })).toMatchObject({ herkunft: "plan", von: "22:00", bis: "06:00" });
  });
  it("AN : avec un relevé « offen » 14:00–22:00, le décompte de 450 min paie les Zuschläge du plan", () => {
    const plan = bild({ von: null, bis: null, abgleich: null, ...ABR });
    lohnEntscheidSetzen(ABRECHNUNG_FENSTER_SCHALTER, true);
    expect(bild({ ...OFFEN, ...ABR })).toEqual(plan);
    expect(plan).toMatchObject({ von: "22:00", bis: "06:00" });
  });
  it("AN : un relevé LIBÉRÉ garde ses bornes (rien ne bouge)", () => {
    const aus = bild({ ...OK, ...ABR });
    lohnEntscheidSetzen(ABRECHNUNG_FENSTER_SCHALTER, true);
    expect(bild({ ...OK, ...ABR })).toEqual(aus);
    expect(aus).toMatchObject({ von: "21:00", bis: "05:00" });
  });
  it("AN : sans décompte, rien ne bouge (relevé offen ou libéré)", () => {
    const aus = [bild(OFFEN), bild(OK), bild(null)];
    lohnEntscheidSetzen(ABRECHNUNG_FENSTER_SCHALTER, true);
    expect([bild(OFFEN), bild(OK), bild(null)]).toEqual(aus);
  });
  it("AUS (défaut) : comme avant — les Zuschläge suivent le relevé non libéré", () => {
    expect(bild({ ...OFFEN, ...ABR })).toMatchObject({ von: "14:00", bis: "22:00" });
    expect(bild({ ...OFFEN, ...ABR }).zuschlag).not.toBe(bild({ von: null, bis: null, abgleich: null, ...ABR }).zuschlag);
  });
});
