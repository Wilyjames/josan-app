// AUDIT-KOSTEN K04 — la Dokumentation (dokumentation/repository.js:794) appelle
// rentabilitaetJeBaustelle avec `fuelBy: {}` et sans `echterKraftstoff`, l'écran
// Statistik (statistik/firmenkosten.js:180) avec `fuelBy: geld.fuelBy` + `echterKraftstoff`.
// Règle « payé, sinon estimation » (26.10) : un chantier sans Anfrage carburant payée garde
// l'estimation à l'écran et la perd dans le document → deux Kraftstoff pour le même chantier.
import { describe, it, expect } from "vitest";
import { rentabilitaetJeBaustelle } from "../modules/statistik/logic.js";

const heute = new Date();
const tag = heute.toISOString().slice(0, 10);
const einsaetze = [{ id: "e1", baustelle: "BS-A", date: tag, net: 480, name: "Test" }];
const basis = { einsaetze, lohnBy: { e1: 200 }, erloes: { e1: 600 }, periode: "jahr", ankerIso: heute };
const kraft = (r) => (r.zeilen || []).filter((z) => z.baustelle === "BS-A").reduce((s, z) => s + (+z.kraftstoff || +z.kraftstoffEur || (z.kraftstoffCt || 0) / 100 || 0), 0);

describe("K04 Rentabilität : écran vs Dokumentation", () => {
  it("même chantier, même période : le Kraftstoff du document doit égaler celui de l'écran", () => {
    const schirm = rentabilitaetJeBaustelle({ ...basis, fuelBy: { e1: 40 }, echterKraftstoff: new Set() });
    const doku = rentabilitaetJeBaustelle({ ...basis, fuelBy: {} });
    const z = (schirm.zeilen || []).find((x) => x.baustelle === "BS-A");
    expect(z, "ligne BS-A présente").toBeTruthy();
    expect(kraft(doku), `ROUGE : écran ${kraft(schirm)} € / document ${kraft(doku)} € — clés ligne: ${Object.keys(z).join(",")}`).toBe(kraft(schirm));
  });
});
