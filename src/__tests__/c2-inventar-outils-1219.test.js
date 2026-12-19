// I154l (C) — le relevé statique des 43 outils de docs/ et tests/ est à jour (--check), il ne touche aucune paie (espion),
// et un relevé altéré rougit (contre-épreuve). Aucun des 43 outils n'est lancé ni importé : le relevé les lit comme du texte.
import { describe, it, expect } from "vitest";
import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const RACINE = join(__dirname, "..", "..");
const SCRIPT = join(RACINE, "scripts", "c2-gate-sweep", "inventar-outils.mjs");
const SPION = join(RACINE, "scripts", "c2-gate-sweep", "paie-spion.mjs");
const ZIEL = join(RACINE, "docs", "plan-1217", "compte2", "besoins", "I154l", "inventaire", "RELEVE.md");
const check = () => spawnSync(process.execPath, ["--import", SPION, SCRIPT, "--check"], { cwd: RACINE, encoding: "utf8" });

describe("I154l (C) — relevé statique des outils de docs/ et tests/", () => {
  it("--check vert, 44 lignes de table, 0 accès de paie", () => {
    const r = check();
    expect(r.status, r.stderr.slice(-400)).toBe(0);
    expect(r.stderr.trim().split("\n").at(-1)).toBe("PAIE-SPION 0 imports 0");
    expect(readFileSync(ZIEL, "utf8").split("\n").filter((l) => /^\| (docs|tests|vite)/.test(l))).toHaveLength(44);
  });
  it("contre-épreuve : un relevé altéré rougit --check", () => {
    const alt = readFileSync(ZIEL, "utf8");
    try { writeFileSync(ZIEL, alt.replace("| vite.config.js |", "| vite.config.js  |")); expect(check().status).toBe(1); }
    finally { writeFileSync(ZIEL, alt); }
    expect(check().status).toBe(0);
  });
});
