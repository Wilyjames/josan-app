// P040-04 (PATCHS-APPJSX/P040-04.md) — la ligne « Zugriff verweigert » du Verlauf parle allemand, sans nom de table du code.
import { describe, it, expect } from "vitest";
import { refus } from "./_refus.js";

describe("A.u-prep1 · P040-04 — motif du refus au Verlauf", () => {
  it("le motif nomme la vue et le profil, en clair", () => {
    const { zeile } = refus("teamleiter");
    expect(zeile.grund).toBe("Fahrzeugliste — für das Profil Teamleiter nicht freigegeben");
    expect(zeile.grund).not.toMatch(/DISPO_ALLOW|\[|\]/);
  });
  it("la machine garde l'identifiant brut dans les détails (inchangé)", () => {
    const { zeile } = refus("teamleiter");
    expect(zeile.aktion).toBe("zugriff_verweigert");
    expect(zeile.details).toEqual({ ansicht: "fahrzeuge", profil: "teamleiter", art: "navigation" });
  });
});
