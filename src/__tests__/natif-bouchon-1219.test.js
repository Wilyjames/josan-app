// ============================================================
//  K-NATIF-GARDE ÉTAPE 2 (C3, 19.12.2026) — mode BOUCHON de la garde native (NATIF_MODUS=bouchon, choix explicite).
//  Lancement : BANK_AUSSCHLUSS='…' PAIE_GARDE_JOURNAL=<journal> TZ=<UTC|Europe/Berlin> [NATIF_PAKETE=<esbuild+rollup>] \
//              node --import ./scripts/bank-wache.mjs node_modules/.bin/vitest run src/__tests__/natif-bouchon-1219.test.js --maxWorkers=1
//  Fichiers SYNTHÉTIQUES seulement (os.tmpdir()). Le faux src/lib/lohn.js et le faux src/a/bLohnC.js portent un TÉMOIN unique
//  (tiré au hasard à chaque lancement) : en mode bouchon, il n'apparaît JAMAIS dans la sortie, et l'espion fs de ce processus voit
//  0 accès à leurs chemins (stat, lstat, realpath, exists, access, open, lecture). Sans NATIF_MODUS : refus, comme à l'étape 1.
//  Effacement par entrées connues (unlink, rmdir non récursif), jamais par listage (n°46).
// ============================================================
import { describe, it, expect, afterAll, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const T = fs.mkdtempSync(path.join(os.tmpdir(), "natif-bouchon-"));
const TEMOIN = `TEMOIN_${crypto.randomBytes(8).toString("hex")}`;
const PAIE1 = path.join(T, "src/lib/lohn.js");
const PAIE2 = path.join(T, "src/a/bLohnC.js");
const DATEIEN = {
  "src/lib/lohn.js": `export const a = "${TEMOIN}";\nexport default "${TEMOIN}";\n`,
  "src/a/bLohnC.js": `export const b = "${TEMOIN}";\n`,
  "src/neutral.js": 'export const neutral = "neutral-marke";\n',
  "src/e_paie.js": [
    'import { neutral } from "./neutral.js";',
    'import { a } from "./lib/lohn.js";',
    'import standard from "./lib/lohn.js";',
    'import * as ns from "./a/bLohnC.js";',
    "globalThis.__natifBouchon = [neutral, a, standard, ns.b];",
    "export default neutral;", ""].join("\n"),
  "src/fehlt.js": "export const y = 1;\n",                                   // module NEUTRE : n'exporte pas « z »
  "src/e_fehlt.js": 'import { a } from "./lib/lohn.js";\nimport { z } from "./fehlt.js";\nglobalThis.__f = [a, z];\nexport default 1;\n',
  "scan/index.html": '<script type="module" src="/main.js"></script>\n',
  "scan/main.js": 'import { a } from "./xLohnA.js";\nconsole.log(a);\n',
  "scan/xLohnA.js": `export const a = "${TEMOIN}";\n`,
  "src/e_pg.js": 'import x from "@electric-sql/pglite";\nglobalThis.__p = x;\nexport default x;\n',
};
for (const [rel, text] of Object.entries(DATEIEN)) { const p = path.join(T, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); }
const E = (n) => path.join(T, "src", `e_${n}.js`);
afterAll(() => {
  for (const rel of Object.keys(DATEIEN)) try { fs.unlinkSync(path.join(T, rel)); } catch { /* absent */ }
  for (const d of ["src/lib", "src/a", "src/dist", "src", "scan", ""]) try { fs.rmdirSync(path.join(T, d)); } catch { /* non vide ou absent */ }
});

// --- espion fs : tout accès dont le chemin désigne un des 2 faux fichiers de paie ---
const ZUGRIFFE = [];
const trifft = (p) => { try { const s = String(p && p.href ? p.href : p); return s.includes(PAIE1) || s.includes(PAIE2) || s.endsWith("lib/lohn.js") || s.endsWith("bLohnC.js") || s.endsWith("xLohnA.js"); } catch { return false; } };
const NAMEN = ["statSync", "stat", "lstatSync", "lstat", "realpathSync", "realpath", "existsSync", "accessSync", "access", "openSync", "open", "readFileSync", "readFile", "createReadStream"];
const ORIG = new Map(); const ORIGP = new Map(); let origNative;
beforeEach(() => {
  for (const n of NAMEN) { const o = fs[n]; ORIG.set(n, o); fs[n] = function (p, ...r) { if (trifft(p)) ZUGRIFFE.push(`${n}`); return o.call(this, p, ...r); }; if (o.native) fs[n].native = o.native; }
  origNative = ORIG.get("realpathSync").native;
  fs.realpathSync.native = function (p, ...r) { if (trifft(p)) ZUGRIFFE.push("realpathSync.native"); return origNative.call(this, p, ...r); };
  for (const n of ["stat", "lstat", "realpath", "access", "open", "readFile"]) { const o = fs.promises[n]; ORIGP.set(n, o); fs.promises[n] = function (p, ...r) { if (trifft(p)) ZUGRIFFE.push(`promises.${n}`); return o.call(this, p, ...r); }; }
});
afterEach(() => {
  for (const [n, o] of ORIG) fs[n] = o;
  for (const [n, o] of ORIGP) fs.promises[n] = o;
  delete process.env.NATIF_MODUS;
});
const bouchon = () => { process.env.NATIF_MODUS = "bouchon"; ZUGRIFFE.length = 0; };
const journal = () => { const j = process.env.PAIE_GARDE_JOURNAL; return j && fs.existsSync(j) ? fs.readFileSync(j, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []; };
const bouchonJournal = () => { const j = process.env.PAIE_GARDE_JOURNAL; const b = j && `${j}.bouchons.ndjson`; return b && fs.existsSync(b) ? fs.readFileSync(b, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []; };
const bouchonZeilen = () => bouchonJournal().filter((z) => z.art === "natif-bouchon" && z.pid === process.pid);
const refusZeilen = () => journal().filter((z) => z.pid === process.pid).length;
/** Un build en mode bouchon : N REFUS = 0 (aucune ligne au journal des refus) et N BOUCHONS = 2 (lohn.js, bLohnC.js). */
async function bilanz(f) {
  const r0 = refusZeilen(); const b0 = bouchonZeilen().length;
  const code = await f();
  expect(refusZeilen() - r0).toBe(0);
  expect(bouchonZeilen().length - b0).toBe(2);
  expect(journal().some((z) => z.art === "natif-bouchon")).toBe(false);   // jamais dans le journal des refus
  return code;
}
const PAIE = /garde de paie/;
const FEHLT = /not exported|No matching export|MISSING_EXPORT|"z"/;
const PGLITE = /PGlite refusé/;
/** Contrôle commun d'une sortie en mode bouchon. */
function pruefe(code) {
  expect(code).toContain("neutral-marke");
  expect(code).not.toContain(TEMOIN);
  expect(code).not.toMatch(/lib\/lohn\.js|bLohnC\.js/);   // aucun chemin de paie (esbuild nomme seulement sa variable « import_lohn » d'après le spécifieur de l'importeur)
  expect(ZUGRIFFE).toEqual([]);
  const z = bouchonZeilen();
  expect(z.some((x) => x.chemin === "lohn.js")).toBe(true);
  expect(z.some((x) => x.chemin === "bLohnC.js")).toBe(true);
  expect(z.every((x) => !String(x.chemin).includes("/"))).toBe(true);   // nom de base seulement
}

const PAKETE = process.env.NATIF_PAKETE ? path.resolve(process.env.NATIF_PAKETE) : process.cwd();
const reqP = createRequire(path.join(PAKETE, "x.js"));
const wo = (n) => { try { return reqP.resolve(n); } catch { return null; } };
const laden = async (n) => import(pathToFileURL(wo(n)).href);

describe("rolldown", () => {
  const roll = async (input) => { const { rolldown } = await import("rolldown"); const b = await rolldown({ input, logLevel: "silent" }); try { return (await b.generate({ format: "esm" })).output[0].code; } finally { await b.close(); } };
  it("par défaut (sans NATIF_MODUS) : REFUS — comme l'étape 1", async () => { await expect(roll(E("paie"))).rejects.toThrow(PAIE); });
  it("bouchon : le bundle se construit, sans témoin, 0 accès fs ; N REFUS = 0, N BOUCHONS = 2 (journal à part)", async () => { bouchon(); pruefe(await bilanz(() => roll(E("paie")))); });
  it("bouchon : déterministe (2 builds → même sortie)", async () => { bouchon(); const x = await roll(E("paie")); bouchon(); expect(await roll(E("paie"))).toBe(x); });
  it("bouchon : PGlite reste REFUSÉ", async () => { bouchon(); await expect(roll(E("pg"))).rejects.toThrow(PGLITE); });
  it("bouchon : un VRAI export manquant d'un module neutre casse toujours le build", async () => { bouchon(); await expect(roll(E("fehlt"))).rejects.toThrow(FEHLT); });
});

describe("vite build (configFile:false)", () => {
  const vb = async (input) => { const { build } = await import("vite"); const o = await build({ configFile: false, root: T, logLevel: "silent", build: { write: false, minify: false, rolldownOptions: { input } } }); const out = Array.isArray(o) ? o[0] : o; return out.output.filter((c) => c.type === "chunk").map((c) => c.code).join("\n"); };
  it("par défaut : REFUS", async () => { await expect(vb(E("paie"))).rejects.toThrow(PAIE); });
  it("bouchon : construit, sans témoin, 0 accès fs ; N REFUS = 0, N BOUCHONS = 2", async () => { bouchon(); pruefe(await bilanz(() => vb(E("paie")))); });
  it("bouchon : un vrai export manquant d'un module neutre casse le build", async () => { bouchon(); await expect(vb(E("fehlt"))).rejects.toThrow(FEHLT); });
});

describe("D4 — serveur vite : le scan des dépendances reste REFUSÉ en mode bouchon (un bouchon n'arrête pas un scan natif)", () => {
  it("bouchon + serveur avec découverte : refus « rolldown/experimental.scan » au journal des refus, 0 accès fs à xLohnA.js", async () => {
    bouchon();
    const n0 = journal().filter((z) => z.art === "natif-experimental" && z.pid === process.pid).length;
    const { createServer } = await import("vite");
    const s = await createServer({ configFile: false, root: path.join(T, "scan"), logLevel: "silent", server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { entries: ["index.html"] } });
    for (let i = 0; i < 100 && journal().filter((z) => z.art === "natif-experimental" && z.pid === process.pid).length === n0; i++) await new Promise((r) => setTimeout(r, 100));
    await s.close();
    expect(journal().filter((z) => z.art === "natif-experimental" && z.pid === process.pid).length).toBeGreaterThan(n0);
    expect(ZUGRIFFE.filter((z) => z)).toEqual([]);
  }, 30000);
});

describe("esbuild", () => {
  const da = wo("esbuild");
  it(da ? "par défaut REFUS ; bouchon : build et context construits, sans témoin, 0 accès fs" : "esbuild ABSENT du dépôt : rien ne peut le charger ici", async () => {
    if (!da) { expect(wo("esbuild")).toBe(null); return; }
    const esb = await laden("esbuild");
    const opt = { entryPoints: [E("paie")], bundle: true, write: false, format: "esm", logLevel: "silent" };
    await expect(esb.build(opt)).rejects.toThrow(PAIE);
    bouchon(); pruefe(await bilanz(async () => (await esb.build(opt)).outputFiles[0].text));
    bouchon(); const ctx = await esb.context(opt); try { pruefe((await ctx.rebuild()).outputFiles[0].text); } finally { await ctx.dispose(); }
    bouchon(); await expect(esb.build({ ...opt, entryPoints: [E("pg")] })).rejects.toThrow(PGLITE);
    bouchon(); await expect(esb.build({ ...opt, entryPoints: [E("fehlt")] })).rejects.toThrow(FEHLT);
  });
});

describe("rollup", () => {
  const da = wo("rollup");
  it(da ? "par défaut REFUS ; bouchon : construit, sans témoin, 0 accès fs" : "rollup ABSENT du dépôt : rien ne peut le charger ici", async () => {
    if (!da) { expect(wo("rollup")).toBe(null); return; }
    const { rollup } = await laden("rollup");
    const r = async () => { const b = await rollup({ input: E("paie"), onwarn() {} }); try { return (await b.generate({ format: "es" })).output[0].code; } finally { await b.close(); } };
    await expect(r()).rejects.toThrow(PAIE);
    bouchon(); pruefe(await bilanz(r));
    bouchon(); await expect((async () => { const b = await rollup({ input: E("fehlt"), onwarn() {} }); try { return await b.generate({ format: "es" }); } finally { await b.close(); } })()).rejects.toThrow(FEHLT);
  });
});
