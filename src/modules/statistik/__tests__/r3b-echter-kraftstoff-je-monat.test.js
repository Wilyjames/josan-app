// LAUF 4 · R3 (banc de correction) : le carburant réel ne fait taire l'estimation
// que dans SON mois — aussi pour une position « kraftstoff » saisie sans source
// (Eigene Kosten). Sans position datée, l'ancienne règle (silence) tient.
import { describe, it, expect } from "vitest";
import { rentabilitaetJeBaustelle } from "../logic.js";

const SEPT = { id: "e-sep", date: new Date(2026, 8, 10, 8), baustelle: "A", net: 480, wirk: { zaehlt: true, lohn: true }, wi: 1, tag: 0 };
const OKT = { id: "e-okt", date: new Date(2026, 9, 12, 8), baustelle: "A", net: 480, wirk: { zaehlt: true, lohn: true }, wi: 2, tag: 0 };
const lauf = (kostenPositionen, periode, anker) => rentabilitaetJeBaustelle({ einsaetze: [SEPT, OKT], lohnBy: {}, erloes: {},
  fuelBy: { "e-sep": 40, "e-okt": 50 }, kostenPositionen, periode, ankerIso: anker, echterKraftstoff: new Set(["A"]) })
  .zeilen.find((z) => z.baustelle === "A").kraftstoff;
const echt = [{ id: "k1", kategorie: "kraftstoff", betrag: 70, datum: "2026-10-12", baustelle: "A" }];

describe("R3b — réel par (Baustelle, mois)", () => {
  it("septembre garde son estimation (40), octobre porte le réel (70)", () => {
    expect(lauf(echt, "monat", "2026-09-15")).toBe(40);
    expect(lauf(echt, "monat", "2026-10-15")).toBe(70);
  });
  it("Jahr = Σ des mois (110)", () => expect(lauf(echt, "jahr", "2026-06-15")).toBe(110));
  it("sans position datée : l'ancienne règle, l'estimation se tait", () => expect(lauf([], "monat", "2026-09-15")).toBe(0));
});
