import { describe, expect, it } from "vitest";
import { dokumentZeilen } from "../../../lib/export/dokument.js";
import { mitarbeiterVerlaufDokument } from "../export.js";

describe("Mitarbeiter-Verlauf Premium-PDF", () => {
  it("exportiert die Zusammenfassung und jede Schicht des gewählten Mitarbeiters", () => {
    const verlauf = {
      rows: [
        { key: "2026-07", titel: "Juli 2026", n: 2, netMin: 900, grund: 300, zuschlagSum: 50, brutto: 350 },
      ],
      summe: { n: 2, netMin: 900, grund: 300, zuschlagSum: 50, brutto: 350 },
    };
    const detail = [
      { tag: 0, date: new Date(2026, 6, 6), baustelle: "Paris", funktion: "Sipo", uhrzeit: "10:00-18:30", L: { netMin: 480, rate: 20, grund: 160, brutto: 190, zuschlaege: { list: [{ name: "Nacht", eur: 30 }] } } },
      { tag: 1, date: new Date(2026, 6, 7), baustelle: "Berlin", funktion: "Sakra", uhrzeit: "08:00-15:30", L: { netMin: 420, rate: 20, grund: 140, brutto: 160, zuschlaege: { list: [{ name: "Sonntag", eur: 20 }] } } },
    ];

    const dok = mitarbeiterVerlaufDokument({ name: "Daniel Hebinger", periode: "monat", verlauf, detail, konfig: {} });

    expect(dok.marke).toBe("Josan-Bahnbetrieb");
    expect(dok.titel).toBeTruthy();
    expect(dok.untertitel).toBe("Daniel Hebinger");
    expect(dok.querformat).toBe(true);
    expect(dok.dateiname).toMatch(/Mitarbeiter-Verlauf_Daniel-Hebinger-monat/);
    expect(dok.bloecke.filter((b) => b.typ === "tabelle")).toHaveLength(2);
    expect(dokumentZeilen(dok)).toBe(3);
    expect(dok.bloecke[2].zeilen).toHaveLength(2);
    expect(dok.bloecke[2].zeilen[0]).toContain("Paris");
    expect(dok.bloecke[2].zeilen[1]).toContain("Berlin");
  });
});
