// AUDIT-1111 Lohn · L18 (MAJEURE) — src/modules/lohn/vertragsWochen.js:46 (vertragMitVolumen(ma, sd), contrat
// d'aujourd'hui) : le Soll hebdomadaire du Stundenkonto ignore vertragVerlauf. Contredit l'en-tête l.6-7 et
// lib/vertrag.js:70-78 (L-B4). ATTENDU : semaine d'octobre sous Werkstudent 80 → 18,5 h. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import process from "node:process";
import { vertragsWochenstunden } from "../../vertragsWochen.js";
import { vertragWechsel } from "../../../../lib/vertrag.js";
const AN = process.env.LOHN_AUDIT_ROUGE === "1";   // ROUGE tant que la faute est ouverte : ne joue que sur demande (ne rougit pas un train)
describe.skipIf(!AN)("L18 .rouge · Soll de la semaine au contrat de la semaine", () => {
  it("05.10.2026 sous Werkstudent 80 → 18,5 h", () => {
    const ma0 = { id: "x-2", name: "Ma Test", vertrag: "werkstudent_80" };
    const ma = { ...ma0, ...vertragWechsel(ma0, "vollzeit_168", "2026-11-01") };
    expect(vertragsWochenstunden({}, ma, "2026-10-05").stunden).toBe(18.5);   // prod : 38.8
  });
});
