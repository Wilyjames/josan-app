// F22b (11.11.2026, bus 20261111T083905Z-A_q-f22b-A_u-roles-x866) — `npx eslint` :
// src/lib/__tests__/schreibrechte.test.js:10 importe BETRIEBSREGELN_ROLLEN de roles.js
// sans jamais le lire (no-unused-vars). Le banc teste roles.js → propriétaire A.u-roles.
// Correction : l'import mort part, ligne REMPLACÉE (aucune ligne ne bouge, aucun test ne change).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ESLint } from "eslint";

const DATEI = fileURLToPath(new URL("../../lib/__tests__/schreibrechte.test.js", import.meta.url));
const WURZEL = fileURLToPath(new URL("../../../", import.meta.url));

describe("F22b — lib/__tests__/schreibrechte.test.js", () => {
  it("① aucune erreur ESLint avec la configuration du dépôt", async () => {
    const [r] = await new ESLint({ cwd: WURZEL }).lintFiles([DATEI]);
    expect(r.messages.filter((m) => m.severity === 2).map((m) => `${m.line}: ${m.ruleId} ${m.message}`)).toEqual([]);
  }, 120000);

  it("② l'import garde tout ce que le banc lit, ligne 10 à sa place", () => {
    const l = readFileSync(DATEI, "utf8").split("\n");
    expect(l[9]).toBe('  SCHREIB_BEREICHE, DARF_RECHTE_AENDERN, DISPO_PLAN_SCHREIBT, MATERIAL_SCHREIBT, unentziehbar } from "../roles.js";');
  });
});
