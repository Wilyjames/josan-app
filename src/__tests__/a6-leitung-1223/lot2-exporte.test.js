// A6-LEITUNG · 23.12.2026 · Los 2 : was der Export schreibt, stimmt und lässt sich lesen. Erfundene Zahlen.
import { describe, it, expect } from "vitest";
import { prozent } from "../../lib/format.js";
import { winAnsiText } from "../../lib/export/winansi.js";
import { sucheAlles } from "../../lib/globalSuche.js";
import { rentabilitaetCsv, seauExportZeilen, sonstigeMitSeauen } from "../../modules/statistik/logic.js";

const summe = { erloes: 100, lohn: 60, kraftstoff: 5, material: 2, unterkunft: 1.04, sonstige: 3, pauschalUmlage: 1.58, kosten: 83.58, gewinn: 16.42, marge: 16.42,
  seaue: [{ art: "mindest", betrag: 10 }, { art: "gemeinkosten", betrag: 10.96 }] };
const zahl = (s) => Number(String(s).replace(",", "."));

describe("Rentabilität : die Spalten ergeben die Kosten", () => {
  it("Gemeinkosten stehen in « Sonstige », Lohn-Töpfe in « Lohn »", () => {
    const [mindest, gemein] = seauExportZeilen({ summe });
    expect([mindest.lohn, mindest.sonstige]).toEqual([10, 0]);
    expect([gemein.lohn, gemein.sonstige]).toEqual([0, 10.96]);
    expect(sonstigeMitSeauen(summe)).toBe(13.96);
    expect(sonstigeMitSeauen({ sonstige: 3 })).toBe(3);
    expect(sonstigeMitSeauen(null)).toBe(0);
  });
  it("CSV : in jeder Zeile Lohn + Kraftstoff + Material + Unterkunft + Sonstige + Umlage = Kosten", () => {
    const zeilen = rentabilitaetCsv({ zeilen: [], summe }).replace(/^\uFEFF/, "").trim().split("\r\n").slice(1).map((z) => z.split(";"));
    expect(zeilen).toHaveLength(3);
    for (const z of zeilen) expect(z.slice(3, 9).reduce((s, x) => s + zahl(x), 0), z[0]).toBeCloseTo(zahl(z[9]), 2);
  });
});
describe("Zeichen und Zahlen", () => {
  it("PDF : ein Pfeil vor dem Betrag wird kein Fragezeichen", () => {
    expect(winAnsiText("▼ -16.895,08 €")).toBe("-16.895,08 €");
    expect(winAnsiText("▲ 5,00 €")).toBe("5,00 €");
  });
  it("Prozent mit Tausenderpunkt, kleine Werte wie bisher", () => {
    expect(prozent(-1689508)).toBe("< -999 %"); expect(prozent(-999)).toBe("-999 %"); expect(prozent(1689508)).toBe("1.689.508 %");   // 23.12. : unter -999 % sagt die Marge nichts mehr, der Betrag steht daneben
    expect(prozent(1234.56)).toBe("1.234,6 %");
    expect(prozent(1000)).toBe("1.000 %");
    expect(prozent(-770.83)).toBe("-770,8 %");
    expect(prozent(4.28)).toBe("4,3 %");
  });
});

describe("Suche : die Baustelle vor denen, die dort wohnen", () => {
  const leute = Array.from({ length: 60 }, (_, i) => ({ id: "m" + i, name: "Person " + i, start: `Weg ${i}, Musterstadt` }));
  const quellen = { sd: { mitarbeiter: [...leute, { id: "x", name: "Mia Musterstadt" }] }, allow: ["stamm", "plan", "bestaetigungen"],
    weeks: [{ tag: "21.12-27.12.26", blocks: [{ titles: ["Musterstadt Gbf"], addr: "", days: [] }] }] };
  it("Name, dann Baustelle, dann Adresse ; die Kappung bei 50 verschluckt die Baustelle nicht", () => {
    const r = sucheAlles("Musterstadt", quellen);
    expect(r).toHaveLength(50);
    expect(r.slice(0, 2).map((x) => x.titel)).toEqual(["Mia Musterstadt", "Musterstadt Gbf"]);
    expect(r[2].sub).toContain("wohnt dort oder startet dort");
  });
  it("ohne Recht auf Stammdaten bleibt die Adresse ungesucht", () => {
    expect(sucheAlles("Musterstadt", { ...quellen, allow: ["plan"], maPrivatNurStamm: true }).map((x) => x.titel)).toEqual(["Mia Musterstadt", "Musterstadt Gbf"]);
  });
});
