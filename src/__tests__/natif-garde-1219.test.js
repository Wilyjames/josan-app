// ============================================================
//  K-NATIF-GARDE (C3, 19.12.2026) — la wache (scripts/bank-wache.mjs) garde aussi les assembleurs NATIFS.
//  Lancement : BANK_AUSSCHLUSS='…' PAIE_GARDE_JOURNAL=<journal> TZ=<UTC|Europe/Berlin> node --import ./scripts/bank-wache.mjs \
//              node_modules/.bin/vitest run src/__tests__/natif-garde-1219.test.js --maxWorkers=1
//  Fichiers SYNTHÉTIQUES seulement (dossier jetable de os.tmpdir(), contenu banal « export const a = 1 ») : jamais un vrai fichier de paie.
//  esbuild et rollup ne sont pas dans node_modules du dépôt : avec NATIF_PAKETE=<dossier qui les a dans node_modules>, ils sont éprouvés
//  pour de vrai ; sans, le banc prouve qu'ils sont ABSENTS (rien ne peut les charger ici).
//  Le dossier jetable est effacé par ses entrées CONNUES (unlink puis rmdir non récursif), jamais par un listage (n°46, 19:45Z).
// ============================================================
import { describe, it, expect, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const T = fs.mkdtempSync(path.join(os.tmpdir(), "natif-garde-"));
const LESEN = path.join(T, "lesen.ndjson");
process.env.BANK_WACHE_NATIF_LESEN = LESEN;
const PG = ["node_modules", "@electric-sql", "pglite"];
const DATEIEN = {
  "src/neutral.js": 'export const neutral = "neutral-marke";\n',
  "src/lib/lohn.js": "export const a = 1;\n",                 // chemin de paie (istPaie) — contenu banal
  "src/a/bLohnC.js": "export const b = 1;\n",                  // « lohn » au milieu du nom
  "src/e_neutral.js": 'import { neutral } from "./neutral.js";\nglobalThis.__natifGarde = neutral;\nexport default neutral;\n',
  "src/e_paie.js": 'import { a } from "./lib/lohn.js";\nexport default a;\n',
  "src/e_milieu.js": 'import { b } from "./a/bLohnC.js";\nexport default b;\n',
  "src/e_pg_spez.js": 'import x from "@electric-sql/pglite";\nexport default x;\n',
  "src/e_pg_pfad.js": 'import x from "../node_modules/@electric-sql/pglite/index.js";\nexport default x;\n',
  [`${PG.join("/")}/package.json`]: '{"name":"@electric-sql/pglite","version":"0.0.0","main":"index.js","type":"module"}\n',
  [`${PG.join("/")}/index.js`]: "export default 1;\n",
};
for (const [rel, text] of Object.entries(DATEIEN)) { const p = path.join(T, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); }
const E = (n) => path.join(T, "src", `e_${n}.js`);

afterAll(() => {
  const dirs = new Set();
  for (const rel of [...Object.keys(DATEIEN), "lesen.ndjson"]) {
    try { fs.unlinkSync(path.join(T, rel)); } catch { /* déjà absent */ }
    for (let d = path.dirname(rel); d !== "."; d = path.dirname(d)) dirs.add(d);
  }
  for (const d of [...dirs].sort((a, b) => b.length - a.length)) try { fs.rmdirSync(path.join(T, d)); } catch { /* non vide ou absent */ }
  for (const d of ["dist", ""]) try { fs.rmdirSync(path.join(T, d)); } catch { /* non vide ou absent */ }
});

const lesen = () => (fs.existsSync(LESEN) ? fs.readFileSync(LESEN, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
const gelesen = (rel) => lesen().some((z) => z.art === "natif-lecture" && z.chemin === path.join(T, rel).split("\\").join("/"));
const PAIE = /garde de paie/;
const PGLITE = /PGlite refusé/;
const journal = () => { const j = process.env.PAIE_GARDE_JOURNAL; return j && fs.existsSync(j) ? fs.readFileSync(j, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []; };
const imJournal = (ende) => journal().some((z) => typeof z.chemin === "string" && z.chemin.endsWith(ende) && z.pid === process.pid);

// --- les paquets : rolldown et vite du dépôt ; esbuild et rollup de NATIF_PAKETE s'il est donné ---
const PAKETE = process.env.NATIF_PAKETE ? path.resolve(process.env.NATIF_PAKETE) : process.cwd();
const reqP = createRequire(path.join(PAKETE, "x.js"));
const wo = (n) => { try { return reqP.resolve(n); } catch { return null; } };
const laden = async (n) => import(pathToFileURL(wo(n)).href);

describe("la wache est montée et transmet l'enveloppe native", () => {
  it("le banc tourne sous scripts/bank-wache.mjs (NODE_OPTIONS hérité porte --import)", () => {
    expect(String(process.env.NODE_OPTIONS || "")).toMatch(/--import \S*bank-wache\.mjs/);
  });
});

describe("rolldown (Rust) — rolldown() et build()", () => {
  const roll = async (input) => { const { rolldown } = await import("rolldown"); const b = await rolldown({ input, logLevel: "silent" }); try { return await b.generate({ format: "esm" }); } finally { await b.close(); } };
  it("entrée neutre → passe ; entrée et import lus par Node fs (journal natif-lecture)", async () => {
    const o = await roll(E("neutral"));
    expect(o.output[0].code).toContain("neutral-marke");
    expect(gelesen("src/e_neutral.js")).toBe(true);
    expect(gelesen("src/neutral.js")).toBe(true);
  });
  it("import d'un fichier de paie (src/lib/lohn.js, existant) → REFUS + journal", async () => {
    await expect(roll(E("paie"))).rejects.toThrow(PAIE);
    expect(imJournal("src/lib/lohn.js")).toBe(true);
    expect(gelesen("src/lib/lohn.js")).toBe(false);
  });
  it("« lohn » au milieu du nom (src/a/bLohnC.js) → REFUS", async () => { await expect(roll(E("milieu"))).rejects.toThrow(PAIE); });
  it("entrée de paie elle-même → REFUS", async () => { await expect(roll(path.join(T, "src/lib/lohn.js"))).rejects.toThrow(PAIE); });
  it("PGlite par spécifieur et par chemin → REFUS", async () => {
    await expect(roll(E("pg_spez"))).rejects.toThrow(PGLITE);
    await expect(roll(E("pg_pfad"))).rejects.toThrow(PGLITE);
  });
  it("build({ write:false }) → même refus ; neutre passe", async () => {
    const { build } = await import("rolldown");
    await expect(build({ input: E("paie"), write: false, logLevel: "silent" })).rejects.toThrow(PAIE);
    const o = await build({ input: E("neutral"), write: false, logLevel: "silent" });
    expect(o.output[0].code).toContain("neutral-marke");
  });
  it("chargé par require() (CJS) → même enveloppe, même refus", async () => {
    const r = createRequire(path.join(process.cwd(), "x.cjs"))("rolldown");
    const b = await r.rolldown({ input: E("paie"), logLevel: "silent" });
    try { await expect(b.generate({ format: "esm" })).rejects.toThrow(PAIE); } finally { await b.close(); }
  });
  it("un greffon de l'appelant reste APRÈS la garde (il ne la court-circuite pas)", async () => {
    const { rolldown } = await import("rolldown");
    const vorbei = { name: "vorbei", resolveId(s) { return /lohn/.test(s) ? path.join(T, "src/lib/lohn.js") : null; } };
    const b = await rolldown({ input: E("paie"), plugins: [vorbei], logLevel: "silent" });
    try { await expect(b.generate({ format: "esm" })).rejects.toThrow(PAIE); } finally { await b.close(); }
  });
});

describe("vite build (configFile:false) — greffon pre ET rolldown enveloppé", () => {
  const vb = async (input) => { const { build } = await import("vite"); return build({ configFile: false, root: T, logLevel: "silent", build: { write: false, minify: false, rolldownOptions: { input } } }); };
  it("entrée neutre → passe, lue par Node fs", async () => {
    const o = await vb(E("neutral"));
    const out = Array.isArray(o) ? o[0] : o;
    expect(out.output.some((c) => c.type === "chunk" && /neutral-marke/.test(c.code))).toBe(true);
    expect(gelesen("src/neutral.js")).toBe(true);
  });
  it("import de paie → REFUS", async () => { await expect(vb(E("paie"))).rejects.toThrow(PAIE); });
  it("« lohn » au milieu → REFUS", async () => { await expect(vb(E("milieu"))).rejects.toThrow(PAIE); });
  it("PGlite → REFUS", async () => { await expect(vb(E("pg_spez"))).rejects.toThrow(PGLITE); });
});

describe("esbuild (Go) — build, context, buildSync", () => {
  const da = wo("esbuild");
  it(da ? "esbuild présent (NATIF_PAKETE) : build neutre passe, lu par Node fs ; paie, milieu, PGlite REFUSÉS" : "esbuild ABSENT du dépôt : rien ne peut le charger ici", async () => {
    if (!da) { expect(wo("esbuild")).toBe(null); return; }
    const esb = await laden("esbuild");
    const b = (e) => esb.build({ entryPoints: [e], bundle: true, write: false, format: "esm", logLevel: "silent" });
    const o = await b(E("neutral"));
    expect(o.outputFiles[0].text).toContain("neutral-marke");
    expect(gelesen("src/neutral.js")).toBe(true);
    await expect(b(E("paie"))).rejects.toThrow(PAIE);
    await expect(b(E("milieu"))).rejects.toThrow(PAIE);
    await expect(b(E("pg_spez"))).rejects.toThrow(PGLITE);
    await expect(b(E("pg_pfad"))).rejects.toThrow(PGLITE);
  });
  it(da ? "esbuild.context(...).rebuild() → REFUS de la paie" : "esbuild ABSENT : context non chargeable", async () => {
    if (!da) { expect(wo("esbuild")).toBe(null); return; }
    const esb = await laden("esbuild");
    const ctx = await esb.context({ entryPoints: [E("paie")], bundle: true, write: false, logLevel: "silent" });
    try { await expect(ctx.rebuild()).rejects.toThrow(PAIE); } finally { await ctx.dispose(); }
  });
  it(da ? "esbuild.buildSync → REFUSÉ toujours (même neutre) ; require() idem" : "esbuild ABSENT : buildSync non chargeable", async () => {
    if (!da) { expect(wo("esbuild")).toBe(null); return; }
    const esb = await laden("esbuild");
    expect(() => esb.buildSync({ entryPoints: [E("neutral")], bundle: true, write: false })).toThrow(/buildSync refusé/);
    const r = reqP("esbuild");
    expect(() => r.buildSync({ entryPoints: [E("neutral")], write: false })).toThrow(/buildSync refusé/);
    await expect(r.build({ entryPoints: [E("paie")], bundle: true, write: false, logLevel: "silent" })).rejects.toThrow(PAIE);
  });
});

describe("rollup", () => {
  const da = wo("rollup");
  it(da ? "rollup présent (NATIF_PAKETE) : neutre passe ; paie, milieu, PGlite REFUSÉS ; require() idem" : "rollup ABSENT du dépôt : rien ne peut le charger ici", async () => {
    if (!da) { expect(wo("rollup")).toBe(null); return; }
    const { rollup } = await laden("rollup");
    const r = async (input) => { const b = await rollup({ input, logLevel: "silent", onwarn() {} }); try { return await b.generate({ format: "es" }); } finally { await b.close(); } };
    expect((await r(E("neutral"))).output[0].code).toContain("neutral-marke");
    expect(gelesen("src/neutral.js")).toBe(true);
    await expect(r(E("paie"))).rejects.toThrow(PAIE);
    await expect(r(E("milieu"))).rejects.toThrow(PAIE);
    await expect(r(E("pg_spez"))).rejects.toThrow(PGLITE);
    await expect(reqP("rollup").rollup({ input: E("paie"), onwarn() {} })).rejects.toThrow(PAIE);
  });
});
