// P037-F3, part App.jsx (PATCHS-APPJSX/P037-F3.md) — le toast de refus ne dit plus « (kein_profil) ».
import { describe, it, expect } from "vitest";
import { refus } from "./_refus.js";
import { KEIN_PROFIL } from "../../lib/roles.js";

describe("A.u-prep1 · P037-F3 — libellé du profil dans le refus de vue", () => {
  it("compte sans profil : « Kein Profil », pas l'identifiant", () => {
    const { toast } = refus(KEIN_PROFIL, "Team");
    expect(toast).toEqual(["Team — Diese Ansicht ist für dein Profil nicht freigegeben (Kein Profil)", "warn"]);
  });
  it("témoin : un profil connu garde son libellé", () => {
    expect(refus("teamleiter", "Team").toast[0]).toBe("Team — Diese Ansicht ist für dein Profil nicht freigegeben (Teamleiter)");
  });
});
