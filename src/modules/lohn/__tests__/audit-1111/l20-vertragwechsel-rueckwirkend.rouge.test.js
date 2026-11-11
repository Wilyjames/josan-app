// AUDIT-1111 Lohn · L20 (MINEURE, non atteignable par l'écran) — src/lib/vertrag.js:104/112 : un vertragWechsel
// posé avant un changement existant écrit dans le Verlauf le contrat d'AUJOURD'HUI (ma.vertrag) au lieu de
// vertragAm(ma, bis). ATTENDU : septembre reste Werkstudent. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import process from "node:process";
import { vertragWechsel, vertragAm } from "../../../../lib/vertrag.js";
const AN = process.env.LOHN_AUDIT_ROUGE === "1";   // ROUGE tant que la faute est ouverte : ne joue que sur demande (ne rougit pas un train)
describe.skipIf(!AN)("L20 .rouge · changement rétroactif", () => {
  it("septembre = werkstudent_80", () => {
    const ma0 = { id: "x-7", name: "Ma Test", vertrag: "werkstudent_80" };
    const ma1 = { ...ma0, ...vertragWechsel(ma0, "vollzeit_168", "2026-11-01") };
    const ma2 = { ...ma1, ...vertragWechsel(ma1, "teilzeit_100", "2026-10-01") };
    expect(vertragAm(ma2, "2026-09-15")).toBe("werkstudent_80");   // prod : vollzeit_168
  });
});
