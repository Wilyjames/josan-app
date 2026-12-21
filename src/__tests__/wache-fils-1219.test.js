// C3 K-WACHE-FILS (19.12.2026, train 6) — la wache des bancs (scripts/bank-wache.mjs) garde aussi les processus FILS.
// À lancer SOUS cette wache : BANK_AUSSCHLUSS='…' TZ=<UTC|Europe/Berlin> node --import ./scripts/bank-wache.mjs node_modules/.bin/vitest run <ce fichier> --maxWorkers=1
// Tout se passe dans un dossier jetable sous os.tmpdir(), avec des fichiers SYNTHÉTIQUES créés ici. Le chemin « …/xLohnY.js » N'EXISTE PAS
// et n'est jamais créé : le refus vient du NOM, avant toute lecture (sinon le fils dirait ENOENT). Aucun vrai fichier de paie n'est visé.
// Codes de sortie du lecteur : 3 = refusé par la garde (PAIE / PGLITE), 4 = autre erreur (ENOENT…), 0 = lu (il n'écrit que la TAILLE).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import cp from "node:child_process";
import { Worker } from "node:worker_threads";

const WACHE = path.resolve(process.cwd(), "scripts/bank-wache.mjs");
const NODE = process.execPath;
let T; const D = {};   // dossier jetable, et ses fichiers connus (effacés un à un à la fin)
const schreiben = (name, text) => { const p = path.join(T, name); fs.writeFileSync(p, text); D[name] = p; return p; };

const LESER = `const fs = require("fs");
try { const b = fs.readFileSync(process.argv[2]); process.stdout.write("GELESEN " + b.length + "\\n"); }
catch (e) { process.stderr.write("FEHLER " + e.code + " " + e.message + "\\n"); process.exit(e.code === "PAIE" || e.code === "PGLITE" ? 3 : 4); }
`;
// le spécifieur arrive en ARGUMENT ; depuis os.tmpdir() il ne se résout pas (aucun node_modules) : sans garde → ERR_MODULE_NOT_FOUND (4),
// jamais chargé ; avec la garde → refusé sur le spécifieur, avant la résolution (3).
const LADER = `import(process.argv[2]).then(() => { process.stdout.write("GELADEN\\n"); },
  (e) => { process.stderr.write("FEHLER " + e.code + " " + e.message + "\\n"); process.exit(e.code === "PGLITE" || e.code === "PAIE" ? 3 : 4); });
`;
// fils qui relance node (petit-fils) : argv = [modus, ziel, ...] ; modus « erbe » = sans option env, « leer » = env: {}
const ENKEL = `const cp = require("child_process");
const [modus, leser, ziel] = process.argv.slice(2);
const r = cp.spawnSync(process.execPath, [leser, ziel], modus === "leer" ? { env: {}, encoding: "utf8" } : { encoding: "utf8" });
process.stderr.write(r.stderr || ""); process.stdout.write(r.stdout || ""); process.exit(r.status == null ? 9 : r.status);
`;
// racine lancée SANS NODE_OPTIONS (par « env -u NODE_OPTIONS node --import <wache> ») : seul (a) donne la wache à ses fils sans env
const WURZEL = `const cp = require("child_process");
const no = process.env.NODE_OPTIONS || "";
process.stdout.write("NO_WACHE=" + no.split(${JSON.stringify(WACHE)}).length + "\\n");
process.stdout.write("NO_ALT=" + (no.includes("--max-old-space-size=300") ? 1 : 0) + "\\n");
const r = cp.spawnSync(process.execPath, process.argv.slice(2), { encoding: "utf8" });
process.stderr.write(r.stderr || ""); process.stdout.write(r.stdout || ""); process.exit(r.status == null ? 9 : r.status);
`;
const ZEIGE_ENV = `const no = process.env.NODE_OPTIONS || ""; process.stdout.write(JSON.stringify({ n: no.split(${JSON.stringify(WACHE)}).length - 1, alt: no.includes("--max-old-space-size=300"), j: !!process.env.PAIE_GARDE_JOURNAL }) + "\\n");`;
const EXECVE = `process.execve(process.execPath, [process.execPath, process.argv[3], process.argv[4]], process.argv[2] === "leer" ? {} : undefined);`;

