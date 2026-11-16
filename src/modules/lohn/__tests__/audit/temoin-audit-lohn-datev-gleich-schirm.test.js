// TÉMOIN (vert attendu) — audit export-cloture-retenues : pour le même MA et
// le même mois, la somme des Lohnarten BRUTTO du DATEV (hors 2000/2001
// retenues/arrondi, hors 1005 VMA steuerfrei) = Brutto de l'écran Lohn-Monat ;
// numéros fixes 1000 / 1002 / 1003 / 8100 ; Lohnart 2000 négative ; CSV
// décimale virgule, CRLF, séparateur « ; », PNR = datevPersonalnr seul.
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung } from "../../../../lib/lohn.js";
import { berechneLohnMonat, datevZeilen, csvDatev, mitAbzuegen, abzuegeJeMitarbeiter } from "../../logic.js";

const NAME = "P-AUDIT-DATEV";
const SD = normSd({ mitarbeiter: [{ id: "d1", name: NAME, vertrag: "vollzeit_168", datevPersonalnr: "123" }],
  loehne: { d1: { std: 16 } } });
const d = new Date(2026, 8, 8);
const E = [{ id: "n1", name: NAME, date: d, monday: d, tag: 0, funktion: "100 SI", von: "20:00", bis: "04:00", net: 450,
  uhrzeit: "20:00-04:00", baustelle: "B-D", status: "", wirk: statusWirkung("") }];
const KATS = new Map([[NAME, [{ kuerzel: "Krank", stunden: 8, datum: "2026-09-10" }, { kuerzel: "Urlaub", stunden: 8, datum: "2026-09-11" }]]]);

describe("TÉMOIN · DATEV = écran", () => {
  const res0 = berechneLohnMonat({ einsaetze: E, sd: SD, konfig: { nurBestaetigt: false }, monat: "2026-09", kategorienJeMa: KATS });
  const res = mitAbzuegen(res0, abzuegeJeMitarbeiter({ monat: "2026-09",
    kraftstoff: [{ status: "bestaetigt", monat: "2026-09", maName: NAME, maId: "d1", betrag: 25 }] }));
  const A = res.rows[0];
  const z = datevZeilen(res, SD);
  it("somme brute des Lohnarten = Brutto", () => {
    const brut = z.filter((x) => ![2000, 2001, 1005].includes(x.lohnart)).reduce((s, x) => Math.round((s + x.betrag) * 100) / 100, 0);
    expect(brut).toBe(A.brutto);
    expect(z.map((x) => x.lohnart)).toEqual(expect.arrayContaining([1000, 1002, 1003, 2000]));
    expect(z.find((x) => x.lohnart === 2000).betrag).toBe(-25);
    expect(z.every((x) => x.personalnr === "123")).toBe(true);
  });
  it("format CSV", () => {
    const csv = csvDatev(res, SD, null);
    expect(csv.includes("\r\n")).toBe(true);
    expect(/;-25,00;/.test(csv)).toBe(true);
  });
});
