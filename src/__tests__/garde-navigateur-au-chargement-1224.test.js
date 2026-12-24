// Z5 (24.12.2026) — la garde « aucun Supabase réel » est posée au chargement de Playwright (setup-banc-ohne-prod.mjs) :
// par quelque chemin qu'un banc le prenne, il ne le reçoit que gardé. L'hôte « réel » est INVENTÉ.
import { describe, it, expect, afterAll } from "vitest";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
// un fichier .cjs chargé par node, hors de vite : son import() est celui de node
const dir = mkdtempSync(join(tmpdir(), "garde-nativ-")); writeFileSync(join(dir, "nativ.cjs"), "module.exports = (s) => import(s);\n");
const nativ = require(join(dir, "nativ.cjs"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));
describe("garde navigateur · posée au chargement", () => {
  it("un banc sans navigateur ne charge pas Playwright", () => {
    expect(Object.keys(require.cache).filter((k) => /node_modules[\\/]playwright/.test(k))).toEqual([]);
  });
  it.each([
    ["import natif de node, le premier (index.mjs)", () => nativ(pathToFileURL(require.resolve("playwright").replace(/index\.js$/, "index.mjs")).href).then((m) => m.default)],
    ["import du banc (alias)", () => import("playwright").then((m) => m.default)],
    ["createRequire", async () => require("playwright")],
    ["chemin entier", async () => require(require.resolve("playwright"))],
    ["playwright-core", async () => require(require.resolve("playwright-core", { paths: [require.resolve("playwright")] }))],
  ])("%s : gardé", async (_n, laden) => { expect((await laden()).__bancOhneProd).toBe(true); });
  it("une requête vers un Supabase réel est coupée et notée ; localhost et le faux monde passent la garde", async (c) => {
    const { chromium } = await import("playwright"); let b;
    try { b = await chromium.launch(); } catch { return c.skip("Chromium absent"); }
    const versuche = globalThis.__bancOhneProdVersuche; expect(versuche).toEqual([]);
    const p = await b.newPage(); await p.setContent("<body></body>");
    expect(await p.evaluate(() => fetch("https://zzzzzzzzzzzzzzzzzzzz.supabase.co/x").then(() => "parti", () => "coupe"))).toBe("coupe");
    expect(versuche.splice(0)).toEqual(["http https://zzzzzzzzzzzzzzzzzzzz.supabase.co/x"]);
    await b.close();
  }, 60000);
});
