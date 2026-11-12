// ============================================================
//  12.11.2026 · FAUTE d'outillage nz0r (M3.t33-46 → A, porteur M2.smart-f4).
//  Le banc v10.oeil-sol-propre-port-libre construit dist/ par `npm run build` ; sous vitest il
//  héritait de NODE_ENV=test → assets/ 280 > MAX_ASSETS 140 → build refusé → trois rouges.
//  ① la cause, mesurée : vite build avec l'environnement HÉRITÉ du banc est refusé par
//     k4-asset-grenze (vert avant comme après : il décrit le terrain) ;
//  ② le correctif : avec bauUmgebung(), le même build passe, assets/ ≤ MAX_ASSETS ;
//  ③ le banc v10 construit avec bauUmgebung() (rouge avant le correctif).
//  Les builds vont dans un dossier TEMPORAIRE hors de l'arbre, effacé aussitôt : jamais dist/,
//  jamais servi, aucun serveur, aucun navigateur.
// ============================================================
import process from "node:process";
import { describe, it, expect, afterAll } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { bauUmgebung } from "../_bau-umgebung.js";
import { maxAssetsAus } from "../../../scripts/lib/chunk-plan.mjs";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const MAX = maxAssetsAus(readFileSync(join(repo, "public", "sw.js"), "utf8"));
const ordner = [];
const viteBauen = (env) => {
  const out = mkdtempSync(join(tmpdir(), "nz0r-bau-"));
  ordner.push(out);
  const vite = join(repo, "node_modules", "vite", "bin", "vite.js");
  const r = spawnSync(process.execPath, [vite, "build", "--outDir", out, "--emptyOutDir", "--logLevel", "error"], { cwd: repo, encoding: "utf8", timeout: 280000, env });
  const assets = existsSync(join(out, "assets")) ? readdirSync(join(out, "assets")).length : 0;
  return { status: r.status, sortie: `${r.stdout || ""}\n${r.stderr || ""}`, assets };
};
afterAll(() => { for (const o of ordner) { const O = o; rmSync(`${O}`, { recursive: true, force: true }); } });

describe("nz0r — un build lancé depuis un banc se construit en production", () => {
  it("le terrain : sous vitest, NODE_ENV vaut « test »", () => {
    expect(process.env.NODE_ENV).toBe("test");
    expect(MAX).toBeGreaterThan(0);
  });
  it("① la cause : l'environnement hérité fait refuser le build par k4-asset-grenze", () => {
    const r = viteBauen({ ...process.env });
    expect(r.status).not.toBe(0);
    expect(r.sortie).toMatch(/assets\/ hat \d+ Dateien > MAX_ASSETS/);
  }, 300000);
  it("② le correctif : bauUmgebung() ne change que NODE_ENV, et le build passe sous la borne", () => {
    const e = bauUmgebung({ NODE_ENV: "test", ANDERES: "x" });
    expect(e).toEqual({ NODE_ENV: "production", ANDERES: "x" });
    const r = viteBauen(bauUmgebung());
    expect(r.status, r.sortie.slice(-1200)).toBe(0);
    expect(r.assets).toBeGreaterThan(0);
    expect(r.assets).toBeLessThanOrEqual(MAX);
  }, 300000);
  it("③ le banc v10.oeil-sol-propre-port-libre construit avec bauUmgebung()", () => {
    const t = readFileSync(join(repo, "src", "__tests__", "v10.oeil-sol-propre-port-libre.test.js"), "utf8");
    const bau = t.split("\n").filter((z) => /spawnSync\(npm, \["run", "build"\]/.test(z));
    expect(bau).toHaveLength(1);
    expect(bau[0]).toContain("env: bauUmgebung()");
    expect(t).toContain('import { bauUmgebung } from "./_bau-umgebung.js";');
  });
});
