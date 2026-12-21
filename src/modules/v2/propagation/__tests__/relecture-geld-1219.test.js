// V2 · C2-RELECTURE (F29, 19.12.2026) — bug confirmé dans propagation/geldAuftrag.js `rechnungSumme` (concept 12.1, clé
// concept:v2_events_factures_1219) : Number(null) = 0 et Number("") = 0 ; une facture SANS montant lu comptait comme
// 0 € et comme une des 3 factures exigées par `aggregat` (R32) → la somme de DEUX montants réels sortait. Un montant
// absent n'est jamais 0 et ne compte pas. Données fictives. À lancer en UTC ET Europe/Berlin.
import { describe, it, expect } from "vitest";
import { rechnungSumme } from "../geldAuftrag.js";
import { GELD_PROFILE } from "../sichtbarkeit.js";

const geld = GELD_PROFILE[0];
describe("concept 12.1 · relecture — eine Rechnung ohne Betrag zählt nicht", () => {
  it("2 Beträge + 1 null + 1 leer → nicht freigegeben", () => {
    const r = rechnungSumme([{ id: "R1", betrag: 100 }, { id: "R2", betrag: 50 }, { id: "R3", betrag: null }, { id: "R4", betrag: "" }], geld);
    expect(r.wert).toBeNull();
  });
  it("3 gelesene Beträge (auch als Text) → Summe", () => {
    expect(rechnungSumme([{ betrag: 100 }, { betrag: "50.5" }, { betrag: 0 }, { betrag: null }], geld)).toMatchObject({ wert: 150.5, anzahl: 3 });
  });
});
