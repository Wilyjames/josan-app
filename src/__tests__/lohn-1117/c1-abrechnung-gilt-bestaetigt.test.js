// C1 (17.11.2026) · le décompte du Lohn-Manager commande la paie — aussi quand la Bestätigung de la Schicht est restée
// ouverte. Clé lohn:abrechnung_gilt_bestaetigt_1117 — AUS = la carte des confirmations telle quelle. MONDE INVENTÉ.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { netMinutes } from "../../lib/lohn.js";
import { befundKarte } from "../../modules/zeitbefund/leser.js";
import { berechneLohnMonat } from "../../modules/lohn/logic.js";
import { ABRECHNUNG_GILT_SCHALTER, statusMapMitAbrechnung } from "../../modules/lohn/istGilt.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";

const NAME = "Testperson Alpha", TAG = "09.11-15.11.26";
const sd = { mitarbeiter: [{ id: "m1", name: NAME }], loehne: { m1: { "100 SI": 20 } } };
const DATUM = new Date(2026, 10, 10);
const e = { id: `${TAG}_0_1_0`, name: NAME, weekTag: TAG, block: 0, tag: 1, pi: 0, date: DATUM,
  von: "07:00", bis: "15:00", net: netMinutes("07:00", "15:00", DATUM), funktion: "100 SI", status: "Erfolgreich", uhrzeit: "07:00-15:00" };
const befund = (korrekturen) => ({ "t:2026-11-10|p:testperson alpha": { tag: "2026-11-10", person: { name: NAME }, ort: { weekTag: TAG, bi: 0, d: 1, pi: 0 }, korrekturen } });
const ABR = { id: "k", art: "abrechnung", kategorie: "einsatz_nicht_erfasst", text: "erfunden", minuten: 480, version: 1, ts: "2026-11-11T10:00:00Z" };
const offen = () => new Map([[e.id, { st: "offen" }]]);
const monat = (zusatz, statusMap) => berechneLohnMonat({ einsaetze: [e], sd, konfig: { nurBestaetigt: true }, ist: {}, monat: "2026-11", befund: befundKarte({ ist: {}, zusatz }), statusMap });
const quelle = (pfad) => readFileSync(new URL("../../" + pfad, import.meta.url), "utf8");

afterEach(() => lohnEntscheidSetzen(ABRECHNUNG_GILT_SCHALTER, null));

describe("C1 · décompte du Lohn-Manager sur une Schicht non « bestätigt »", () => {
  it("AN : les 480 min décomptées sont payées (160,00 €)", () => {
    lohnEntscheidSetzen(ABRECHNUNG_GILT_SCHALTER, true);
    const z = befund([ABR]);
    const res = monat(z, statusMapMitAbrechnung(offen(), z));
    expect(res.rows.map((A) => [A.name, A.netMin, A.grund])).toEqual([[NAME, 480, 160]]);
  });
  it("AN : un décompte repris (zurückgenommen) ou une simple remarque ne confirme pas", () => {
    lohnEntscheidSetzen(ABRECHNUNG_GILT_SCHALTER, true);
    const roh = offen();
    expect(statusMapMitAbrechnung(roh, befund([{ id: "n", art: "notiz", text: "erfunden", ts: "2026-11-11T10:00:00Z" }]))).toBe(roh);
    expect(statusMapMitAbrechnung(roh, befund([]))).toBe(roh);
    expect(statusMapMitAbrechnung(roh, { x: { tag: "2026-11-10", person: { name: NAME }, korrekturen: [ABR] } })).toBe(roh);   // sans case du plan
  });
  it("AN : une Schicht déjà bestätigt garde son entrée ; sans « nur bestätigt » (carte null) rien ne change", () => {
    lohnEntscheidSetzen(ABRECHNUNG_GILT_SCHALTER, true);
    const schon = new Map([[e.id, { st: "bestaetigt", wer: "x" }]]);
    expect(statusMapMitAbrechnung(schon, befund([ABR]))).toBe(schon);
    expect(statusMapMitAbrechnung(null, befund([ABR]))).toBe(null);
  });
  it("AN : le contrôle des minutes — un décompte négatif ou non entier ne confirme pas", () => {
    lohnEntscheidSetzen(ABRECHNUNG_GILT_SCHALTER, true);
    const roh = offen();
    for (const minuten of [-30, -1, 12.5, 0.5, null, NaN, undefined, "abc"])
      expect(statusMapMitAbrechnung(roh, befund([{ ...ABR, minuten }])), String(minuten)).toBe(roh);
    expect(statusMapMitAbrechnung(roh, befund([{ ...ABR, minuten: 0 }])).get(e.id)).toMatchObject({ st: "bestaetigt", durchAbrechnung: true });
  });
  it("AN : LE REFUS D'UN HUMAIN GAGNE — « abgelehnt » avec un décompte reste refusé, hors paie, et signalé", () => {
    lohnEntscheidSetzen(ABRECHNUNG_GILT_SCHALTER, true);
    const z = befund([ABR]), refus = new Map([[e.id, { st: "abgelehnt", grund: "erfunden" }]]);
    expect(statusMapMitAbrechnung(refus, z)).toBe(refus);
    const res = monat(z, refus);
    expect(res.rows).toEqual([]);
    expect(res.abgelehntMitIst.map((x) => x.datum)).toEqual(["2026-11-10"]);
    expect(statusMapMitAbrechnung(new Map([[e.id, { st: "geaendert" }]]), z).get(e.id).st).toBe("geaendert");
  });
  it("AUS (défaut) : comme avant — 480 min décomptées, 0 payée ; la carte est rendue telle quelle", () => {
    const z = befund([ABR]), roh = offen();
    expect(statusMapMitAbrechnung(roh, z)).toBe(roh);
    expect(monat(z, roh).rows).toEqual([]);
  });
  it("les cinq portes qui fabriquent la carte sont câblées", () => {
    for (const f of ["modules/lohn/lohnMonatQuelle.js", "modules/lohn/bueroEinsaetze.js", "modules/statistik/lohnPforte.js", "modules/lohn/lnAbgleichVergleich.js", "modules/dokumentation/repository.js"])
      expect(quelle(f), f).toMatch(/statusMapMitAbrechnung\(statusMapMitIst\(statusMapOhneAbwesende\(statusMapAlle\(/);
  });
});
