// D5, réserve M5 (17.11.2026) · le PDF / l'Excel du Lohn-Monat avec PLUSIEURS lignes : chaque personne reçoit SES
// montants (jamais ceux du voisin), une personne sans AZK-Geld ni VMA porte 0, la somme est celle des lignes montrées,
// et chaque ligne se recalcule. Clé lohn:monat_export_geldspalten_1117. MONDE INVENTÉ.
import { describe, it, expect, afterEach } from "vitest";
import { MONAT_EXPORT_GELDSPALTEN_SCHALTER, tabelleMitGeldSpalten, geldSpalten } from "../../modules/lohn/monatExportSpalten.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";

const ROWS = [
  { name: "Bank Anna", count: 3, grund: 480, zuschlagSum: 20, katBetrag: 0, azkAuszahlung: 40, ausgleich: 0, vma: 24, brutto: 540, abzuege: 50, auszahlung: 514 },
  { name: "Bank Bert", count: 2, grund: 320, zuschlagSum: 0, katBetrag: 160, azkAuszahlung: 0, ausgleich: -12.5, vma: 0, brutto: 467.5, abzuege: 0, auszahlung: 467.5 },
  { name: "Bank Cleo", count: 1, grund: 160, zuschlagSum: 0, katBetrag: 0, azkAuszahlung: 0, ausgleich: 0, vma: 0, brutto: 160, abzuege: 0, auszahlung: 160 },
  { name: "Bank Dora", count: 4, grund: 640, zuschlagSum: 35.5, katBetrag: 0, azkAuszahlung: -30, ausgleich: 7.25, vma: 8, brutto: 652.75, abzuege: 100, auszahlung: 560.75 },
];
const KOPF = ["Mitarbeiter", "Einsätze", "Netto-Std", "Grundlohn", "Zuschläge", "Abw. bez.", "Brutto", "Abzüge", "Auszahlung €"];
const zeile = (x) => [x.name, x.count, 8 * x.count, x.grund, x.zuschlagSum, x.katBetrag, x.brutto, -x.abzuege, x.auszahlung];
const S = (f) => ROWS.reduce((s, x) => s + x[f], 0);
const tab = (rows) => ({ titel: "Lohn-Monat", kopf: KOPF, format: Array(9).fill("euro"), breiten: Array(9).fill(14), zeilen: rows.map(zeile),
  summe: ["Summe", S("count"), 8 * S("count"), S("grund"), S("zuschlagSum"), S("katBetrag"), S("brutto"), -S("abzuege"), S("auszahlung")] });
const OPT = { kopf: ["AZK-Geld", "Ausgleich", "VMA"], meta: { format: "euro", breiten: 14 } };

afterEach(() => lohnEntscheidSetzen(MONAT_EXPORT_GELDSPALTEN_SCHALTER, null));

describe("D5 · plusieurs lignes dans le document du Lohn-Monat", () => {
  it("témoin : les quatre lignes inventées se recalculent (Brutto et Auszahlung)", () => {
    for (const x of ROWS) {
      expect(x.grund + x.zuschlagSum + x.katBetrag + x.azkAuszahlung + x.ausgleich, x.name).toBe(x.brutto);
      expect(x.brutto + x.vma - x.abzuege, x.name).toBe(x.auszahlung);
    }
  });
  it("AN : chaque ligne porte SES trois montants à sa place ; une personne sans rien porte trois zéros", () => {
    lohnEntscheidSetzen(MONAT_EXPORT_GELDSPALTEN_SCHALTER, true);
    const t = tabelleMitGeldSpalten(tab(ROWS), ROWS, OPT);
    expect(t.kopf).toEqual(["Mitarbeiter", "Einsätze", "Netto-Std", "Grundlohn", "Zuschläge", "Abw. bez.", "AZK-Geld", "Ausgleich", "Brutto", "VMA", "Abzüge", "Auszahlung €"]);
    const von = (z, name) => z[t.kopf.indexOf(name)];
    expect(t.zeilen.map((z) => [z[0], von(z, "AZK-Geld"), von(z, "Ausgleich"), von(z, "VMA")])).toEqual([
      ["Bank Anna", 40, 0, 24], ["Bank Bert", 0, -12.5, 0], ["Bank Cleo", 0, 0, 0], ["Bank Dora", -30, 7.25, 8]]);
    for (const z of t.zeilen) {
      expect(von(z, "Grundlohn") + von(z, "Zuschläge") + von(z, "Abw. bez.") + von(z, "AZK-Geld") + von(z, "Ausgleich"), z[0]).toBe(von(z, "Brutto"));
      expect(von(z, "Brutto") + von(z, "VMA") + von(z, "Abzüge"), z[0]).toBe(von(z, "Auszahlung €"));
      expect(z).toHaveLength(12);
    }
  });
  it("AN : la ligne Summe porte la somme des lignes MONTRÉES et se recalcule elle aussi ; en-tête, format et largeurs suivent", () => {
    lohnEntscheidSetzen(MONAT_EXPORT_GELDSPALTEN_SCHALTER, true);
    const t = tabelleMitGeldSpalten(tab(ROWS), ROWS, OPT), von = (name) => t.summe[t.kopf.indexOf(name)];
    expect([von("AZK-Geld"), von("Ausgleich"), von("VMA")]).toEqual([10, -5.25, 32]);
    expect(von("Grundlohn") + von("Zuschläge") + von("Abw. bez.") + von("AZK-Geld") + von("Ausgleich")).toBe(von("Brutto"));
    expect(von("Brutto") + von("VMA") + von("Abzüge")).toBe(von("Auszahlung €"));
    expect([t.kopf.length, t.format.length, t.breiten.length, t.summe.length]).toEqual([12, 12, 12, 12]);
  });
  it("AN : un filtre qui ne montre que des lignes sans Ausgleich retire cette colonne, et la somme ne compte que ce qui est montré", () => {
    lohnEntscheidSetzen(MONAT_EXPORT_GELDSPALTEN_SCHALTER, true);
    const gezeigt = [ROWS[0], ROWS[2]];
    expect(geldSpalten(gezeigt)).toEqual({ azk: true, ausgleich: false, vma: true });
    const t = tabelleMitGeldSpalten(tab(gezeigt), gezeigt, OPT);
    expect(t.kopf).toEqual(["Mitarbeiter", "Einsätze", "Netto-Std", "Grundlohn", "Zuschläge", "Abw. bez.", "AZK-Geld", "Brutto", "VMA", "Abzüge", "Auszahlung €"]);
    expect([t.summe[6], t.summe[8]]).toEqual([40, 24]);
    expect(t.zeilen.map((z) => [z[6], z[8]])).toEqual([[40, 24], [0, 0]]);
  });
  it("AN : des lignes sans aucun des trois montants → le MÊME objet qu'avant ; AUS : le même objet, quelles que soient les lignes", () => {
    const t0 = tab(ROWS);
    expect(tabelleMitGeldSpalten(t0, ROWS, OPT)).toBe(t0);
    lohnEntscheidSetzen(MONAT_EXPORT_GELDSPALTEN_SCHALTER, true);
    const nur = [ROWS[2]], t1 = tab(nur);
    expect(tabelleMitGeldSpalten(t1, nur, OPT)).toBe(t1);
  });
});
