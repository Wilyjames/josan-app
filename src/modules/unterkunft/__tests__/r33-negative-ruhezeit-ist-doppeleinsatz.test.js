// ============================================================
//  R33 · UNTERKUNFT — « RUHEZEIT … NUR -8 H ».
//
//  Rolle Unterkunft (und jede lesende Rolle), Ansicht Entscheidung. Zwei
//  Schichten desselben Mannes überschneiden sich (Demo : Milan Alder zweimal
//  06:00–16:00 am selben Tag) ; `ruheVerstoesse` liefert dann einen negativen
//  Abstand (gewollt, BUGS-947 A.2), und `erholungGrund` schrieb ihn als
//  « Ruhezeit zwischen zwei Schichten nur -10 h (ArbZG: 11 h) ».
// ============================================================
import { describe, it, expect } from "vitest";
import { erholungGrund, faelleAusPlan } from "../pruefung.js";

const PLAN = [{
  tag: "KW40", monday: "2026-09-28T00:00:00.000Z",
  blocks: [
    { titles: { 1: "Musterstadt" }, days: { 1: { uhrzeit: "06:00-16:00" } },
      pers: [{ perDay: { 1: { gemeldet: "Anton Muster", abgerechnet: "Anton Muster" } } }] },
    { titles: { 1: "Anderstadt" }, days: { 1: { uhrzeit: "09:00-17:00" } },
      pers: [{ perDay: { 1: { gemeldet: "Anton Muster", abgerechnet: "Anton Muster" } } }] },
  ],
}];
const monde = (weeks) => ({ weeks, mitarbeiter: [{ id: "m1", name: "Anton Muster", start: "" }],
  baustellenAdr: {}, unterkuenfte: [], zuordnungen: [], kandidaten: [], tankAnfragen: [],
  distanzMatrix: null, fahrgemeinschaften: [], fgVorschlaege: [], gemessen: {} });

describe("R33 — ein negativer Abstand ist ein Doppeleinsatz, keine Ruhezeit", () => {
  it("die Phrase nennt die Überschneidung ohne Minuszeichen", () => {
    expect(erholungGrund({ erholung: { gemessen: true, anzahl: 2, kleinsteStunden: -7 } }))
      .toBe("Zwei Schichten überschneiden sich um 7 h (Doppeleinsatz)");
    expect(erholungGrund({ erholung: { gemessen: true, anzahl: 1, kleinsteStunden: -0.5 } }))
      .toBe("Zwei Schichten überschneiden sich um 0,5 h (Doppeleinsatz)");
  });
  it("ein echter kurzer Abstand bleibt die ArbZG-Phrase", () => {
    expect(erholungGrund({ erholung: { gemessen: true, anzahl: 1, kleinsteStunden: 1 } }))
      .toBe("Ruhezeit zwischen zwei Schichten nur 1 h (ArbZG: 11 h)");
  });
  it("aus dem Plan : kein « nur -… h » auf dem Dossier", () => {
    const faelle = faelleAusPlan(monde(PLAN));
    expect(faelle.length).toBeGreaterThan(0);
    for (const f of faelle) {
      const g = erholungGrund(f);
      expect(g).not.toMatch(/nur -/);
      if (g) expect(g).toMatch(/überschneiden sich um 7 h/);
    }
  });
});
