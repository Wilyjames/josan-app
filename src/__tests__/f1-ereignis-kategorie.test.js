// AUDIT-KOSTEN F1 (mineur) — une réparation de panne remonte en catégorie « steuern » par l'Ereignis,
// en « Kfz-Reparatur » par le ledger Kfz-Kosten : le même type de coût change de famille selon le chemin.
import { describe, it, expect } from "vitest";
import { kostenAusEreignissen } from "../modules/statistik/sammler.js";
import { kostenAusFuhrpark } from "../modules/statistik/hooks.js";
describe("F1 catégorie de la réparation", () => {
  it("les deux chemins d'une réparation doivent tomber dans la même catégorie", () => {
    const fp = { fahrzeuge: [{ id: "f" }], ereignisse: [{ id: "e", fahrzeugId: "f", typ: "panne", datum: "2026-03-01", kosten: 100 }],
      kfzKosten: [{ id: "k", art: "reparatur", fahrzeugId: "f", betrag: 100, datum: "2026-03-01" }] };
    const a = kostenAusEreignissen(fp)[0], b = kostenAusFuhrpark(fp)[0];
    expect(a.kategorie, "ROUGE : panne → steuern").toBe(b.kategorie);
  });
});
