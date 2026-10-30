// ============================================================
//  K4-COCKPIT-K19 · Abschnitt „Leistung, Rechnung und Zahlung trennen“
//  (Punkte K19.4–K19.6). Logik: src/modules/statistik/wirtschaft.js
//  (erloesStufen, erloesStufenJeBaustelle — Schirm Wirtschaft.jsx /
//  WirtschaftCockpit.jsx). ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { erloesStufen, erloesStufenJeBaustelle, BETRAG_ZUSTAND_WORT } from "../../modules/statistik/wirtschaft.js";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ABSCHLUSS = readFileSync(fileURLToPath(new URL("../../modules/abschluss/logic.js", import.meta.url)), "utf8");

describe("K19.4 · erbrachte Stunden sind noch kein Rechnungsbetrag", () => {
  it("eine Schicht ohne Rechnung zählt nicht als fakturierter Erlös, nur als Schätzung „Rechnung ausstehend“", () => {
    const s = erloesStufen({ rechnungen: [], erbracht: [{ schichtId: "S-1", betrag: 480, label: "Schicht 8 h" }] });
    expect(s.fakturiert.wert).toBe(0);
    expect(s.eingegangen.wert).toBe(0);
    expect(s.erbrachtOffen.wert).toBe(0);            // nichts „fest“
    expect(s.erbrachtOffen.schaetzung).toBe(480);    // nur Schätzung
    expect(s.erbrachtOffen.fest).toBe(false);
    expect(s.erbrachtOffen.teile[0]).toMatchObject({ zustand: "rechnung_offen", art: "schicht" });
    expect(BETRAG_ZUSTAND_WORT.rechnung_offen).toBe("Rechnung ausstehend");
  });
  it("je Baustelle: Kosten ohne Erlös erzeugen KEINEN aus Kosten geschätzten Erlös", () => {
    const s = erloesStufenJeBaustelle({ zeile: { baustelle: "Bst Nord", erloes: null, erloesFehlt: true, kosten: 5000 } });
    expect(s.erbrachtOffen.teile).toHaveLength(1);
    expect(s.erbrachtOffen.teile[0]).toMatchObject({ zustand: "rechnung_offen", schaetzwert: null });
  });
});

describe("K19.5 · eine vorhandene Rechnung ist noch kein Zahlungseingang", () => {
  it("Rechnung 1000 netto, 0 eingegangen → fakturiert 1000, eingegangen 0, Forderung 1000", () => {
    const s = erloesStufen({ rechnungen: [{ nr: "RE-1", netto: 1000, eingNetto: 0, offen: 1000 }] });
    expect(s.fakturiert.wert).toBe(1000);
    expect(s.eingegangen.wert).toBe(0);
    expect(s.forderung).toMatchObject({ wert: 1000, fest: true });
  });
  it("ohne erfassten Zahlungseingang bleibt „eingegangen“ unbekannt, die Forderung wird nicht erfunden", () => {
    const s = erloesStufen({ rechnungen: [{ nr: "RE-2", netto: 500 }] });
    expect(s.eingegangen.fest).toBe(false);
    expect(s.eingegangen.unbekannt[0].grund).toBe("kein Zahlungseingang erfasst");
    expect(s.forderung).toMatchObject({ wert: null, fest: false });
  });
  it("je Baustelle (Schirm Wirtschaft): offene Forderung zählt fakturiert, aber nicht eingegangen", () => {
    const s = erloesStufenJeBaustelle({ zeile: { baustelle: "Bst Nord", erloes: 0 },
      forderungen: [{ nr: "RE-1", baustelle: "Bst Nord", offen: 1000, datum: "2026-09-01" }] });
    expect(s.fakturiert.wert).toBe(1000);
    expect(s.eingegangen.wert).toBe(0);
    expect(s.forderung.wert).toBe(1000);
  });
  it("stornierte Rechnung zählt in keiner Stufe, bleibt aber gelistet", () => {
    const s = erloesStufen({ rechnungen: [{ nr: "RE-3", netto: 700, status: "storniert" }] });
    expect(s.fakturiert.wert).toBe(0);
    expect(s.storniert).toHaveLength(1);
  });
});

describe("K19.6 · ein Leistungsnachweis ersetzt die Rechnung nicht", () => {
  it("ein LN ohne Rechnung steht unter „Erbracht, noch nicht fakturiert“ — nicht unter Erlös", () => {
    const s = erloesStufen({ rechnungen: [], erbracht: [{ lnId: "LN-7", betrag: 900 }] });
    expect(s.fakturiert.wert).toBe(0);
    expect(s.erbrachtOffen.titel).toBe("Erbracht, noch nicht fakturiert");
    expect(s.erbrachtOffen.formel).toMatch(/Schätzung, kein Erlös/);
    expect(s.erbrachtOffen.teile[0]).toMatchObject({ art: "ln", id: "LN-7", grund: "Rechnung noch nicht gestellt" });
  });
  it("der LN ist Voraussetzung: der Monatsabschluss nennt fehlende LN als Hindernis der Abrechnung", () => {
    expect(ABSCHLUSS).toMatch(/id: "ln", label: "Leistungsnachweise vollständig"/);
    expect(ABSCHLUSS).toMatch(/Ohne LN kann die Baustelle nicht abgerechnet werden\./);
  });
});
