// R3.3 Etappe 2 · Inhaber-Entscheid (4) — LEISTUNGSZEITRAUM ANTEILIG.
// Vorher fiel ein Posten mit Leistungszeitraum (von/bis) über mehrere Monate
// GANZ in die Periode seines Datums und wurde auf alle Baustellen verteilt, die
// irgendwann im ganzen Zeitraum aktiv waren — auch auf solche ohne Einsatz in
// der angezeigten Periode.
//
// Rechenbeispiel: Schulung 900 €, Leistungszeitraum 01.01.–31.03.2026 (90 Tage),
//   Datum 15.01., pauschal „pro Kopf & Tag“. Baustelle A arbeitet im Januar,
//   B im März.
//   Januar: 900 × 31/90 = 310 € → ganz auf A (B war im Januar nicht da).
//            vorher: 900 € im Januar, je 450 € auf A und B.
//   Februar: 900 × 28/90 = 280 € → keine aktive Baustelle → bleibt sichtbar
//            als nicht verteilte Pauschale (pauschal.gesamt), vorher 0 €.
//   März:    900 × 31/90 = 310 € → ganz auf B.        vorher 0 €.
//   310 + 280 + 310 = 900 € — centgenau.
import { describe, it, expect } from "vitest";
import { rentabilitaetJeBaustelle } from "../logic.js";

const e = (id, iso, b) => ({ id, date: new Date(iso + "T08:00:00"), baustelle: b,
  wirk: { zaehlt: true }, wi: iso.slice(0, 7), tag: iso });
const einsaetze = [e("a1", "2026-01-12", "A"), e("a2", "2026-01-13", "A"),
  e("b1", "2026-03-10", "B"), e("b2", "2026-03-11", "B")];
const pos = [{ id: "s1", kategorie: "ausbildung", betrag: 900, datum: "2026-01-15",
  von: "2026-01-01", bis: "2026-03-31", verteilungsregel: "pro_kopf_tag" }];
const monat = (iso) => rentabilitaetJeBaustelle({ einsaetze, kostenPositionen: pos,
  periode: "monat", ankerIso: new Date(iso + "T12:00:00") });
const von = (res, b) => (res.zeilen.find((z) => z.baustelle === b) || { kosten: 0 }).kosten;

describe("R3.3 E2 (4) — Leistungszeitraum anteilig je Periode", () => {
  it("Januar: 310 € ganz auf A", () => {
    const r = monat("2026-01-20");
    expect(von(r, "A")).toBe(310);
    expect(von(r, "B")).toBe(0);
  });
  it("Februar: 280 € ohne aktive Baustelle bleiben sichtbar", () => {
    const r = monat("2026-02-15");
    expect(r.pauschal.gesamt).toBe(280);
    expect(r.summe.kosten).toBe(0);
  });
  it("März: 310 € ganz auf B", () => {
    const r = monat("2026-03-20");
    expect(von(r, "B")).toBe(310);
    expect(von(r, "A")).toBe(0);
  });
  it("die drei Monate ergeben zusammen genau 900 €", () => {
    const anteil = (r) => Math.round(r.summe.kosten * 100) + Math.round((r.pauschal.gesamt - r.pauschal.verteilt) * 100);
    expect(["2026-01-20", "2026-02-15", "2026-03-20"].map((t) => anteil(monat(t))).reduce((a, b) => a + b, 0)).toBe(90000);
  });
});
