// ============================================================
//  Audit 11.11.2026 (mod-lib) — l'import Excel et ses dates.
//   T1  parseZeitraum : « 22.12.-04.01.2026 » rendait von = 22.12.2026,
//       APRÈS sa propre fin.
//   T2  parseZeitraum : « 31.02.2026 » devenait le 3 mars (date fabriquée).
//   T3  parseRegister : une date en TEXTE « 03.04.2026 » était lue 4 mars ;
//       parseWorkbook : un Geburtstag en texte restait « 15.03.1985 ».
//   T4  parseWorkbook : la feuille « 28.12-03.01.27 » sans date en C4
//       partait au 28.12.2027.
//   T5  registerGeld : « 2.974,24 Euro » valait 0.
// ============================================================
import { describe, it, expect } from "vitest";
import * as XLSX from "xlsx";
import { parseZeitraum, parseRegister, parseWorkbook } from "../../lib/excel.js";

const tag = (d) => (d ? [d.getFullYear(), d.getMonth() + 1, d.getDate()] : null);

describe("T1 · une période à cheval sur le Nouvel An commence l'année d'avant", () => {
  it("« 22.12.-04.01.2026 »", () => {
    const z = parseZeitraum("22.12.-04.01.2026");
    expect(tag(z.von)).toEqual([2025, 12, 22]);
    expect(tag(z.bis)).toEqual([2026, 1, 4]);
  });
  it("« 16.12-15.01.26 »", () => {
    const z = parseZeitraum("16.12-15.01.26");
    expect(tag(z.von)).toEqual([2025, 12, 16]);
    expect(tag(z.bis)).toEqual([2026, 1, 15]);
  });
  it("une année de début écrite gagne ; une période ordinaire ne bouge pas", () => {
    expect(tag(parseZeitraum("22.12.2025-04.01.2026").von)).toEqual([2025, 12, 22]);
    expect(tag(parseZeitraum("04.-17.05.2026").von)).toEqual([2026, 5, 4]);
    expect(tag(parseZeitraum("28.04.-03.05.2026").von)).toEqual([2026, 4, 28]);
    expect(tag(parseZeitraum("04 - 17 .05.2026").bis)).toEqual([2026, 5, 17]);
  });
});

describe("T2 · une date impossible n'est pas lue", () => {
  for (const s of ["31.02.2026", "45.13.2026", "00.00.2026", "30.02.-05.03.2026", "01.03.-31.04.2026"])
    it(`« ${s} » → rien`, () => { expect(parseZeitraum(s)).toEqual({ von: null, bis: null }); });
  it("une date réelle reste lue (29.02.2028, 31.12.2026)", () => {
    expect(tag(parseZeitraum("29.02.2028").von)).toEqual([2028, 2, 29]);
    expect(tag(parseZeitraum("31.12.2026").bis)).toEqual([2026, 12, 31]);
  });
});

describe("T3/T5 · le registre lit une date et un montant en TEXTE allemand", () => {
  const KPI = [["Rechnungsausgang 2026"], ["Offen (Netto)", 1], ["Bezahlt (Netto)", 1], ["Überfällig", 0], ["Stand", "22.10.2026"], []];
  const KOPF = ["Nummer", "Objekt", "Baustelle", "Kunde", "Netto", "Brutto", "Eingegangenes Brutto", "Offen", "Status", "Datum", "Leistungszeitraum", "Jahr"];
  const mappe = (zeile) => { const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([...KPI, KOPF, zeile]), "April 2026"); return wb; };
  it("Datum « 03.04.2026 » est le 3 avril", () => {
    const [r] = parseRegister(mappe(["RE-1001", "Obj", "Köln Süd", "DB Netz", 1000, 1190, 0, 1190, "offen", "03.04.2026", "01.-03.04.2026", 2026]));
    expect(r, "la facture est lue").toBeTruthy();
    expect(tag(new Date(r.datum))).toEqual([2026, 4, 3]);
  });
  it("Datum « 15.04.2026 » (que new Date refuse) est le 15 avril", () => {
    const [r] = parseRegister(mappe(["RE-1002", "Obj", "Köln Süd", "DB Netz", 1000, 1190, 0, 1190, "offen", "15.04.2026", "13.-15.04.2026", 2026]));
    expect(tag(new Date(r.datum))).toEqual([2026, 4, 15]);
  });
  it("Netto « 2.974,24 Euro » vaut 2 974,24", () => {
    const [r] = parseRegister(mappe(["RE-1003", "Obj", "Köln Süd", "DB Netz", "2.974,24 Euro", "3.539,35 EUR", 0, 0, "offen", "15.04.2026", "13.-15.04.2026", 2026]));
    expect(r.netto).toBe(2974.24);
    expect(r.brutto).toBe(3539.35);
  });
});

describe("T3/T4 · le classeur du plan", () => {
  const wb = () => { const b = XLSX.utils.book_new();
    const sd = XLSX.utils.aoa_to_sheet([[]]);
    sd.H4 = { t: "s", v: "Max Muster" }; sd.T4 = { t: "s", v: "15.03.1985" };
    sd.H5 = { t: "s", v: "Eva Beispiel" }; sd.T5 = { t: "s", v: "3.4.1990" };
    sd["!ref"] = "A1:W10";
    XLSX.utils.book_append_sheet(b, sd, "Stammdaten");
    XLSX.utils.book_append_sheet(b, XLSX.utils.aoa_to_sheet([["Plan"]]), "28.12-03.01.27");
    XLSX.utils.book_append_sheet(b, XLSX.utils.aoa_to_sheet([["Plan"]]), "09.11-15.11.26");
    return b; };
  it("un Geburtstag en texte allemand se range en ISO", () => {
    const r = parseWorkbook(wb());
    const ma = (r.stammdaten || r.sd).mitarbeiter;
    expect(ma.find((m) => m.name === "Max Muster").geburtstag).toBe("1985-03-15");
    expect(ma.find((m) => m.name === "Eva Beispiel").geburtstag).toBe("1990-04-03");
  });
  it("« 28.12-03.01.27 » sans C4 : le lundi est le 28.12.2026", () => {
    const r = parseWorkbook(wb());
    const w = r.weeks.find((x) => x.tag === "28.12-03.01.27");
    expect(tag(new Date(w.monday))).toEqual([2026, 12, 28]);
    expect(tag(new Date(r.weeks.find((x) => x.tag === "09.11-15.11.26").monday))).toEqual([2026, 11, 9]);
  });
});
