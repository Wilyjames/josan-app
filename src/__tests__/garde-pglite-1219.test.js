// c3/garde-pglite-1219 (ordre n°46 COORD2) — la garde COMMUNE refuse tout chargement de PGlite dans un banc :
//   (1) à la RÉSOLUTION (plugin vite/vitest + hook Node module.registerHooks, fil principal, workers, fils) ;
//   (2) à la LECTURE / OUVERTURE de tout chemin sous node_modules/@electric-sql/pglite.
// Chaque refus : « garde : PGlite refusé (n°46) » + ligne de journal (spécifieur ou chemin + pile ; jamais de contenu).
// Ce banc ne CHARGE pas PGlite : il prouve le refus. Le nom du paquet n'y figure qu'en chaîne de contre-épreuve (déclaré).
// Les lectures refusées se font dans des processus fils (sinon le setup de la suite compterait le refus VOULU comme une tentative).
import { describe, it, expect, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { istPgliteSpez, istPglitePfad, PGLITE_SPEC, istPaie, istPaieStrikt, OHNE_AUSNAHMEN } from "../../scripts/paie-garde.mjs";
import { unterWache } from "./_unter-wache-1221.js";   // C2-ROUGES-SUITE (21.12) : hors surveillant, le banc se relance sous lui
const blk = unterWache({ wache: "scripts/bank-wache.mjs", datei: import.meta.url, mindestens: 6 });

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const WACHE = path.join(WURZEL, "scripts/paie-garde.wache.mjs");
const PAKET = ["@electric-sql", "pglite"].join("/");   // jamais écrit en dur dans un import statique : vite l'analyserait au chargement du banc
const node = (args, cwd = WURZEL) => { try { return { rc: 0, out: execFileSync(process.execPath, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, NODE_OPTIONS: "" } }) }; } catch (e) { return { rc: e.status, out: String(e.stdout) + String(e.stderr) }; } };
const REFUS = /garde : PGlite refusé \(n°46\)/;
// dossiers temporaires créés par CE banc, effacés en fin de banc (garde : basename « garde-pglite-* » et parent = os.tmpdir() ; aucun nom « lohn »)
const ERSTELLT = [];   // { d, dateien: [], ordner: [] } — tout ce que le banc crée est NOTÉ ; l'effacement ne LISTE jamais un dossier
const tmp = () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), "garde-pglite-")); ERSTELLT.push({ d, dateien: [], ordner: [] }); return d; };
const eintrag = (d) => ERSTELLT.find((e) => e.d === d);
/** Crée rel (et ses dossiers, un par un) sous d, en notant chaque dossier et le fichier créés. */
const datei = (d, rel, txt) => {
  const e = eintrag(d); const teile = rel.split("/"); let cur = d;
  for (const t of teile.slice(0, -1)) { cur = path.join(cur, t); if (!fs.existsSync(cur)) { fs.mkdirSync(cur); e.ordner.push(cur); } }
  const f = path.join(d, rel); fs.writeFileSync(f, txt); e.dateien.push(f); return f;
};
const lienSetzen = (d, ziel, name) => { const f = path.join(d, name); fs.symlinkSync(ziel, f); eintrag(d).dateien.push(f); return f; };
// K-REVUE-3 D1 : effacement SANS listage (une wache qui refuse readdir/opendir sur un chemin PGlite ne doit rien voir) :
// unlinkSync des fichiers notés, puis rmdirSync NON récursif des dossiers notés en remontant, puis d. Dossier non vide → erreur (bruyant).
afterAll(() => {
  for (const { d, dateien, ordner } of ERSTELLT.splice(0)) {
    if (!(path.basename(d).startsWith("garde-pglite-") && path.dirname(d) === os.tmpdir() && !/lohn/i.test(d))) throw new Error(`effacement refusé (garde) : ${d}`);
    for (const f of dateien) fs.unlinkSync(f);
    for (const o of [...ordner].reverse()) fs.rmdirSync(o);
    fs.rmdirSync(d);
  }
});


