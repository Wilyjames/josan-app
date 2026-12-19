// Sentinelle de la garde de paie permanente (src/__tests__/setup-paie-wache.mjs, C 19.12.2026) : la serrure est posée et mord.
// Aucun fichier de paie n'est lu ici : chaque tentative est REFUSÉE avant l'ouverture (le nom suffit).
import { describe, it, expect } from "vitest";
import { readFileSync, promises } from "node:fs";
import { execFileSync } from "node:child_process";

const vider = () => globalThis.__paieWacheVersuche.splice(0);   // les refus voulus ici ne font pas rougir ce banc

describe("garde de paie de la suite", () => {
  it("lire un fichier de paie par fs est refusé (sync et promesse)", async () => {
    expect(() => readFileSync("src/modules/lohn/gibt-es-nicht.js", "utf8")).toThrow(/garde de paie/);
    expect(() => readFileSync("src/lib/lohnIrgendwas.js")).toThrow(/garde de paie/);
    await expect(promises.readFile("docs/schalter/lohn-x.md", "utf8")).rejects.toThrow(/garde de paie/);
    expect(vider().length).toBe(3);
  });
  it("git show / cat-file / grep visant la paie : refusés avant de partir", () => {
    expect(() => execFileSync("git", ["show", "HEAD:src/modules/lohn/x.js"])).toThrow(/garde de paie/);
    expect(() => execFileSync("git", ["cat-file", "-p", "HEAD:supabase/migrations/1_lohn_x.sql"])).toThrow(/garde de paie/);
    expect(() => execFileSync("grep", ["-n", "x", "src/lib/woche.js"])).toThrow(/garde de paie/);
    expect(vider().length).toBeGreaterThan(0);
  });
  it("lire hors paie passe ; un motif « lohn… » n'est pas un chemin", () => {
    expect(readFileSync("package.json", "utf8")).toMatch(/"name"/);
    expect(execFileSync("git", ["grep", "-c", "lohnKonto", "--", "src/lib/roles.js"], { encoding: "utf8" })).toMatch(/^src\/lib\/roles\.js:\d+/);
    expect(vider()).toEqual([]);
  });
});
