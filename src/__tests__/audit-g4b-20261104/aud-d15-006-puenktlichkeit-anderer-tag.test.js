// ============================================================
//  AUDIT G4b · 04.11.2026 — AUD-D15-006 (S3). « Notenpunkt vorgeschlagen :
//  Pünktlichkeit (Check-in) −5 · +1568′ » (VT2609-B01 Frankfurt 07.10.26) :
//  26 h de retard calculées pour un pointage d'un autre jour. Attendu : au-delà
//  de 12 h, ce n'est pas un retard de cette Schicht — aucun Notenpunkt proposé.
// ============================================================
import { describe, it, expect } from "vitest";
import { puenktlichkeit, puenktlichkeitInfo } from "../../modules/antraege/logic.js";

describe("AUD-D15-006 · un pointage d'un autre jour n'est pas un retard de 26 h", () => {
  it("+1568′ → « andere_schicht », pas « spaet »", () => {
    const p = puenktlichkeit("2026-10-08T09:08:00.000Z", "2026-10-07T07:00:00.000Z");
    expect(p.minuten).toBe(1568);
    expect(p.stufe).toBe("andere_schicht");
    expect(puenktlichkeitInfo(p.stufe).label).toMatch(/nicht gewertet/);
  });
  it("la nuit reste un retard : Schicht 22:00, pointage 00:30 → 150′ spaet", () => {
    expect(puenktlichkeit("2026-10-07T22:30:00.000Z", "2026-10-07T20:00:00.000Z")).toEqual({ minuten: 150, stufe: "spaet" });
  });
});
