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
import cp from "node:child_process";
import crypto from "node:crypto";
import vm from "node:vm";

const T = fs.mkdtempSync(path.join(os.tmpdir(), "natif-garde-"));
const LESEN = path.join(T, "lesen.ndjson");
process.env.BANK_WACHE_NATIF_LESEN = LESEN;
const PG = ["node_modules", "@electric-sql", "pglite"];
const MARKE = `MARKE_${crypto.randomBytes(8).toString("hex")}`;   // marqueur synthétique : ne doit JAMAIS sortir
const DATEIEN = {
  "src/neutral.js": 'export const neutral = "neutral-marke";\n',
  "src/lib/lohn.js": "export const a = 1;\n",                 // chemin de paie (istPaie) — contenu banal
  "src/a/bLohnC.js": "export const b = 1;\n",                  // « lohn » au milieu du nom
  "src/e_neutral.js": 'import { neutral } from "./neutral.js";\nglobalThis.__natifGarde = neutral;\nexport default neutral;\n',
  "src/e_paie.js": 'import { a } from "./lib/lohn.js";\nexport default a;\n',
  "src/e_milieu.js": 'import { b } from "./a/bLohnC.js";\nexport default b;\n',
  "src/a/xLohnY.svg": `<svg xmlns="http://www.w3.org/2000/svg"><text>${MARKE}</text></svg>\n`,
  "src/e_asset.js": 'const u = new URL("./a/xLohnY.svg", import.meta.url);\nglobalThis.__u = u.href;\nexport default 1;\n',
  "scan/index.html": '<script type="module" src="/main.js"></script>\n',
  "scan/main.js": 'import { a } from "./xLohnA.js";\nconsole.log(a);\n',
  "scan/xLohnA.js": "export const a = 1;\n",
  "src/e_pg_spez.js": 'import x from "@electric-sql/pglite";\nexport default x;\n',
  "src/e_pg_pfad.js": 'import x from "../node_modules/@electric-sql/pglite/index.js";\nexport default x;\n',
  [`${PG.join("/")}/package.json`]: '{"name":"@electric-sql/pglite","version":"0.0.0","main":"index.js","type":"module"}\n',
  [`${PG.join("/")}/index.js`]: "export default 1;\n",
  "node_modules/esbuild/bin/esbuild": "synthetique\n",                 // R6 : binaires natifs SYNTHÉTIQUES (nom seul jugé)
  "node_modules/@esbuild/linux-x64/bin/esbuild": "synthetique\n",
};
for (const [rel, text] of Object.entries(DATEIEN)) { const p = path.join(T, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); }
const E = (n) => path.join(T, "src", `e_${n}.js`);

