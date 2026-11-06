// AUDIT-KOSTEN K13 — statistik/sammler.js:401-422 kostenAusEreignissen : une panne au stade
// « geschaetzt » (fuhrpark/repository.js:1499, estimation obligatoire) remonte comme coût définitif,
// sans `vorlaeufig` ; le carburant, lui, marque son avance provisoire (sammler.js:313).
import { describe, it, expect } from "vitest";
import { kostenAusEreignissen } from "../modules/statistik/sammler.js";

describe("K13 Panne geschätzt", () => {
  it("une estimation de panne se dit provisoire", () => {
    const [p] = kostenAusEreignissen({ fahrzeuge: [{ id: "fz1", kennzeichen: "XX-1" }],
      ereignisse: [{ id: "e1", fahrzeugId: "fz1", typ: "panne", kosten: 1800, datum: "2026-11-02", panneStatus: "geschaetzt" }] });
    expect(p.betrag, "témoin").toBe(1800);
    expect(p.vorlaeufig, "ROUGE : 1 800 € d'estimation comptés comme dépense faite").toBe(true);
  });
});
