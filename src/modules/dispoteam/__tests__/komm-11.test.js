// KOMM-11 (LAUF 4) — synchro A : ordre des feuilles et repli littéral des Aushänges = catalogue.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { SCHREIB_BEREICHE } from "../../../lib/roles.js";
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
  it("KommRubriken : la liste littérale de repli des Aushänges = SCHREIB_BEREICHE.anschlaege.standard (même ensemble)", () => {
    const src = fs.readFileSync(path.resolve(process.cwd(), "src/modules/dispoteam/komm/KommRubriken.jsx"), "utf8");
    const m = /rechtOderStandard\("schreiben\.anschlaege",\s*d,\s*\[([^\]]*)\]\)/.exec(src);
    expect(m, "le repli des Aushänges doit être une liste littérale (lue par W4)").toBeTruthy();
    const code = m[1].split(",").map((x) => x.trim().replace(/^"|"$/g, "")).filter(Boolean);
    expect([...code].sort()).toEqual([...SCHREIB_BEREICHE.anschlaege.standard].sort());
  });
});
