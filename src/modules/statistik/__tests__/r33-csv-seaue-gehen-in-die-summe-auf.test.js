// R3.3 Statistik — Der CSV-Export der Rentabilität schrieb die Summe des
// Bildschirms (Kosten INKLUSIVE der Beträge „ohne Baustelle“: Gemeinkosten,
// Mindestlohn-Aufstockung …), aber nicht die Zeilen dieser Beträge. Wer die
// Kosten-Spalte im Tabellenprogramm addierte, kam nicht auf die Summe.
//
// Rechenbeispiel: Baustelle A Erlös 1.000 €, Lohn 400 €, Kosten 400 €.
//   Gemeinkosten (ohne Baustelle) 50 €, Mindestlohn-Aufstockung 30 €.
//   Summe am Schirm: Lohn 430 €, Kosten 480 €, Gewinn 520 €.
//   CSV vorher: Zeilen ergeben Kosten 400 € ≠ Summe 480 €.
//   CSV jetzt: je Topf eine Zeile — 400 + 50 + 30 = 480 €; Lohn 400 + 30 = 430 €.
import { describe, it, expect } from "vitest";
import { rentabilitaetJeBaustelle, rentabilitaetCsv } from "../logic.js";
import { mitFirmenKosten } from "../firmenkosten.js";

const zahl = (s) => (s === "" ? 0 : +String(s).replace(/"/g, "").replace(",", "."));

describe("R3.3 Statistik — CSV: die Töpfe ohne Baustelle stehen als Zeilen", () => {
  it("die Kosten- und Lohn-Spalte summieren sich zur Summe-Zeile", () => {
    const basis = rentabilitaetJeBaustelle({
      einsaetze: [{ id: "e1", date: new Date("2026-10-05T08:00:00"), baustelle: "A", wirk: { zaehlt: true }, wi: "w", tag: "2026-10-05" }],
      lohnBy: { e1: 400 }, erloes: { e1: 1000 }, periode: "monat", ankerIso: new Date("2026-10-15T12:00:00"),
    });
    const res = mitFirmenKosten(basis, { gemeinkosten: 50, mindest: 30 });
    expect(res.summe.kosten).toBe(480);
    expect(res.summe.lohn).toBe(430);
    const zeilen = rentabilitaetCsv(res).replace(/^\uFEFF/, "").trim().split("\r\n").map((z) => z.split(";"));
    const kopf = zeilen[0];
    const iK = kopf.indexOf("Kosten"), iL = kopf.indexOf("Lohn"), iG = kopf.indexOf("Gewinn mit Plan");
    const summe = zeilen.find((z) => z[0] === "Summe");
    const daten = zeilen.slice(1).filter((z) => z[0] !== "Summe");
    const sum = (i) => Math.round(daten.reduce((s, z) => s + zahl(z[i]), 0) * 100) / 100;
    expect(sum(iK)).toBe(zahl(summe[iK]));
    expect(sum(iL)).toBe(zahl(summe[iL]));
    expect(sum(iG)).toBe(zahl(summe[iG]));
    expect(daten.length).toBe(3);
  });
});
