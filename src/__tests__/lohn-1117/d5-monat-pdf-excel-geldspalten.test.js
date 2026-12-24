// D5 (17.11.2026) · PDF et Excel du Lohn-Monat : les colonnes AZK-Geld, Ausgleich et VMA, pour que la ligne se recalcule
// (Grundlohn + Zuschläge + Abw. + AZK-Geld + Ausgleich = Brutto ; Brutto + VMA − Abzüge = Auszahlung).
// Clé lohn:monat_export_geldspalten_1117 — AUS = les neuf colonnes d'avant. MONDE INVENTÉ.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { berechneLohnMonat, mitAbzuegen } from "../../modules/lohn/logic.js";
import { MONAT_EXPORT_GELDSPALTEN_SCHALTER, geldSpalten, geldSpalteSumme, mitGeldSpalten, tabelleMitGeldSpalten } from "../../modules/lohn/monatExportSpalten.js";
import { mitAufstockung } from "../../modules/lohn/aufstockungSpalte.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";
import { sdMit, schicht, NAME } from "../../modules/lohn/__tests__/audit/_audit-welt.js";

const res = mitAbzuegen(berechneLohnMonat({ einsaetze: [schicht(new Date(2026, 9, 6), "07:00", "15:30")], sd: sdMit(), konfig: { nurBestaetigt: false }, monat: "2026-10",
  azkAuszahlungJeMa: new Map([[NAME, { betrag: 40, abbauStunden: 2, abbauEuro: 40 }]]) }), new Map());
const A = res.rows[0];
const KOPF = ["Mitarbeiter", "Einsätze", "Netto-Std", "Grundlohn", "Zuschläge", "Abw. bez.", "Brutto", "Abzüge", "Auszahlung €"];
const zeile = (x) => [x.name, x.count, 8, x.grund, x.zuschlagSum, x.katBetrag || 0, x.brutto, -x.abzuege, x.auszahlung];
const werte = (x) => [x.azkAuszahlung || 0, x.ausgleich || 0, x.vma || 0];

afterEach(() => lohnEntscheidSetzen(MONAT_EXPORT_GELDSPALTEN_SCHALTER, null));