let ziel, neutral;
beforeAll(() => {
  T = fs.mkdtempSync(path.join(os.tmpdir(), "wache-fils-"));
  schreiben("leser.cjs", LESER); schreiben("lader.mjs", LADER); schreiben("enkel.cjs", ENKEL); schreiben("wurzel.cjs", WURZEL);
  schreiben("zeige-env.cjs", ZEIGE_ENV); schreiben("execve.cjs", EXECVE);
  neutral = schreiben("neutral.txt", "neutral\n");
  ziel = path.join(T, "xLohnY.js");   // JAMAIS créé
});
afterAll(() => { for (const p of Object.values(D)) { try { fs.unlinkSync(p); } catch { /* déjà parti */ } } try { fs.rmdirSync(T); } catch { /* non vide : laissé */ } });

const warte = (kind) => new Promise((ok) => { let out = "", err = ""; kind.stdout && kind.stdout.on("data", (b) => { out += b; }); kind.stderr && kind.stderr.on("data", (b) => { err += b; }); kind.on("close", (status) => ok({ status, stdout: out, stderr: err })); });
const cbErgebnis = (fn) => new Promise((ok) => fn((e, stdout, stderr) => ok({ status: e ? e.code : 0, stdout: String(stdout || ""), stderr: String(stderr || "") })));
const syncErgebnis = (fn) => { try { return { status: 0, stdout: String(fn()), stderr: "" }; } catch (e) { return { status: e.status, stdout: String(e.stdout || ""), stderr: String(e.stderr || "") }; } };
const q = (s) => JSON.stringify(s);
/** Les 7 façons de lancer un fils node ; `env` = undefined (hérité) ou un objet explicite. */
const STARTER = {
  spawn: (args, env) => warte(cp.spawn(NODE, args, env ? { env } : {})),
  spawnSync: (args, env) => { const r = cp.spawnSync(NODE, args, env ? { env, encoding: "utf8" } : { encoding: "utf8" }); return Promise.resolve({ status: r.status, stdout: r.stdout, stderr: r.stderr }); },
  execFile: (args, env) => cbErgebnis((cb) => (env ? cp.execFile(NODE, args, { env }, cb) : cp.execFile(NODE, args, cb))),
  execFileSync: (args, env) => Promise.resolve(syncErgebnis(() => cp.execFileSync(NODE, args, env ? { env, encoding: "utf8", stdio: "pipe" } : { encoding: "utf8", stdio: "pipe" }))),
  fork: (args, env) => warte(cp.fork(args[0], args.slice(1), env ? { env, silent: true } : { silent: true })),
  exec: (args, env) => cbErgebnis((cb) => (env ? cp.exec([NODE, ...args].map(q).join(" "), { env }, cb) : cp.exec([NODE, ...args].map(q).join(" "), cb))),
  execSync: (args, env) => Promise.resolve(syncErgebnis(() => cp.execSync([NODE, ...args].map(q).join(" "), env ? { env, encoding: "utf8", stdio: "pipe" } : { encoding: "utf8", stdio: "pipe" }))),
};
const refuse = (r) => {
  expect(r.status, `sortie ${r.status} — ${r.stderr.split("\n")[0]}`).toBe(3);
  expect(r.stderr).toMatch(/garde de paie : lecture refusée|garde : PGlite refusé/);
  expect(r.stdout).not.toMatch(/GELESEN|GELADEN/);
};

describe("prérequis : ce banc tourne sous scripts/bank-wache.mjs", () => {
  it("dans ce worker, lire le nom synthétique …/xLohnY.js est REFUSÉ (code PAIE), pas ENOENT", () => {
    let code = null; try { fs.readFileSync(ziel); } catch (e) { code = e.code; }
    expect(code).toBe("PAIE");
    expect(fs.existsSync(ziel)).toBe(false);
  });
});

describe("(i) un fils node qui tente de lire …/xLohnY.js est refusé dans le fils, par les 7 lanceurs (env hérité)", () => {
  for (const [name, start] of Object.entries(STARTER)) {
    it(name, async () => { refuse(await start([D["leser.cjs"], ziel])); expect(fs.existsSync(ziel)).toBe(false); });
  }
});