blk("n°46 : PGlite refusé par la garde commune", () => {
  it("reconnaissance par le nom : spécifieurs et chemins (rien d'autre n'est pris)", () => {
    for (const s of [PAKET, `${PAKET}/template`, `${PAKET}/worker`, "@ELECTRIC-SQL/PGLITE"]) expect(istPgliteSpez(s), s).toBe(true);
    for (const p of [`/x/node_modules/${PAKET}/dist/postgres.wasm`, `node_modules/${PAKET}/package.json`, `file:///x/node_modules/${PAKET}/dist/index.js`,
      new URL(`file:///x/node_modules/${PAKET}/dist/index.js`), `file:///x/node_modules/%40electric-sql/pglite/dist/postgres.data`, `C:\\x\\node_modules\\${PAKET.replace("/", "\\")}\\a.wasm`])
      expect(istPglitePfad(p), String(p)).toBe(true);
    for (const s of ["@electric-sql/pglite-tools", "pglite", "@electric-sql/other", "node:fs", "src/lib/roles.js", "/x/node_modules/@electric-sql/pglitex/a.js"]) {
      expect(istPgliteSpez(s), s).toBe(false);
    }
    expect(PGLITE_SPEC.test("@electric-sql/pglite/live")).toBe(true);
    // rien de relâché : la paie et les 2 exceptions exactes restent comme avant
    expect(istPaie("src/a/bLohnC.js")).toBe(true);
    expect(istPaieStrikt(path.join(WURZEL, OHNE_AUSNAHMEN[0]))).toBe(false);
    expect(istPaieStrikt("/tmp/autre/" + OHNE_AUSNAHMEN[0])).toBe(true);
  });

  it("(1) import dynamique dans le banc → rejeté par la garde (paquet et sous-chemin)", async () => {
    await expect(import(/* @vite-ignore */ PAKET)).rejects.toThrow(REFUS);
    await expect(import(/* @vite-ignore */ `${PAKET}/template`)).rejects.toThrow(REFUS);
  });

  it("(1) SEULE : résolution sans aucune lecture — import.meta.resolve (fil, worker) et resolveId du plugin vite → refusés", async () => {
    // la couche (2) bloque aussi le chargement ; ces contre-épreuves n'ouvrent rien : elles isolent la RÉSOLUTION.
    const r = node(["--import", WACHE, "--input-type=module", "-e", `import.meta.resolve(${JSON.stringify(PAKET)});`]);
    expect(r.rc).not.toBe(0); expect(r.out).toMatch(REFUS);
    const r2 = node(["--import", WACHE, "--input-type=module", "-e", `import.meta.resolve(${JSON.stringify(`${PAKET}/template`)});`]);
    expect(r2.rc).not.toBe(0); expect(r2.out).toMatch(REFUS);
    const ok = node(["--import", WACHE, "--input-type=module", "-e", `if (!import.meta.resolve("vitest").startsWith("file:")) process.exit(3);`]);
    expect(ok.rc, ok.out).toBe(0);   // témoin : une résolution neutre passe
    const { paieBouchonVite } = await import(/* @vite-ignore */ "../../scripts/paie-garde.vite.mjs");
    const pl = paieBouchonVite({ wurzel: WURZEL });
    const ctx = (id) => ({ resolve: async () => ({ id, external: false }) });
    await expect(pl.resolveId.call(ctx("/x/a.js"), PAKET, "/x/b.js", {})).rejects.toThrow(REFUS);   // spécifieur
    await expect(pl.resolveId.call(ctx("/x/a.js"), `${PAKET}/worker`, undefined, {})).rejects.toThrow(REFUS);   // même sans importeur
    await expect(pl.resolveId.call(ctx(`/x/node_modules/${PAKET}/dist/index.js`), "./alias", "/x/b.js", {})).rejects.toThrow(REFUS);   // résolu sous le paquet
    expect(await pl.resolveId.call(ctx("/x/neutre.js"), "./neutre", "/x/b.js", {})).toBe(null);   // témoin
  });

  it("témoin : un import neutre passe (builtin et module du dépôt)", async () => {
    const p = await import(/* @vite-ignore */ "node:path");
    expect(typeof p.join).toBe("function");
    const g = await import(/* @vite-ignore */ "../../scripts/paie-garde.mjs");
    expect(typeof g.istPaie).toBe("function");
  });

  it("(1) fils sous la wache COMMUNE : import ESM, require CJS et worker → rc≠0 avec le message ; témoin neutre rc 0", () => {
    const esm = node(["--import", WACHE, "--input-type=module", "-e", `await import(${JSON.stringify(PAKET)});`]);
    expect(esm.rc).not.toBe(0); expect(esm.out).toMatch(REFUS);
    const cjs = node(["--import", WACHE, "-e", `require(${JSON.stringify(PAKET)})`]);
    expect(cjs.rc).not.toBe(0); expect(cjs.out).toMatch(REFUS);
    const wk = node(["--import", WACHE, "-e", `const { Worker } = require("node:worker_threads"); const w = new Worker(${JSON.stringify(`import(${JSON.stringify(PAKET)}).then(() => process.exit(0), (e) => { console.error(String(e.message)); process.exit(7); });`)}, { eval: true }); w.on("exit", (c) => process.exit(c));`]);
    expect(wk.rc).toBe(7); expect(wk.out).toMatch(REFUS);
    const neutre = node(["--import", WACHE, "--input-type=module", "-e", `const p = await import("node:path"); if (typeof p.join !== "function") process.exit(3);`]);
    expect(neutre.rc, neutre.out).toBe(0);
  });

  it("(2) lecture / ouverture directe sous node_modules/@electric-sql/pglite → refusée AVANT ouverture (fils, wache commune)", () => {
    const echt = path.join(WURZEL, "node_modules", PAKET, "package.json");
    const d = tmp();
    const fiktiv = datei(d, `node_modules/${PAKET}/dist/postgres.wasm`, "FICTIF\n");
    for (const p of [echt, fiktiv]) {
      for (const code of [`require("node:fs").readFileSync(${JSON.stringify(p)})`, `require("node:fs").openSync(${JSON.stringify(p)}, "r")`,
        `require("node:fs").readFileSync(new URL(${JSON.stringify(pathToFileURL(p).href)}))`]) {
        const r = node(["--import", WACHE, "-e", code]);
        expect(r.rc, code).not.toBe(0); expect(r.out, code).toMatch(REFUS); expect(r.out).not.toMatch(/ENOENT/);
      }
      const pr = node(["--import", WACHE, "--input-type=module", "-e", `import fs from "node:fs"; await fs.promises.readFile(${JSON.stringify(p)});`]);
      expect(pr.rc).not.toBe(0); expect(pr.out).toMatch(REFUS);
    }
    // durcissement K-REVUE-3 — niveau (2) SEUL (lecture directe, aucun import) : LIEN symbolique vers le paquet, et chemin RELATIF
    // avec cwd = node_modules/@electric-sql ; refusés avant ouverture (pas de ENOENT).
    const lien = lienSetzen(d, echt, "lien");
    expect(istPglitePfad(lien)).toBe(true);
    for (const code of [`require("node:fs").readFileSync(${JSON.stringify(lien)})`, `require("node:fs").openSync(${JSON.stringify(lien)}, "r")`]) {
      const r = node(["--import", WACHE, "-e", code]);
      expect(r.rc, code).not.toBe(0); expect(r.out, code).toMatch(REFUS);
    }
    const nmEs = path.join(WURZEL, "node_modules", "@electric-sql");
    // « pglite/absent-…wasm » n'existe pas : realpath échoue, seul path.resolve(cwd) le reconnaît → refus (garde), pas ENOENT
    for (const code of [`require("node:fs").readFileSync("pglite/package.json")`, `require("node:fs").openSync("./pglite/package.json", "r")`, `require("node:fs").readFileSync("pglite/absent-garde-1219.wasm")`]) {
      const r = node(["--import", WACHE, "-e", code], nmEs);
      expect(r.rc, code).not.toBe(0); expect(r.out, code).toMatch(REFUS); expect(r.out).not.toMatch(/ENOENT/);
    }
    const neutre = datei(d, "neutre.txt", "N\n");
    expect(node(["--import", WACHE, "-e", `require("node:fs").readFileSync(${JSON.stringify(neutre)})`]).rc).toBe(0);   // témoin
  });
});
