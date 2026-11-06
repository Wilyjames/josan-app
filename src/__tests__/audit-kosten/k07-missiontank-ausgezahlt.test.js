// AUDIT-KOSTEN K07 — missionTank (unterkunft/tankgeld.js:695,744) : « ausgezahlt » ne compte que
// ["ausgezahlt","beleg_erhalten","abgeschlossen"]. Or annehmen() pose "angenommen" quand l'argent part
// (même défaut que S-078, kraftstoff/logic.js:1698-1712). Le Leitstand (LeitstandAnfragen.jsx:367)
// affiche « ausgezahlt: 0,00 € » pour une avance déjà versée.
import { describe, it, expect } from "vitest";
import { missionTank } from "../../modules/unterkunft/tankgeld.js";

describe("K07 missionTank ausgezahlt", () => {
  it("une avance « angenommen » (virée) compte comme versée", () => {
    const tag = "2026-11-03";
    const anfragen = [{ id: "a1", maId: "ma-test", name: "Test", status: "angenommen", betragFreigegeben: 80,
      datum: tag, createdAt: tag + "T07:00:00Z", schichtInfo: { baustelle: "BS-A", tag } }];
    const m = missionTank({ anfragen, weeks: [], maId: "ma-test", maName: "Test", baustelle: "BS-A", tagIso: tag });
    expect(m.freigegebenEuro, `témoin : freigegeben=${m.freigegebenEuro} gezaehlt=${m.gezaehlt}`).toBe(80);
    expect(m.ausgezahltEuro, "ROUGE : 80 € partis, « ausgezahlt » dit 0").toBe(80);
  });
});