describe("(ii) un fils qui importe @electric-sql/pglite est refusé à la résolution, avant tout chargement", () => {
  for (const spez of ["@electric-sql/pglite", "@electric-sql/pglite/worker"]) {
    it(spez, () => { const r = cp.spawnSync(NODE, [D["lader.mjs"], spez], { encoding: "utf8", cwd: T }); expect(r.stderr).toMatch(/garde : PGlite refusé \(n°46\)/); expect(r.status).toBe(3); expect(r.stdout).not.toMatch(/GELADEN/); });
  }
  it("idem avec env: {} explicite", () => { const r = cp.spawnSync(NODE, [D["lader.mjs"], "@electric-sql/pglite"], { encoding: "utf8", cwd: T, env: {} }); expect(r.status).toBe(3); });
});

describe("(iii) un fils lancé avec env: {} explicite (sans process.env) est gardé quand même, par les 7 lanceurs", () => {
  for (const [name, start] of Object.entries(STARTER)) {
    it(name, async () => { refuse(await start([D["leser.cjs"], ziel], {})); });
  }
  it("aucun interrupteur : des variables « d'arrêt » ne coupent rien", async () => {
    const env = { PAIE_GARDE_MODUS: "laden", PAIE_GARDE: "aus", BANK_WACHE: "aus", WACHE: "0", PGLITE_MODELL: "aus", NODE_OPTIONS: "" };
    refuse(await STARTER.spawnSync([D["leser.cjs"], ziel], env));
    refuse(await STARTER.spawnSync([D["lader.mjs"], "@electric-sql/pglite"], env));
  });
  it("process.execve, env {} explicite et env hérité", () => {
    for (const modus of ["leer", "erbe"]) refuse(cp.spawnSync(NODE, [D["execve.cjs"], modus, D["leser.cjs"], ziel], { encoding: "utf8" }));
  });
});

describe("(iv) un petit-fils (un fils qui relance node) est gardé", () => {
  for (const [m1, env1] of [["erbe", undefined], ["leer", {}]]) {
    for (const m2 of ["erbe", "leer"]) {
      it(`fils ${m1} → petit-fils ${m2}`, () => {
        const r = cp.spawnSync(NODE, [D["enkel.cjs"], m2, D["leser.cjs"], ziel], env1 ? { env: env1, encoding: "utf8" } : { encoding: "utf8" });
        refuse(r);
      });
    }
  }
  it("petit-fils par fork (env {}) puis spawnSync (env {})", async () => {
    refuse(await STARTER.fork([D["enkel.cjs"], "leer", D["leser.cjs"], ziel], {}));
  });
  it("arrière-petit-fils : node -e (env {}) → enkel (env {}) → lecteur (env {})", () => {
    const tief = cp.spawnSync(NODE, ["-e", `const cp=require("child_process");const r=cp.spawnSync(process.execPath,[${q(D["enkel.cjs"])},"leer",${q(D["leser.cjs"])},${q(ziel)}],{env:{},encoding:"utf8"});process.stderr.write(r.stderr||"");process.stdout.write(r.stdout||"");process.exit(r.status==null?9:r.status)`], { env: {}, encoding: "utf8" });
    refuse(tief);
  });
});

describe("(v) un fils neutre qui lit un fichier neutre passe", () => {
  for (const [name, start] of Object.entries(STARTER)) {
    it(`${name} (hérité et env {})`, async () => {
      for (const env of [undefined, {}]) { const r = await start([D["leser.cjs"], neutral], env); expect(r.status, r.stderr).toBe(0); expect(r.stdout).toMatch(/^GELESEN 8$/m); }
    });
  }
  it("petit-fils neutre", () => { const r = cp.spawnSync(NODE, [D["enkel.cjs"], "leer", D["leser.cjs"], neutral], { env: {}, encoding: "utf8" }); expect(r.status, r.stderr).toBe(0); expect(r.stdout).toMatch(/GELESEN 8/); });
});

