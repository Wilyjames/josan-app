// KOMM-11 (LAUF 4) — synchro A : ordre des feuilles (le repli des Aushänges est jugé par W4, littéral = catalogue).
import { describe, it, expect } from "vitest";
import { QUALITAET_CSS } from "../../../styles/qualitaet.js";
import { TEAM_KOLLISION_CSS } from "../../../styles/team-kollision.js";
import { BREITE_FEIN_CSS } from "../../../styles/breiteFein.js";

describe("komm-11", () => {
  it("qualitaet : TEAM_KOLLISION passe AVANT BREITE_FEIN (la remise à zéro ne doit pas écraser les largeurs fines)", () => {
    const k = QUALITAET_CSS.indexOf(TEAM_KOLLISION_CSS), b = QUALITAET_CSS.lastIndexOf(BREITE_FEIN_CSS);
    expect(k, "TEAM_KOLLISION absent").toBeGreaterThan(-1);
    expect(b, "BREITE_FEIN absent").toBeGreaterThan(-1);
    expect(k + TEAM_KOLLISION_CSS.length).toBeLessThanOrEqual(b);
  });
});
