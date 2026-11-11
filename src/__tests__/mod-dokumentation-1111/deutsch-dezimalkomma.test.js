// ============================================================
//  mod-dokumentation 13 (11.11.2026) — « 45.5 » LITRES À CÔTÉ DE « 62,30 € ».
//
//  Les montants passent par `euro` (« 1.234,56 € ») ; les autres nombres des
//  tables (Liter, km, Menge, Stunden) sortaient par `String(Number(v))`, donc
//  avec le POINT décimal de JavaScript. Une même ligne du Tankbuch portait
//  « 45.5 » et « 62,30 € » : dans une pièce allemande, « 45.5 » se lit
//  quarante-cinq mille cinq cents ou une faute. La virgule, partout.
// ============================================================
import { describe, it, expect } from "vitest";
import { tabelleAus } from "../../modules/dokumentation/logic.js";
import { tankbuch } from "../../modules/dokumentation/buecher/kraftstoff.js";
import { bestandsbuch } from "../../modules/dokumentation/buecher/material.js";
import { dez } from "../../modules/dokumentation/buecher/_gemeinsam.js";

const SEP = { art: "monat", von: "2026-09-01", bis: "2026-09-30" };
const JETZT = new Date(2026, 8, 30, 12);

describe("Les nombres d'une pièce allemande portent la virgule", () => {
  it("`dez` et le format « zahl » des tables", () => {
    expect([dez(45.5), dez(7), dez(0), dez("2.25")]).toEqual(["45,5", "7", "0", "2,25"]);
    const t = tabelleAus({ titel: "T", spalten: [["Liter", "l", "zahl"], ["km", "km", "zahl"]], objekte: [{ l: 45.5, km: 120500 }, { l: "38.25", km: null }] });
    expect(t.block.zeilen).toEqual([["45,5", "120500"], ["38,25", "—"]]);
  });

  it("Tankbuch : la cellule Liter et la somme Liter", () => {
    const { buch } = tankbuch({ verlauf: [], fuelreq: {
      anfragen: [{ id: "a1", ts: "2026-09-10T08:00:00", maName: "Mia Muster", status: "genehmigt", betrag: 60 },
        { id: "a2", ts: "2026-09-12T08:00:00", maName: "Mia Muster", status: "genehmigt", betrag: 50 }],
      transaktionen: [{ id: "t1", anfrageId: "a1", betrag: 60, gesendetAm: "2026-09-10T10:00:00" }, { id: "t2", anfrageId: "a2", betrag: 50, gesendetAm: "2026-09-12T10:00:00" }],
      belege: [{ id: "b1", transaktionId: "t1", belegBetrag: 62.3, liter: 45.5, ts: "2026-09-11T08:00:00", status: "geprueft" },
        { id: "b2", transaktionId: "t2", belegBetrag: 48, liter: 30.25, ts: "2026-09-13T08:00:00", status: "geprueft" }],
    } }, { spanne: SEP, jetzt: JETZT });
    const t = buch.objekte.find((o) => o.titel === "Mia Muster").bloecke.find((b) => b.typ === "tabelle");
    const i = t.kopf.indexOf("Liter");
    expect(t.zeilen.map((z) => z[i])).toEqual(["45,5", "30,25"]);
    expect(t.summe[i]).toBe("75,75");
  });

  it("Bestandsbuch : « 2,5 m » dans le résumé de l'article", () => {
    const { buch } = bestandsbuch({ verlauf: [], weeks: [], material: {
      inventar: [{ id: "i1", name: "Absperrband", einheit: "m", bestand: 100 }],
      bewegungen: [{ id: "m1", ts: "2026-09-10T08:00:00", typ: "ausgabe", artikelId: "i1", menge: 2.5, empfaenger: "Mia Muster", baustelle: "Musterbahnhof" }],
    } }, { spanne: SEP, jetzt: JETZT });
    const t = buch.objekte.find((o) => o.titel === "Absperrband").bloecke.find((b) => b.titel === "Bestand Absperrband");
    expect(t.zeilen.find((z) => z[0] === "Ausgaben im Zeitraum")[1]).toBe("1 (2,5 m)");
  });
});
