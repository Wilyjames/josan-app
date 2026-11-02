// R3.3 — Lohn-Monat › Zeit : ein genehmigter Urlaub an einem Tag ohne Schicht
// sperrte „Monat abschließen“ („Noch offen: <Name>“), obwohl kein Knopf den
// Durchführungsbefund setzen kann (die Tür verlangt eine Schicht).
import { describe, it, expect } from "vitest";
import { zeitbefundAus } from "../adapter.js";
import { wasFehlt } from "../logic.js";
import { abschlussHindernis } from "../zeiterfassung.js";

const woche = { tag: "2026-09-28", monday: "2026-09-28", blocks: [] };
const antraege = [{ id: "u1", name: "Urs Urlaub", typ: "urlaub", art: "Urlaub",
  von: "2026-09-29", bis: "2026-09-30", status: "genehmigt" }];

describe("R3.3 Zeitbefund: Abwesenheit ohne Schicht", () => {
  it("die Tage ohne Schicht verlangen keinen Durchführungsbefund", () => {
    const liste = zeitbefundAus({ week: woche, antraege });
    const urs = liste.filter((z) => z.person.name === "Urs Urlaub");
    expect(urs.length).toBe(2);
    for (const z of urs) expect(wasFehlt(z)).toEqual([]);
  });

  it("der Monat lässt sich abschließen", () => {
    const liste = zeitbefundAus({ week: woche, antraege });
    expect(abschlussHindernis({ zeitbefunde: liste, monat: "2026-09" }))
      .toMatchObject({ erlaubt: true, namen: [], anzahl: 0 });
  });

  it("eine Schicht ohne Befund bleibt offen", () => {
    expect(wasFehlt({ ort: { weekTag: "x", bi: 0, d: 0, pi: 0 },
      praesenz: { status: "abwesend", grund: "Urlaub" },
      durchfuehrung: { status: "offen" } })).toEqual(["durchfuehrung"]);
  });
});
