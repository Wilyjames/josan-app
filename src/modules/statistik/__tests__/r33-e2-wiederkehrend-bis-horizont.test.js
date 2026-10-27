// R3.3 Etappe 2 · Inhaber-Entscheid (5) — WIEDERKEHRENDE KOSTEN BIS ZUM HORIZONT.
// Vorher fächerte `expandRecurring` jede wiederkehrende Position ohne Ende in
// genau 60 Vorkommen auf — ab ihrem Startdatum. Zwei Folgen:
//   · 60 Monate in die Zukunft, egal was angezeigt wird;
//   · ein Leasing, das 2020-01 begann, ENDETE stumm nach 60 Monaten (2024-12):
//     im Jahr 2026 zählte es 0 €.
// Jetzt: Vorkommen bis zum Ende der angezeigten Periode (Horizont) — nicht weiter.
//
// Rechenbeispiel: Leasing 100 €/Monat seit 15.01.2020, kein Ende.
//   Jahr 2026: 12 × 100 € = 1.200 €     (vorher 0 €)
//   Horizont 31.12.2026: 84 Vorkommen (2020-01 … 2026-12), keines danach.
import { describe, it, expect } from "vitest";
import { expandRecurring, rentabilitaetJeBaustelle } from "../logic.js";
import { rentabilitaetGesamt } from "../firmenkosten.js";

const leasing = { id: "l1", kategorie: "leasing", betrag: 100, datum: "2020-01-15", rhythmus: "monatlich", baustelle: "A" };

describe("R3.3 E2 (5) — expandRecurring bis zum angezeigten Horizont", () => {
  it("bis 31.12.2026: 84 Vorkommen, das letzte im Dezember 2026", () => {
    const v = expandRecurring([leasing], { bis: "2026-12-31" });
    expect(v).toHaveLength(84);
    expect(v[v.length - 1].datum).toBe("2026-12-15");
  });
  it("die Statistik (Jahr 2026) zählt 1.200 €", () => {
    const geld = { all: [], lohnBy: {}, fuelBy: {}, erloes: {}, lohnTeileBy: {} };
    const res = rentabilitaetGesamt({ geld, st: { alleKosten: [leasing] }, periode: "jahr", anker: new Date("2026-06-15T12:00:00") });
    expect(res.summe.kosten).toBe(1200);
  });
  it("ohne Horizont unverändert höchstens maxSteps (Abwärtskompatibilität)", () => {
    expect(expandRecurring([leasing])).toHaveLength(60);
    expect(rentabilitaetJeBaustelle).toBeTypeOf("function");
  });
});
