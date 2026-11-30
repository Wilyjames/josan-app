// AUDIT C2 (30.11) — le Kraftstoff-Postfach lit des champs qui n'existent pas dans state:fuelreq.
// Prod (agrégat) : anfragen[] n'ont jamais `betrag` (0/67, le champ est betragVorschlag / betragFreigegeben),
// belege[] n'ont jamais `betrag` (0/56, le champ est belegBetrag).
import { describe, it, expect } from "vitest";
import { kraftstoffPostfach } from "../../modules/kraftstoff/kraftstoffPostfach.js";

describe("Kraftstoff-Postfach : le montant de la ligne", () => {
  it("une Anfrage eingereicht montre son montant proposé", () => {
    const a = { id: "a1", maId: "m1", name: "MA", status: "eingereicht", besonderheit: false,
      betragVorschlag: 42.5, betragFreigegeben: null, createdAt: "2026-11-29T08:00:00Z" };
    const r = kraftstoffPostfach({ anfragen: [a] });
    expect(r.eintraege[0].art).toBe("anfrage");
    expect(r.eintraege[0].betrag).toBe(42.5);
  });
  it("un Beleg eingereicht à prüfen montre son montant", () => {
    const a = { id: "a2", maId: "m1", name: "MA", status: "angenommen", betragVorschlag: 40, betragFreigegeben: 40,
      createdAt: "2026-11-28T08:00:00Z", beleg: { id: "b2", status: "eingereicht", belegBetrag: 38.9, createdAt: "2026-11-29T08:00:00Z" } };
    const r = kraftstoffPostfach({ anfragen: [a] });
    const z = r.eintraege.find((x) => x.art === "beleg_pruefen");
    expect(z.betrag).toBe(38.9);
  });
});
