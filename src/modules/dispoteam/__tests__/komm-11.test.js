// KOMM-11 (LAUF 4) — synchro A : ordre des feuilles, repli lu au catalogue.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { QUALITAET_CSS } from "../../../styles/qualitaet.js";
import { TEAM_KOLLISION_CSS } from "../../../styles/team-kollision.js";
import { BREITE_FEIN_CSS } from "../../../styles/breiteFein.js";

const SRC = path.resolve(process.cwd(), "src");

describe("komm-11", () => {
  it("qualitaet : TEAM_KOLLISION passe AVANT BREITE_FEIN (la remise à zéro ne doit pas écraser les largeurs fines)", () => {
    const k = QUALITAET_CSS.indexOf(TEAM_KOLLISION_CSS), b = QUALITAET_CSS.lastIndexOf(BREITE_FEIN_CSS);
    expect(k, "TEAM_KOLLISION absent").toBeGreaterThan(-1);
    expect(b, "BREITE_FEIN absent").toBeGreaterThan(-1);
    expect(k + TEAM_KOLLISION_CSS.length).toBeLessThanOrEqual(b);
  });
  it("KommRubriken : le repli des Aushänge est le standard du catalogue, pas une copie", () => {
    const src = fs.readFileSync(path.join(SRC, "modules/dispoteam/komm/KommRubriken.jsx"), "utf8");
    expect(src).toMatch(/rechtOderStandard\("schreiben\.anschlaege", d, std\)/);
    expect(src).toMatch(/const std = \(SCHREIB_BEREICHE\.anschlaege && SCHREIB_BEREICHE\.anschlaege\.standard\)/);
  });
});
