// AUDIT-1111 Lohn · L20 (MINEURE, non atteignable par l'écran) — src/lib/vertrag.js:104/112 : un vertragWechsel
// posé avant un changement existant écrit dans le Verlauf le contrat d'AUJOURD'HUI (ma.vertrag) au lieu de
// vertragAm(ma, bis). ATTENDU : septembre reste Werkstudent. DONNÉES INVENTÉES.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { vertragWechsel, vertragAm, vertragSchalterLeserSetzen, VERTRAGWECHSEL_RUECKWIRKEND } from "../../../../lib/vertrag.js";
describe("L20 .rouge · changement rétroactif", () => {
  // interrupteur `lohn:vertragwechsel_rueckwirkend` EIN (A seul allume ; docs/schalter/lohn-vertragwechsel-rueckwirkend.md)
  beforeAll(() => vertragSchalterLeserSetzen((k) => k === VERTRAGWECHSEL_RUECKWIRKEND));
  afterAll(() => vertragSchalterLeserSetzen(null));
  it("septembre = werkstudent_80", () => {
    const ma0 = { id: "x-7", name: "Ma Test", vertrag: "werkstudent_80" };
    const ma1 = { ...ma0, ...vertragWechsel(ma0, "vollzeit_168", "2026-11-01") };
    const ma2 = { ...ma1, ...vertragWechsel(ma1, "teilzeit_100", "2026-10-01") };
    expect(vertragAm(ma2, "2026-09-15")).toBe("werkstudent_80");   // prod : vollzeit_168
  });
});
