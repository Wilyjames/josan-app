// R3.3 Statistik — Ein SATZ (€/Einsatztag) mit Rhythmus „monatlich“ wird von
// `expandRecurring` in zwölf Vorkommen je Jahr aufgefächert. Jedes Vorkommen
// wurde mit `satz × Einsatztage DER GANZEN PERIODE` bewertet: in der Ansicht
// „Jahr“ zählte der Satz zwölfmal über alle Tage des Jahres.
//
// Rechenbeispiel: Satz 10 €/Einsatztag, monatlich ab 15.01.2026.
//   Einsatztage: Januar 2, März 3  → Jahr 5 Einsatztage.
//   Monat Januar: 10 × 2 = 20 €.  Monat März: 10 × 3 = 30 €.
//   Jahr soll: 10 × 5 = 50 € (= Summe der Monate).
//   Vorher:    12 Vorkommen × 50 € = 600 €.
import { describe, it, expect } from "vitest";
import { rentabilitaetJeBaustelle, expandRecurring, kostenInventar } from "../logic.js";

const einsatz = (id, iso, baustelle) => ({ id, date: new Date(iso + "T08:00:00"), baustelle,
  wirk: { zaehlt: true }, wi: iso.slice(0, 7), tag: iso });
const einsaetze = [
  einsatz("a1", "2026-01-12", "A"), einsatz("a2", "2026-01-13", "A"),
  einsatz("a3", "2026-03-02", "A"), einsatz("a4", "2026-03-03", "A"), einsatz("a5", "2026-03-04", "A"),
];
const satz = { id: "S1", kategorie: "verwaltung", satzModus: "satz", satz: 10, einheit: "einsatztag",
  datum: "2026-01-15", rhythmus: "monatlich", guelltigBis: "2026-12-31", verteilungsregel: "pro_kopf_tag" };

const rechne = (periode, anker) => rentabilitaetJeBaustelle({ einsaetze,
  kostenPositionen: expandRecurring([satz]), periode, ankerIso: new Date(anker + "T12:00:00") });

describe("R3.3 Statistik — ein monatlicher Satz zählt einmal je Periode", () => {
  it("Monat Januar 20 €, Monat März 30 €", () => {
    expect(rechne("monat", "2026-01-20").summe.kosten).toBe(20);
    expect(rechne("monat", "2026-03-20").summe.kosten).toBe(30);
  });
  it("Jahr 50 € = Summe der Monate, nicht 12 × 50 €", () => {
    const res = rechne("jahr", "2026-06-01");
    expect(res.summe.kosten).toBe(50);
    expect(res.pauschal.proKopfTag).toBe(50);
  });
  it("das Kosten-Inventar zählt dieselben 50 €", () => {
    const inv = kostenInventar({ kostenPositionen: [satz], periode: "jahr",
      ankerIso: new Date("2026-06-01T12:00:00"), satzBasis: { einsatztag: 5, einsatz: 5 } });
    expect(inv.find((z) => z.kategorie === "verwaltung").summe).toBe(50);
  });
});