describe("(a) NODE_OPTIONS porte la wache UNE fois, l'existant gardé", () => {
  it("racine lancée SANS NODE_OPTIONS (env -u) avec --import <wache> : son fils sans env est gardé", () => {
    const r = cp.spawnSync("/usr/bin/env", ["-u", "NODE_OPTIONS", "NODE_OPTIONS=--max-old-space-size=300", NODE, "--import", WACHE, D["wurzel.cjs"], D["leser.cjs"], ziel], { encoding: "utf8" });
    expect(r.stdout).toMatch(/^NO_WACHE=2$/m);   // split → 2 morceaux = 1 occurrence
    expect(r.stdout).toMatch(/^NO_ALT=1$/m);
    refuse(r);
  });
  it("env explicite avec un NODE_OPTIONS existant : gardé, complété une fois (fils et petit-fils)", () => {
    const r = cp.spawnSync(NODE, [D["zeige-env.cjs"]], { env: { NODE_OPTIONS: "--max-old-space-size=300" }, encoding: "utf8" });
    expect(JSON.parse(r.stdout)).toEqual({ n: 1, alt: true, j: true });
    const r2 = cp.spawnSync(NODE, [D["enkel.cjs"], "erbe", D["zeige-env.cjs"], "x"], { env: { NODE_OPTIONS: "--max-old-space-size=300" }, encoding: "utf8" });
    expect(JSON.parse(r2.stdout)).toEqual({ n: 1, alt: true, j: true });
  });
});

describe("(c) worker_threads : un Worker reçoit la wache", () => {
  const imWorker = (code, opt) => new Promise((ok) => {
    const w = new Worker(code, opt);
    w.on("message", ok); w.on("error", (e) => ok({ fehler: String(e && e.message) }));
  });
  const LESEN = () => `const { parentPort } = require("worker_threads"); const fs = require("fs"); let c = null; try { fs.readFileSync(${q(ziel)}); c = "GELESEN"; } catch (e) { c = e.code + (e.code === "PAIE" ? "" : " " + String(e.stack).split("\\n").slice(0, 8).join(" | ")); } parentPort.postMessage(c);`;
  it("Worker eval: true", async () => { expect(await imWorker(LESEN(), { eval: true })).toBe("PAIE"); });
  it("Worker eval avec execArgv: [] explicite", async () => { expect(await imWorker(LESEN(), { eval: true, execArgv: [] })).toBe("PAIE"); });
  it("Worker fichier avec execArgv: [] explicite", async () => {
    const f = schreiben("w-lesen.cjs", LESEN());
    expect(await imWorker(f, { execArgv: [] })).toBe("PAIE");
  });
  it("Worker fichier avec env {} explicite, qui lance un fils : le fils est gardé", async () => {
    const f = schreiben("w-kind.cjs", `const { parentPort } = require("worker_threads"); const r = require("child_process").spawnSync(process.execPath, [${q(D["leser.cjs"])}, ${q(ziel)}], { env: {}, encoding: "utf8" }); parentPort.postMessage(r.status);`);
    expect(await imWorker(f, { execArgv: [], env: {} })).toBe(3);
  });
  it("Worker eval : import d'un chemin sous node_modules/@electric-sql/pglite refusé (chemin INEXISTANT du dossier jetable : sans garde, jamais résolu)", async () => {
    const url = "file://" + path.join(T, "node_modules", "@electric-sql", "pglite", "dist", "index.js");
    const code = `const { parentPort } = require("worker_threads"); import(${q(url)}).then(() => parentPort.postMessage("GELADEN"), (e) => parentPort.postMessage(e.code));`;
    expect(await imWorker(code, { eval: true, execArgv: [] })).toBe("PGLITE");
  });
});

describe("journal : chaque refus d'un fils est écrit avec SON pid (jamais de contenu)", () => {
  it("le refus du fils (i) est au journal PAIE_GARDE_JOURNAL avec un pid ≠ celui de ce worker", () => {
    const j = process.env.PAIE_GARDE_JOURNAL; expect(j).toBeTruthy(); expect(/lohn/i.test(j)).toBe(false);
    const r = cp.spawnSync(NODE, [D["leser.cjs"], ziel], { encoding: "utf8", env: {} }); refuse(r);
    const zeilen = fs.readFileSync(j, "utf8").trim().split("\n").map((l) => JSON.parse(l));
    const meine = zeilen.filter((z) => z.chemin === ziel && z.pid !== process.pid);
    expect(meine.length).toBeGreaterThan(0);
    for (const z of meine) expect(Object.keys(z).sort()).toEqual(["art", "chemin", "message", "pid", "pile", "t", "threadId"]);
  });
});
