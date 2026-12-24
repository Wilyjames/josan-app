// Le paquet déployé (rechner.gen.js) vient du code du jour. Les bancs de parité le rejouent : ks-waechter-paket-*-pglite.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { buendel, ZIEL } from "../../../scripts/ks-waechter-buendel-1224.mjs";

describe("ks-schaetz-waechter : le paquet", () => {
  it("vient du code du jour (sinon : node scripts/ks-waechter-buendel-1224.mjs)", async () => {
    expect(readFileSync(ZIEL, "utf8") === (await buendel())).toBe(true);
  }, 60_000);
  it("n'importe plus rien et reste petit (le déploiement refusait tout src/ : 413)", () => {
    const t = readFileSync(ZIEL, "utf8");
    expect(t).not.toMatch(/\bfrom\s*["']/);
    expect(t.length).toBeLessThan(1_500_000);
    expect(readFileSync("supabase/functions/ks-schaetz-waechter/index.ts", "utf8")).not.toMatch(/from "\.\.\/\.\.\/\.\.\/src\//);
  });
});
