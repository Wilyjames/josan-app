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
import cp from "node:child_process";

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
  // R8 : le cache de vite (scan/.vite) et tout reste : effacement récursif de T (aucun dossier PGlite ni « lohn » dans T : la wache le vérifie)
  try { fs.rmSync(T, { recursive: true, force: true }); } catch { /* reste dans tmp, déclaré par le banc */ }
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
  expect(code).toContain("BOUCHON PAIE — pas un build");   // K-REVUE-4 D1 (c) : la marque est dans la sortie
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

describe("K-REVUE-4 D1 — mode bouchon : aucun build ÉCRIT ; le mode ne passe pas aux petits-enfants", () => {
  const DIST = path.join(T, "dist-bouchon");
  it("rolldown build (write par défaut) et bundle.write → REFUS ; rien n'est écrit", async () => {
    bouchon();
    const { build, rolldown } = await import("rolldown");
    await expect(build({ input: E("paie"), output: { dir: DIST }, logLevel: "silent" })).rejects.toThrow(/build écrit/);
    bouchon();
    const b = await rolldown({ input: E("paie"), logLevel: "silent" });
    try { await expect(b.write({ dir: DIST })).rejects.toThrow(/build écrit/); } finally { await b.close(); }
    expect(fs.existsSync(DIST)).toBe(false);
  });
  it("vite build sans write:false → REFUS ; rien n'est écrit", async () => {
    bouchon();
    const { build } = await import("vite");
    await expect(build({ configFile: false, root: T, logLevel: "silent", build: { outDir: DIST, rolldownOptions: { input: E("paie") } } })).rejects.toThrow(/build écrit/);
    expect(fs.existsSync(DIST)).toBe(false);
  });
  it("un petit-fils ne reçoit jamais le mode bouchon, même passé explicitement", () => {
    bouchon();
    const r = cp.spawnSync(process.execPath, ["-e", "process.stdout.write(String(process.env.NATIF_MODUS))"], { encoding: "utf8", env: { ...process.env, NATIF_MODUS: "bouchon" } });
    expect(r.stdout).toBe("undefined");
  });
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
  (da ? it : it.skip)(da ? "par défaut REFUS ; bouchon : build et context construits, sans témoin, 0 accès fs" : "NON PROUVÉ (paquet absent) : esbuild n'est pas dans node_modules du dépôt (NATIF_PAKETE pour l'éprouver)", async () => {
    const esb = await laden("esbuild");
    const opt = { entryPoints: [E("paie")], bundle: true, write: false, format: "esm", logLevel: "silent" };
    await expect(esb.build(opt)).rejects.toThrow(PAIE);
    bouchon(); pruefe(await bilanz(async () => (await esb.build(opt)).outputFiles[0].text));
    bouchon(); const ctx = await esb.context(opt); try { pruefe((await ctx.rebuild()).outputFiles[0].text); } finally { await ctx.dispose(); }
    bouchon(); await expect(esb.build({ ...opt, entryPoints: [E("pg")] })).rejects.toThrow(PGLITE);
    bouchon(); await expect(esb.build({ ...opt, entryPoints: [E("fehlt")] })).rejects.toThrow(FEHLT);
    bouchon(); await expect(esb.build({ ...opt, write: true, outdir: path.join(T, "dist-bouchon") })).rejects.toThrow(/build écrit/);
    expect(fs.existsSync(path.join(T, "dist-bouchon"))).toBe(false);
  });
});

describe("rollup", () => {
  const da = wo("rollup");
  (da ? it : it.skip)(da ? "par défaut REFUS ; bouchon : construit, sans témoin, 0 accès fs" : "NON PROUVÉ (paquet absent) : rollup n'est pas dans node_modules du dépôt (NATIF_PAKETE pour l'éprouver)", async () => {
    const { rollup } = await laden("rollup");
    const r = async () => { const b = await rollup({ input: E("paie"), onwarn() {} }); try { return (await b.generate({ format: "es" })).output[0].code; } finally { await b.close(); } };
    await expect(r()).rejects.toThrow(PAIE);
    bouchon(); pruefe(await bilanz(r));
    bouchon(); await expect((async () => { const b = await rollup({ input: E("fehlt"), onwarn() {} }); try { return await b.generate({ format: "es" }); } finally { await b.close(); } })()).rejects.toThrow(FEHLT);
    bouchon(); await expect((async () => { const b = await rollup({ input: E("paie"), onwarn() {} }); try { return await b.write({ dir: path.join(T, "dist-bouchon") }); } finally { await b.close(); } })()).rejects.toThrow(/build écrit/);
  });
});

describe("K-REVUE-4 R12 — un commentaire dans les accolades d'un import n'est pas un nom d'export", () => {
  it("importNamen ôte /* … */ et // … dans les accolades (une ligne et plusieurs lignes)", async () => {
    const { importNamen } = await import(pathToFileURL(path.join(process.cwd(), "scripts/bank-wache.mjs")).href);
    const t = 'import {\n  a, // premier\n  /* un, deux */ b as c,\n  d /* fin */\n} from "./lib/x.js";\nimport { /* seul */ e } from "./lib/x.js";\nexport { f /* g */, // h\n } from "./lib/x.js";\n';
    const r = importNamen(t, "./lib/x.js");
    const namen = [...r.namen].sort();
    expect(namen).toEqual(["a", "b", "d", "e", "f"]);
    expect(r.standard).toBe(false);
  });
});

describe("K-REVUE-4 R20 — la bannière reste après minification (rollup + terser ; esbuild minify)", () => {
  const BAN = /^\/\* BOUCHON PAIE — pas un build \*\//;
  const daR = wo("rollup") && wo("@rollup/plugin-terser"); const daE = wo("esbuild");
  (daR ? it : it.skip)(daR ? "rollup + @rollup/plugin-terser (défaut, puis comments:false) : bannière en tête" : "NON PROUVÉ (paquet absent) : rollup + @rollup/plugin-terser (NATIF_PAKETE)", async () => {
    const { rollup } = await laden("rollup"); const terser = (await laden("@rollup/plugin-terser")).default;
    for (const t of [terser(), terser({ format: { comments: false } })]) {
      bouchon(); const b = await rollup({ input: E("paie"), onwarn() {} });
      try { expect((await b.generate({ format: "es", plugins: [t] })).output[0].code).toMatch(BAN); } finally { await b.close(); }
    }
  }, 30000);
  (daE ? it : it.skip)(daE ? "esbuild minify (et legalComments:none) : bannière en tête" : "NON PROUVÉ (paquet absent) : esbuild (NATIF_PAKETE)", async () => {
    const esb = await laden("esbuild");
    for (const extra of [{ minify: true }, { minify: true, legalComments: "none" }]) {
      bouchon(); const r = await esb.build({ entryPoints: [E("paie")], bundle: true, write: false, format: "esm", logLevel: "silent", ...extra });
      expect(r.outputFiles[0].text).toMatch(BAN);
    }
  }, 30000);
});
