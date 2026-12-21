// ============================================================
//  C2-ROUGES-SUITE (21.12.2026) — UN BANC QUI NE VAUT QUE SOUS UN SURVEILLANT DE PAIE.
//  Jusqu'au 21.12, la suite jouait chaque banc sous setup-paie-wache (vite.config.js). a008fbceed9 (garde de paie des tests
//  RETIRÉE, ordre du Chef) l'a débranché : les bancs qui ÉPROUVENT la garde elle-même (scripts/bank-wache.mjs,
//  scripts/paie-garde.wache.mjs, encore présents) tombaient, faute de surveillant. Ici, hors surveillant, le banc se relance
//  lui-même sous celui que son en-tête nomme, et exige que TOUS ses tests y passent (0 échec, 0 sauté, au moins `mindestens`) ;
//  sous le surveillant (PAIE_GARDE_JOURNAL, posé par les deux), il joue ses blocs. Aucun test retiré, aucun .skip.
//    const blk = unterWache({ wache: "scripts/bank-wache.mjs", datei: import.meta.url, mindestens: 7 });
//    blk("… titre …", () => { … });   // à la place de describe(…) pour chaque bloc de premier niveau
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import cp from "node:child_process";
import { fileURLToPath } from "node:url";

export const UNTER_WACHE = Boolean(process.env.PAIE_GARDE_JOURNAL);

export function unterWache({ wache, datei, mindestens }) {
  if (UNTER_WACHE) return describe;
  const rel = path.relative(process.cwd(), fileURLToPath(datei));
  describe(`0. hors surveillant : ${rel} se relance sous ${wache} et tous ses tests y passent`, () => {
    it(`node --import ./${wache} vitest run ${rel} --maxWorkers=1`, () => {
      const aus = path.join(os.tmpdir(), `unter-wache-${process.pid}-${Date.now()}.json`);
      const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VITEST|VITE_|NODE_OPTIONS$|BANK_WACHE_|PAIE_GARDE_)/.test(k)));
      const r = cp.spawnSync(process.execPath, ["--import", path.resolve(process.cwd(), wache), path.resolve(process.cwd(), "node_modules/vitest/vitest.mjs"), "run", rel,
        "--maxWorkers=1", "--reporter=json", `--outputFile=${aus}`], { cwd: process.cwd(), encoding: "utf8", env, timeout: 600000 });
      expect(fs.existsSync(aus), (r.stderr || "").slice(-2000)).toBe(true);
      const j = JSON.parse(fs.readFileSync(aus, "utf8")); fs.unlinkSync(aus);
      const rot = j.testResults.flatMap((t) => t.assertionResults.filter((a) => a.status !== "passed").map((a) => `${a.status} ${a.fullName}`));
      expect(rot, (r.stderr || "").slice(-2000)).toEqual([]);
      expect(j.numFailedTests).toBe(0);
      expect(j.numPendingTests + j.numTodoTests).toBe(0);
      expect(j.numPassedTests).toBe(j.numTotalTests);
      expect(j.numTotalTests).toBeGreaterThanOrEqual(mindestens);
      expect(r.status).toBe(0);
    }, 600000);
  });
  return () => undefined;
}
