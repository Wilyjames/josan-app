// Relecture A.rel-paie : deux changements de contrat le même jour (clic corrigé) — le contrat PASSÉ ne doit pas changer.
import { describe, it, expect } from "vitest";
import { vertragWechsel, vertragAm } from "../../lib/vertrag.js";
const auf = (ma, neu, ab) => ({ ...ma, ...vertragWechsel(ma, neu, ab) });
describe("vertragWechsel · deux gestes le même jour", () => {
  const ws = { id: "x", vertrag: "werkstudent_80" };
  it("Werkstudent → (erreur) Teilzeit oZ → Vollzeit, le 15.11 : octobre reste Werkstudent", () => {
    const m = auf(auf(ws, "teilzeit_80_oz", "2026-11-15"), "vollzeit_168", "2026-11-15");
    expect(vertragAm(m, "2026-10-20")).toBe("werkstudent_80");
    expect(vertragAm(m, "2026-11-14")).toBe("werkstudent_80");
    expect(vertragAm(m, "2026-11-15")).toBe("vollzeit_168");
  });
  it("Werkstudent → Vollzeit → retour Werkstudent le même jour : aucun changement réel", () => {
    const m = auf(auf(ws, "vollzeit_168", "2026-11-15"), "werkstudent_80", "2026-11-15");
    expect(vertragAm(m, "2026-11-10")).toBe("werkstudent_80");
  });
});
