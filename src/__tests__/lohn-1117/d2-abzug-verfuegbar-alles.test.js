// D2 (17.11.2026) · le « verfügbar » d'une retenue soustrait TOUT ce que la paie retient déjà : aussi la retenue Fuhrpark
// confirmée, et le Kraftstoff que la paie rattache par maId. Clé lohn:abzug_verfuegbar_alles_1117 — AUS = le calcul d'avant.
// MONDE INVENTÉ.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { abzuegeJeMitarbeiter, mitAbzuegen } from "../../modules/lohn/logic.js";
import { abzugVerfuegbar, ABZUG_VERFUEGBAR_ALLES_SCHALTER } from "../../modules/lohn/abzugVerfuegbar.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";

const NAME = "P-BANK-ABZUG", ID = "ma-b1", MONAT = "2026-10";
const res = { monat: MONAT, rundung: "none", rows: [{ name: NAME, maId: ID, count: 5, netMin: 2400, grund: 500, zuschlagSum: 0, brutto: 500, bruttoGerundet: 500, zuschlaege: {}, rows: [] },
  { name: "P-BANK-ANDERE", maId: "ma-b2", count: 5, netMin: 2400, grund: 500, zuschlagSum: 0, brutto: 500, bruttoGerundet: 500, zuschlaege: {}, rows: [] }], summe: { brutto: 1000, mitarbeiter: 2 } };
const paie = (q) => mitAbzuegen(res, abzuegeJeMitarbeiter({ monat: MONAT, ...q })).rows.find((r) => r.name === NAME);
const frei = (q, name = NAME) => abzugVerfuegbar({ name, monat: MONAT, zeilen: res.rows, vorschuesse: [], kraftstoff: [], ...q });
const FUHRPARK = [{ id: "f1", status: "bestaetigt", maId: ID, maName: NAME, betrag: 400, monat: MONAT, grund: "Bußgeld" }];
const KRAFT_OHNE_NAME = [{ id: "k1", status: "bestaetigt", maId: ID, maName: "", betrag: 150, monat: MONAT }];

afterEach(() => lohnEntscheidSetzen(ABZUG_VERFUEGBAR_ALLES_SCHALTER, null));

describe("D2 · abzugVerfuegbar = Brutto − ce que la paie retient déjà", () => {
  it("AN : retenue Fuhrpark confirmée de 400 € → disponible 100 € (= Brutto − ce que la paie retient)", () => {
    lohnEntscheidSetzen(ABZUG_VERFUEGBAR_ALLES_SCHALTER, true);
    expect(frei({ fuhrpark: FUHRPARK })).toBe(500 - paie({ fuhrpark: FUHRPARK }).abzuege);
    expect(frei({ fuhrpark: FUHRPARK })).toBe(100);
  });
  it("AN : Kraftstoff confirmé sans nom, rattaché par maId → disponible 350 €", () => {
    lohnEntscheidSetzen(ABZUG_VERFUEGBAR_ALLES_SCHALTER, true);
    expect(frei({ kraftstoff: KRAFT_OHNE_NAME })).toBe(500 - paie({ kraftstoff: KRAFT_OHNE_NAME }).abzuege);
    expect(frei({ kraftstoff: KRAFT_OHNE_NAME })).toBe(350);
  });
  it("AN : un Vorschuss de 300 € coupé au disponible ne rend plus l'Auszahlung négative", () => {
    lohnEntscheidSetzen(ABZUG_VERFUEGBAR_ALLES_SCHALTER, true);
    const coupe = Math.min(300, frei({ fuhrpark: FUHRPARK }));
    const antraege = [{ typ: "vorschuss", name: NAME, mitarbeiterId: ID, betrag: 300, abzuege: [{ monat: MONAT, betrag: coupe }] }];
    expect(paie({ fuhrpark: FUHRPARK, antraege }).auszahlung).toBeGreaterThanOrEqual(0);
  });
  it("AN : la retenue d'un autre homme, d'un autre mois, ou non confirmée ne compte pas", () => {
    lohnEntscheidSetzen(ABZUG_VERFUEGBAR_ALLES_SCHALTER, true);
    expect(frei({ fuhrpark: FUHRPARK }, "P-BANK-ANDERE")).toBe(500);
    expect(frei({ fuhrpark: [{ ...FUHRPARK[0], monat: "2026-11" }] })).toBe(500);
    expect(frei({ fuhrpark: [{ ...FUHRPARK[0], status: "offen" }] })).toBe(500);
  });
  it("AN : une ligne de paie SANS maId ne ramasse pas les retenues sans maId d'un autre (vide ≠ vide)", () => {
    lohnEntscheidSetzen(ABZUG_VERFUEGBAR_ALLES_SCHALTER, true);
    const ohneId = [{ ...res.rows[0], maId: "" }, { ...res.rows[0], name: "P-BANK-NULL", maId: null }];
    const fremd = [{ id: "f9", status: "bestaetigt", maId: "", maName: "P-BANK-FREMD", betrag: 400, monat: MONAT }, { id: "f10", status: "bestaetigt", maName: "P-BANK-FREMD", betrag: 50, monat: MONAT }];
    const kraftFremd = [{ id: "k9", status: "bestaetigt", maId: null, maName: "", betrag: 150, monat: MONAT }];
    expect(abzugVerfuegbar({ name: NAME, monat: MONAT, zeilen: ohneId, vorschuesse: [], kraftstoff: kraftFremd, fuhrpark: fremd })).toBe(500);
    expect(abzugVerfuegbar({ name: "P-BANK-NULL", monat: MONAT, zeilen: ohneId, vorschuesse: [], kraftstoff: kraftFremd, fuhrpark: fremd })).toBe(500);
    // et par le nom, la même ligne sans maId reste trouvée
    expect(abzugVerfuegbar({ name: NAME, monat: MONAT, zeilen: ohneId, vorschuesse: [], kraftstoff: [], fuhrpark: [{ ...fremd[0], maName: NAME }] })).toBe(100);
  });
  it("AUS (défaut) : comme avant — le Fuhrpark et le Kraftstoff sans nom ne sont pas soustraits (500 €)", () => {
    expect(frei({ fuhrpark: FUHRPARK })).toBe(500);
    expect(frei({ kraftstoff: KRAFT_OHNE_NAME })).toBe(500);
    expect(frei({ kraftstoff: [{ ...KRAFT_OHNE_NAME[0], maName: NAME }] })).toBe(350);
  });
  it("l'écran Lohnabzüge passe les retenues Fuhrpark confirmées", () => {
    const src = readFileSync(new URL("../../modules/lohn/components/LohnabzuegeTab.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/kraftstoff: az\.liste \|\| \[\], fuhrpark: fpAbzQ\.data \|\| \[\], pfaendungen: pfQ\.data \|\| null \}\)/);
    expect(src).toMatch(/fuhrparkAbzugRepository\.bestaetigte\(\), enabled: abzugAllesAn\(\)/);
  });
});