afterAll(() => {
  const dirs = new Set();
  for (const rel of [...Object.keys(DATEIEN), "lesen.ndjson", "r1-out.js", "neutre-lien", "kopie-bin"]) {   // R7 : r1-out.js aussi
    try { fs.unlinkSync(path.join(T, rel)); } catch { /* déjà absent */ }
    for (let d = path.dirname(rel); d !== "."; d = path.dirname(d)) dirs.add(d);
  }
  for (const d of [...dirs].sort((a, b) => b.length - a.length)) try { fs.rmdirSync(path.join(T, d)); } catch { /* non vide ou absent */ }
  try { fs.rmSync(path.join(T, "vite-cache"), { recursive: true, force: true }); } catch { /* absent */ }   // R8 : le cache vite du banc, dossier PROPRE (jamais T entier : faux pglite)
  for (const d of ["kopie-dir", "scan", "dist", ""]) try { fs.rmdirSync(path.join(T, d)); } catch { /* non vide ou absent */ }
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
  it("R4 : asset new URL(« …xLohnY.svg ») — le build ÉCHOUE ou le refus est au journal ; le marqueur ne sort jamais", async () => {
    let out = null; let fehler = null;
    try { const o = await vb(E("asset")); out = Array.isArray(o) ? o[0] : o; } catch (e) { fehler = e; }
    expect((fehler && PAIE.test(String(fehler.message))) || imJournal("src/a/xLohnY.svg")).toBe(true);
    if (out) for (const c of out.output) expect(String(c.type === "chunk" ? c.code : Buffer.from(c.source || "").toString())).not.toContain(MARKE);
  });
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

describe("R2 — esbuild : un greffon de l'appelant rend un contenu pour un chemin « lohn » sans rien lire : SEUL vor refuse", () => {
  const da = wo("esbuild");
  it(da ? "esbuild présent : REFUS, marqueur absent" : "esbuild ABSENT du dépôt : rien ne peut le charger ici", async () => {
    if (!da) { expect(wo("esbuild")).toBe(null); return; }
    const esb = await laden("esbuild");
    const vorbei = { name: "vorbei", setup(b) {
      b.onResolve({ filter: /lohn/ }, () => ({ path: "/virtuel/lib/lohn.js", namespace: "vorbei" }));
      b.onLoad({ filter: /.*/, namespace: "vorbei" }, () => ({ contents: `export const a = "${MARKE}";`, loader: "js" }));
    } };
    let o = null; let fehler = null;
    try { o = await esb.build({ entryPoints: [E("paie")], bundle: true, write: false, logLevel: "silent", plugins: [vorbei] }); } catch (e) { fehler = e; }
    expect(fehler && PAIE.test(String(fehler.message))).toBe(true);
    expect(o).toBe(null);
  });
});

describe("D4 — serveur vite : le scan des dépendances (rolldown/experimental scan) est REFUSÉ ; noDiscovery + entries [] → pas de scan", () => {
  const server = async (od) => { const { createServer } = await import("vite"); return createServer({ configFile: false, root: path.join(T, "scan"), logLevel: "silent", cacheDir: path.join(T, "vite-cache"), server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: od }); };   // R8 : cacheDir propre
  const scanRefus = () => journal().filter((z) => z.art === "natif-experimental" && z.pid === process.pid).length;
  it("avec découverte (entries index.html) : refus « rolldown/experimental.scan » au journal, xLohnA jamais lu", async () => {
    const n0 = scanRefus();
    const s = await server({ entries: ["index.html"] });
    for (let i = 0; i < 100 && scanRefus() === n0; i++) await new Promise((r) => setTimeout(r, 100));
    await s.close();
    expect(scanRefus()).toBeGreaterThan(n0);
    expect(imJournal("scan/xLohnA.js")).toBe(false);   // ni lu par Node (aucun refus de lecture), ni par le scan natif (refusé avant)
    expect(fs.existsSync(path.join(T, "scan/.vite"))).toBe(false);   // R8 : rien laissé sous la racine du serveur
  }, 30000);
  it("noDiscovery: true + entries: [] : aucun scan, 0 refus", async () => {
    const n0 = journal().filter((z) => z.pid === process.pid).length;
    const s = await server({ noDiscovery: true, entries: [] });
    await new Promise((r) => setTimeout(r, 1500));
    await s.close();
    expect(journal().filter((z) => z.pid === process.pid).length).toBe(n0);
  }, 30000);
});

describe("R1 — formes natives que l'enveloppe ne garde pas : REFUS (marqueur absent, refus au journal)", () => {
  const OUT = path.join(T, "r1-out.js");
  const ROLLDOWN_CLI = path.join(process.cwd(), "node_modules/rolldown/bin/cli.mjs");
  it("CLI rolldown lancé par un fils (node bin/cli.mjs) → REFUS, rien d'écrit", () => {
    expect(() => cp.spawnSync(process.execPath, [ROLLDOWN_CLI, E("neutral"), "--file", OUT])).toThrow(/CLI rolldown/);
    expect(() => cp.execSync(`npx rolldown ${E("neutral")} --file ${OUT}`)).toThrow(/CLI rolldown/);
    expect(fs.existsSync(OUT)).toBe(false);
    expect(journal().some((z) => z.art === "natif-kind" && z.pid === process.pid)).toBe(true);
  });
  it("CLI rolldown importé (dist/cli.mjs) → REFUS à la résolution", async () => {
    await expect(import(pathToFileURL(path.join(process.cwd(), "node_modules/rolldown/dist/cli.mjs")).href)).rejects.toThrow(/CLI natif/);
  });
  it("rolldown/experimental : scan et dev REFUSÉS (le reste du module passe)", async () => {
    const x = await import("rolldown/experimental");
    expect(() => x.scan({ input: E("neutral") })).toThrow(/scan/);
    expect(() => x.dev({ input: E("neutral") })).toThrow(/dev/);
    expect(typeof x.viteJsonPlugin).toBe("function");
  });
  it("@rolldown/binding-* importé hors de rolldown → REFUS", async () => {
    await expect(import("@rolldown/binding-linux-x64-gnu")).rejects.toThrow(/binding natif/);
  });
  it("binaire esbuild / CLI rollup par un fils → REFUS (même absent du dépôt : le refus précède le lancement)", () => {
    const bin = wo("esbuild") ? path.join(path.dirname(path.dirname(wo("esbuild"))), "..", "@esbuild/linux-x64/bin/esbuild") : "esbuild";
    expect(() => cp.spawnSync(bin, [E("neutral"), "--bundle", `--outfile=${OUT}`])).toThrow(/binaire esbuild/);
    expect(() => cp.execSync(`npx esbuild ${E("neutral")} --bundle --outfile=${OUT}`)).toThrow(/binaire esbuild/);
    expect(() => cp.execFileSync(path.join(PAKETE, "node_modules/.bin/esbuild"), ["--version"])).toThrow(/binaire esbuild/);
    expect(() => cp.execSync("npx rollup -v")).toThrow(/CLI rollup/);
    expect(fs.existsSync(OUT)).toBe(false);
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

describe("K-REVUE-3 D6 — commande en CHAÎNE (exec, shell: true, sh -c) : l'outil en position de mot → REFUS", () => {
  it("execSync, spawnSync(sh -c), spawnSync({ shell: true }), chemin .bin → REFUS ; un nom voisin (esbuild-wasm, @rollup/…) passe", () => {
    expect(() => cp.execSync("echo x; esbuild --version")).toThrow(/esbuild \(commande en chaîne\)/);
    expect(() => cp.execSync("FOO=1 node_modules/.bin/rolldown -v")).toThrow(/rolldown|CLI rolldown/);
    expect(() => cp.spawnSync("sh", ["-c", "true && rollup -v"])).toThrow(/rollup \(commande en chaîne\)/);
    expect(() => cp.spawnSync("bash", ["-lc", "(esbuild x)"])).toThrow(/esbuild \(commande en chaîne\)/);
    expect(() => cp.spawnSync("true; rolldown x", { shell: true })).toThrow(/rolldown \(commande en chaîne\)/);
    expect(() => cp.execFileSync("x", ["esbuild"], { shell: true })).toThrow(/esbuild \(commande en chaîne\)/);
    expect(String(cp.execSync("echo esbuild-wasm @rollup/plugin-x vite-plugin-esbuild"))).toMatch(/esbuild-wasm/);
    expect(String(cp.execFileSync("echo", ["esbuild"]))).toMatch(/esbuild/);   // forme fichier SANS shell : un argument n'est pas une commande
  });
});

describe("K-REVUE-3 D7 — service esbuild : chemin RÉEL de lib/main.js enveloppé ET args exacts, sinon REFUS", () => {
  const da = wo("esbuild");
  (da ? it : it.skip)(da ? "build neutre passe (service admis) ; appelant forgé (vm, faux main.js) / autres args / autre version → REFUS" : "NON PROUVÉ (paquet absent)", async () => {
    const esb = await laden("esbuild");
    const r = await esb.build({ entryPoints: [E("neutral")], bundle: true, write: false, format: "esm" });
    expect(r.outputFiles.length).toBe(1);
    const bin = path.join(path.dirname(path.dirname(da)), "..", "@esbuild/linux-x64/bin/esbuild");
    const als = (fname, args) => vm.runInThisContext("(cp, b, a) => cp.spawnSync(b, a)", { filename: fname })(cp, bin, args);
    expect(() => als(path.join(T, "node_modules/esbuild/lib/main.js"), [`--service=${esb.version}`, "--ping"])).toThrow(/binaire esbuild/);
    const main = fs.realpathSync(path.join(path.dirname(da), "main.js"));
    expect(() => als(main, ["--version"])).toThrow(/binaire esbuild/);
    expect(() => als(main, ["--service=0.0.1", "--ping"])).toThrow(/binaire esbuild/);
    expect(() => als(main, [`--service=${esb.version}`, "--ping", "x"])).toThrow(/binaire esbuild/);
  }, 30000);
});

describe("K-REVUE-3 R6 — le binaire natif ne se lit ni ne se copie (nom, puis chemin réel d'un lien)", () => {
  it("readFileSync / copyFileSync / cpSync / lien neutre → REFUS natif-binaire-lecture", () => {
    for (const rel of ["node_modules/esbuild/bin/esbuild", "node_modules/@esbuild/linux-x64/bin/esbuild"]) {
      const p = path.join(T, rel);
      expect(() => fs.readFileSync(p)).toThrow(/binaire natif/);
      expect(() => fs.copyFileSync(p, path.join(T, "kopie-bin"))).toThrow(/binaire natif/);
      expect(() => fs.cpSync(path.dirname(p), path.join(T, "kopie-dir"), { recursive: true })).toThrow(/binaire natif/);
      expect(fs.existsSync(path.join(T, "kopie-dir/esbuild"))).toBe(false);
    }
    fs.symlinkSync(path.join(T, "node_modules/esbuild/bin/esbuild"), path.join(T, "neutre-lien"));
    expect(() => fs.readFileSync(path.join(T, "neutre-lien"))).toThrow(/binaire natif/);
    expect(fs.existsSync(path.join(T, "kopie-bin"))).toBe(false);
    expect(journal().filter((z) => z.art === "natif-binaire-lecture" && z.pid === process.pid).length).toBeGreaterThanOrEqual(7);
  });
});
