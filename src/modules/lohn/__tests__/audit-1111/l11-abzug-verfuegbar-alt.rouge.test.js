// AUDIT-1111 Lohn · L11 (MAJEURE) — src/modules/lohn/abzugVerfuegbar.js:34 ne lit que abzuege[] : un Vorschuss
// au format ancien (status « abgezogen », abzugMonat/abzugBetrag) que la paie retient (logic.js abzuegeJeMitarbeiter)
// n'est pas soustrait du disponible → double retenue possible. ATTENDU : 1000 − 400 = 600. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import process from "node:process";
import { abzugVerfuegbar } from "../../abzugVerfuegbar.js";
import { abzuegeJeMitarbeiter } from "../../logic.js";
const AN = process.env.LOHN_AUDIT_ROUGE === "1";   // ROUGE tant que la faute est ouverte : ne joue que sur demande (ne rougit pas un train)
describe.skipIf(!AN)("L11 .rouge · disponible après Vorschuss ancien format", () => {
  const v = [{ typ: "vorschuss", name: "Ma Test", status: "abgezogen", betrag: 400, abzugMonat: "2026-10", abzugBetrag: 400 }];
  it("la paie retient 400 et le disponible vaut 600", () => {
    expect(abzuegeJeMitarbeiter({ antraege: v, monat: "2026-10" }).get("Ma Test")).toBe(400);
    expect(abzugVerfuegbar({ name: "Ma Test", monat: "2026-10", zeilen: [{ name: "Ma Test", brutto: 1000, bruttoGerundet: 1000 }], vorschuesse: v })).toBe(600);   // prod : 1000
  });
});
