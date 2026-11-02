import { describe, it, expect } from "vitest";
import {
  datevDatum, datevBetrag, csvFeld, datevLohnCsv, datevBuchungenCsv,
  rechnungenZuBuchungen, kostenZuBuchungen,
} from "../datev.js";

describe("DATEV formats de base", () => {
  it("datevDatum → JJMMAAAA", () => {
    expect(datevDatum("2026-07-19")).toBe("19072026");
    expect(datevDatum(new Date(2026, 0, 3))).toBe("03012026");
    expect(datevDatum("")).toBe("");
    expect(datevDatum("pas une date")).toBe("");
  });
  it("datevBetrag → virgule, 2 décimales", () => {
    expect(datevBetrag(1234.5)).toBe("1234,50");
    expect(datevBetrag(0)).toBe("0,00");
    expect(datevBetrag(-8)).toBe("-8,00");
  });
  it("csvFeld échappe ; \" et retours ligne", () => {
    expect(csvFeld("simple")).toBe("simple");
    expect(csvFeld("a;b")).toBe('"a;b"');
    expect(csvFeld('il dit "oui"')).toBe('"il dit ""oui"""');
  });
});

describe("datevLohnCsv", () => {
  it("en-tête + une ligne par MA", () => {
    const csv = datevLohnCsv([
      { personalnummer: "1001", name: "Ben", stunden: 42.5, brutto: 1800 },
    ], { von: "2026-07-01", bis: "2026-07-31" });
    const lignes = csv.split("\r\n");
    expect(lignes[0]).toContain("Personalnummer");
    expect(lignes[1]).toBe("1001;Ben;01072026;31072026;42,50;1800,00");
  });
});

describe("datevBuchungenCsv (EXTF Buchungsstapel)", () => {
  it("en-tête EXTF + colonnes + écritures", () => {
    const csv = datevBuchungenCsv([
      { betrag: 2856, sollHaben: "S", datum: "2026-07-10", belegfeld1: "26001", buchungstext: "InfraGo" },
    ], { berater: "12345", mandant: "678" });
    const lignes = csv.split("\r\n");
    expect(lignes[0].startsWith('"EXTF";700')).toBe(true);
    expect(lignes[1]).toContain("Umsatz (ohne Soll/Haben-Kz)");
    expect(lignes[2]).toBe('2856,00;"S";"EUR";;;;10072026;"26001";"";"InfraGo"');
  });
});

describe("mapping App → Buchungen", () => {
  it("rechnungenZuBuchungen ignore les lignes à 0 et garde nr/kunde", () => {
    const b = rechnungenZuBuchungen([
      { nr: "26001", netto: 2400, brutto: 2856, datum: "2026-07-10", kunde: "InfraGo", baustelle: "KA Gbf", anr: "A-2270" },
      { nr: "leer", netto: 0, brutto: 0 },
    ]);
    expect(b).toHaveLength(1);
    expect(b[0].belegfeld1).toBe("26001");
    expect(b[0].belegfeld2).toBe("A-2270");
    expect(b[0].betrag).toBe(2856);
  });
  it("kostenZuBuchungen mappe kategorie + baustelle", () => {
    const b = kostenZuBuchungen([
      { id: "k1", kategorie: "verpflegung", bezeichnung: "Essen", betrag: 120, datum: "2026-07-05", baustelle: "KA Gbf" },
      { id: "k0", betrag: 0 },
    ]);
    expect(b).toHaveLength(1);
    expect(b[0].buchungstext).toContain("verpflegung");
    expect(b[0].belegfeld2).toBe("KA Gbf");
  });
});
