// R3.3 Statistik (Runde 2) — Rentabilität für Profile OHNE Lohnsätze
// (Statistiker, QM): die Zeilen werden in `rentabilitaetJeBaustelle` mit Lohn 0
// sortiert; danach setzt `mitLohnkosten` den Lohn aus dem abgelegten Aggregat
// ein — Gewinn und Marge ändern sich, die Reihenfolge blieb die alte.
// „Gewinn (Defizit zuerst)“ zeigte so das größte Defizit NICHT zuerst.
//
// Rechenbeispiel: A Erlös 1.000 €, B Erlös 500 €, beide ohne Lohn gerechnet.
//   Vorläufige Reihenfolge (Gewinn aufsteigend): B (500), A (1.000).
//   Aggregat: A Lohn 2.000 € → A Gewinn −1.000 €; B Lohn 0 → 500 €.
//   Soll: A (−1.000) vor B (500). Vorher: B vor A.
import { describe, it, expect } from "vitest";
import { rentabilitaetJeBaustelle } from "../logic.js";
import { mitLohnkosten } from "../lohnkosten.js";

const e = (id, b) => ({ id, date: new Date("2026-10-05T08:00:00"), baustelle: b, wirk: { zaehlt: true }, wi: "w", tag: "2026-10-05" });
const rechne = (sortBy) => rentabilitaetJeBaustelle({ einsaetze: [e("a", "A"), e("b", "B")],
  erloes: { a: 1000, b: 500 }, periode: "monat", ankerIso: new Date("2026-10-15T12:00:00"), sortBy });

describe("R3.3 Statistik — die Sortierung gilt nach dem Lohn-Aggregat", () => {
  it("Gewinn: das Defizit steht zuerst", () => {
    const roh = rechne("gewinn");
    expect(roh.zeilen.map((z) => z.baustelle)).toEqual(["B", "A"]);
    const { res } = mitLohnkosten(roh, { A: 200000, B: 0 });
    expect(res.zeilen.map((z) => [z.baustelle, z.gewinn])).toEqual([["A", -1000], ["B", 500]]);
  });
  it("Kosten: die teuerste Baustelle zuerst", () => {
    const { res } = mitLohnkosten(rechne("kosten"), { A: 0, B: 30000 });
    expect(res.zeilen.map((z) => z.baustelle)).toEqual(["B", "A"]);
  });
});