describe("D5 · colonnes d'argent du PDF / de l'Excel du Lohn-Monat", () => {
  it("témoin : la ligne porte 40 € d'AZK-Geld et 8 € de VMA que les neuf colonnes ne montrent pas", () => {
    expect([A.grund, A.zuschlagSum, A.azkAuszahlung, A.brutto, A.vma, A.abzuege, A.auszahlung]).toEqual([160, 0, 40, 200, 8, 0, 208]);
  });
  it("AUS (défaut) : aucune colonne, la ligne est le même tableau qu'avant", () => {
    const sp = geldSpalten(res.rows), z = zeile(A);
    expect(sp).toEqual({ azk: false, ausgleich: false, vma: false });
    expect(mitGeldSpalten(z, sp, werte(A))).toBe(z);
    expect(mitGeldSpalten(KOPF, sp, ["AZK-Geld", "Ausgleich", "VMA"])).toBe(KOPF);
  });
  it("AN : AZK-Geld avant Brutto, VMA après ; pas de colonne Ausgleich quand aucune ligne n'en porte ; la ligne se recalcule", () => {
    lohnEntscheidSetzen(MONAT_EXPORT_GELDSPALTEN_SCHALTER, true);
    const sp = geldSpalten(res.rows);
    expect(sp).toEqual({ azk: true, ausgleich: false, vma: true });
    const kopf = mitGeldSpalten(KOPF, sp, ["AZK-Geld", "Ausgleich", "VMA"]), z = mitGeldSpalten(zeile(A), sp, werte(A));
    expect(kopf).toEqual(["Mitarbeiter", "Einsätze", "Netto-Std", "Grundlohn", "Zuschläge", "Abw. bez.", "AZK-Geld", "Brutto", "VMA", "Abzüge", "Auszahlung €"]);
    const von = (name) => z[kopf.indexOf(name)];
    expect(von("Grundlohn") + von("Zuschläge") + von("Abw. bez.") + von("AZK-Geld")).toBe(von("Brutto"));
    expect(von("Brutto") + von("VMA") + von("Abzüge")).toBe(von("Auszahlung €"));
    expect([geldSpalteSumme(res.rows, "azkAuszahlung"), geldSpalteSumme(res.rows, "vma")]).toEqual([40, 8]);
  });
  it("AN : avec la colonne « Aufstockung 8 h » et un Ausgleich, l'ordre tient ; un AZK-Geld négatif ouvre aussi la colonne", () => {
    lohnEntscheidSetzen(MONAT_EXPORT_GELDSPALTEN_SCHALTER, true);
    const rows = [{ azkAuszahlung: -12.5, ausgleich: 3, vma: 0 }];
    const sp = geldSpalten(rows);
    expect(sp).toEqual({ azk: true, ausgleich: true, vma: false });
    expect(mitGeldSpalten(mitAufstockung(KOPF, true, "Aufstockung 8 h"), sp, ["AZK-Geld", "Ausgleich", "VMA"]))
      .toEqual(["Mitarbeiter", "Einsätze", "Netto-Std", "Grundlohn", "Zuschläge", "Abw. bez.", "Aufstockung 8 h", "AZK-Geld", "Ausgleich", "Brutto", "Abzüge", "Auszahlung €"]);
    expect(geldSpalten([{ grund: 5 }])).toEqual({ azk: false, ausgleich: false, vma: false });
  });
  it("la table entière : en-tête, alignement/format/largeurs, lignes et somme reçoivent les mêmes colonnes ; AUS = le même objet", () => {
    const tab = { titel: "T", kopf: KOPF, format: Array(9).fill("euro"), breiten: Array(9).fill(14), zeilen: [zeile(A)], summe: zeile(A) };
    expect(tabelleMitGeldSpalten(tab, res.rows, { kopf: ["AZK-Geld", "Ausgleich", "VMA"], meta: { format: "euro", breiten: 14 } })).toBe(tab);
    lohnEntscheidSetzen(MONAT_EXPORT_GELDSPALTEN_SCHALTER, true);
    const t = tabelleMitGeldSpalten(tab, res.rows, { kopf: ["AZK-Geld", "Ausgleich", "VMA"], fmt: (x) => x + " €", meta: { format: "euro", breiten: 14 } });
    expect([t.kopf.length, t.format.length, t.breiten.length, t.zeilen[0].length, t.summe.length]).toEqual([11, 11, 11, 11, 11]);
    expect([t.zeilen[0][6], t.zeilen[0][8], t.summe[6], t.summe[8], t.titel]).toEqual(["40 €", "8 €", "40 €", "8 €", "T"]);
  });
  it("l'écran : PDF et Excel du Lohn-Monat passent leur table par tabelleMitGeldSpalten, sur les lignes MONTRÉES", () => {
    const src = readFileSync(new URL("../../modules/lohn/components/LohnBereich.jsx", import.meta.url), "utf8");
    const von = src.indexOf("const lohnKopf = ["), block = src.slice(von, src.indexOf("return (", von));
    expect(block).toContain("tabelleBlock(tabelleMitMotiven(tabelleMitGeldSpalten({");
    expect(block).toContain("blaetter: [tabelleMitMotiven(tabelleMitGeldSpalten({");
    expect(block).toContain('}, A0.rows, { kopf: geldKopf, fmt: exEuro, meta: { ausrichtung: "r" } }), A0.rows,');
    expect(block).toContain('}, A0.rows, { kopf: geldKopf, meta: { format: "euro", breiten: 14 } }), A0.rows,');
    expect(block).toContain('geldKopf = [tt("AZK-Geld"), tt("Ausgleich"), tt("VMA")]');
  });
});
