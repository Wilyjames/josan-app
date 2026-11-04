// ============================================================
//  AUD-D10-302 (S2) — Business-Audit 04.11.2026, lot g3.
//  75 l/100 km et une panne à 38 050 € acceptés sans un mot. Au-delà d'un
//  seuil raisonnable, l'écran demande une confirmation explicite qui répète
//  le chiffre lu (la saisie n'est pas interdite : elle est confirmée).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as L from "../../modules/fuhrpark/logic.js";

describe("AUD-D10-302 · seuils de plausibilité", () => {
  it("75 l/100 km demande confirmation, et propose 7,5", () => {
    expect(typeof L.verbrauchPlausibelFrage).toBe("function");
    const q = L.verbrauchPlausibelFrage(75);
    expect(q).toMatch(/75 l\/100 km/);
    expect(q).toMatch(/7,5 l\/100 km/);
  });
  it("7,5 / 12 / 30 l/100 km passent sans question ; vide aussi", () => {
    for (const v of [7.5, 12, 30, null, ""]) expect(L.verbrauchPlausibelFrage(v)).toBe("");
  });
  it("38 050 € demande confirmation ; 380,50 € non", () => {
    expect(L.kostenPlausibelFrage(38050)).toMatch(/38\.050,00 €/);   // n°91 (train 5) : le montant passe par euroTausend
    expect(L.kostenPlausibelFrage(380.5)).toBe("");
    expect(L.kostenPlausibelFrage(L.KOSTEN_PLAUSIBEL_MAX)).toBe("");
  });
  it("chaque écriture de montant/Verbrauch du Fuhrpark passe par la confirmation", () => {
    const s = readFileSync(join(__dirname, "../../modules/fuhrpark/components/FuhrparkBereich.jsx"), "utf8");
    expect((s.match(/plausibelBestaetigt\(verbrauchPlausibelFrage/g) || []).length).toBe(2); // Einstellungen + Fahrzeug
    expect((s.match(/plausibelBestaetigt\(kostenPlausibelFrage/g) || []).length).toBe(4); // Ereignis, Panne, Kfz-Kosten, Versicherung
  });
});
