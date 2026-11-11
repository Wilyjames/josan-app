// ============================================================
//  05.11.2026 · AUD-BACK-G6-013, lot E9 — `fahrgemeinschaft_probleme.typ`
//  est une liste fermée DANS LE CODE (FG_PROBLEM_TYPEN) : chaque écrivain
//  pose une valeur de la liste, et la porte refuse le reste. C'est la
//  condition d'un futur CHECK (docs/BUSINESS-AUDIT-20261104-E9/README.md).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path"; import { fileURLToPath } from "node:url";
import { MEM, setDemo } from "../../../lib/storage.js";
import { fgProblemRepository, FG_PROBLEM_TYPEN, FAHRG_PROBLEM_KEY } from "../repository.js";

const wurzel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const lies = (rel) => fs.readFileSync(path.join(wurzel, rel), "utf8");

describe("E9 · FG-Probleme : die Art ist eine geschlossene Liste", () => {
  beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });

  it("jeder Schreiber im Code setzt eine Art der Liste", () => {
    const quellen = [
      "src/modules/fahrgemeinschaft/logic.js",
      "src/modules/fahrgemeinschaft/repository.js",
      "src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx",
    ];
    const gesehen = new Set();
    for (const q of quellen) {
      const s = lies(q);
      for (const m of s.matchAll(/probleme\.push\(\{\s*typ:\s*"([a-z_]+)"/g)) gesehen.add(m[1]);
      for (const m of s.matchAll(/fgProblemRepository\.melden\(\{[^}]*?typ:\s*"([a-z_]+)"/g)) gesehen.add(m[1]);
    }
    for (const m of lies("src/legacy/App.jsx").matchAll(/melden\(f,"([a-z_]+)"/g)) gesehen.add(m[1]);
    expect(gesehen.size).toBeGreaterThanOrEqual(5);
    for (const t of gesehen) expect(FG_PROBLEM_TYPEN, t).toContain(t);
  });

  it("eine Art außerhalb der Liste wird nicht gespeichert", async () => {
    await expect(fgProblemRepository.melden({ typ: "erfunden", text: "x" }, "Test")).rejects.toThrow(/Problem-Art/);
    expect(MEM[FAHRG_PROBLEM_KEY]).toBeUndefined();
  });

  it("eine Art der Liste geht durch wie bisher", async () => {
    const p = await fgProblemRepository.melden({ typ: "fahrzeug_problem", text: "Reifen" }, "Test");
    expect(p.typ).toBe("fahrzeug_problem");
    expect(p.status).toBe("offen");
  });
});
