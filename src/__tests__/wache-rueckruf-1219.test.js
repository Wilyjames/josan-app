// ============================================================
//  K-NATIF-GARDE / K-TRAIN-5 (22:40Z) — la wache rend un refus PAR LE CALLBACK pour les API à callback (jamais de throw synchrone),
//  rejette pour les promesses, lève pour le sync. Le refus reste au journal, rien n'est listé ni lu.
//  Lancement : BANK_AUSSCHLUSS='…' PAIE_GARDE_JOURNAL=<journal> TZ=<UTC|Europe/Berlin> node --import ./scripts/bank-wache.mjs \
//              node_modules/.bin/vitest run src/__tests__/wache-rueckruf-1219.test.js --maxWorkers=1
//  Arbre SYNTHÉTIQUE (os.tmpdir()), contenu banal ; effacé par entrées connues (unlink, rmdir non récursif), jamais par listage.
// ============================================================
import { describe, it, expect, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fdir } from "fdir";
import { glob } from "tinyglobby";
import cp from "node:child_process";

const T = fs.mkdtempSync(path.join(os.tmpdir(), "wache-rueckruf-"));
const DATEIEN = ["a/xLohnY/f.txt", "b/ok.txt", "lohn/x.txt", "c/lohn.txt"];
for (const rel of DATEIEN) { const p = path.join(T, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, "banal\n"); }
const LOHN_DIR = path.join(T, "lohn");
afterAll(() => {
  for (const rel of DATEIEN) try { fs.unlinkSync(path.join(T, rel)); } catch { /* absent */ }
  for (const d of ["a/xLohnY", "a", "b", "lohn", "c", ""]) try { fs.rmdirSync(path.join(T, d)); } catch { /* non vide */ }
});
const journal = () => { const j = process.env.PAIE_GARDE_JOURNAL; return j && fs.existsSync(j) ? fs.readFileSync(j, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []; };
const refusPour = (ende) => journal().filter((z) => z.pid === process.pid && typeof z.chemin === "string" && z.chemin.replace(/\/+$/, "").endsWith(ende)).length;   // fdir passe « …/xLohnY/ »
const PAIE = /garde de paie/;

describe("(a) API à callback : l'erreur arrive au callback, aucun throw synchrone", () => {
  it("fs.readdir(dossier « lohn », cb)", async () => {
    const n0 = refusPour("/lohn");
    let geworfen = null;
    const err = await new Promise((res) => { try { fs.readdir(LOHN_DIR, (e) => res(e)); } catch (e) { geworfen = e; res(null); } });
    expect(geworfen).toBe(null);
    expect(err && PAIE.test(err.message)).toBe(true);
    expect(refusPour("/lohn")).toBe(n0 + 1);
  });
  it("fs.readdir(dossier « lohn », options, cb) et fs.opendir(…, cb)", async () => {
    let geworfen = null;
    const e1 = await new Promise((res) => { try { fs.readdir(LOHN_DIR, { withFileTypes: true }, (e) => res(e)); } catch (e) { geworfen = e; res(null); } });
    const e2 = await new Promise((res) => { try { fs.opendir(LOHN_DIR, (e) => res(e)); } catch (e) { geworfen = e; res(null); } });
    expect(geworfen).toBe(null);
    expect(PAIE.test(e1.message) && PAIE.test(e2.message)).toBe(true);
  });
  it("fs.readFile(fichier « lohn », cb) : erreur au callback, rien lu", async () => {
    let geworfen = null;
    const r = await new Promise((res) => { try { fs.readFile(path.join(T, "c/lohn.txt"), "utf8", (e, d) => res({ e, d })); } catch (e) { geworfen = e; res(null); } });
    expect(geworfen).toBe(null);
    expect(PAIE.test(r.e.message)).toBe(true);
    expect(r.d).toBe(undefined);
  });
});

describe("(b) API promesse : rejet ; API sync : throw", () => {
  it("fs.promises.readdir / opendir rejettent", async () => {
    await expect(fs.promises.readdir(LOHN_DIR)).rejects.toThrow(PAIE);
    await expect(fs.promises.opendir(LOHN_DIR)).rejects.toThrow(PAIE);
  });
  it("readdirSync / opendirSync lèvent", () => {
    expect(() => fs.readdirSync(LOHN_DIR)).toThrow(PAIE);
    expect(() => fs.opendirSync(LOHN_DIR)).toThrow(PAIE);
  });
  it("un dossier neutre se liste normalement (témoin)", async () => {
    expect(await new Promise((res, rej) => fs.readdir(path.join(T, "b"), (e, l) => (e ? rej(e) : res(l))))).toEqual(["ok.txt"]);
  });
});

describe("(c) marche fdir / tinyglobby sur un arbre avec « xLohnY » : le processus vit, le dossier n'est pas listé, refus au journal", () => {
  it("fdir (async) : f.txt sous xLohnY jamais vu ; refus de listage au journal", async () => {
    const n0 = refusPour("/a/xLohnY");
    const l = await new fdir().withFullPaths().crawl(T).withPromise();
    expect(l.some((f) => f.includes("xLohnY"))).toBe(false);
    expect(l.some((f) => f.endsWith("/b/ok.txt"))).toBe(true);
    expect(refusPour("/a/xLohnY")).toBeGreaterThan(n0);
  });
  it("tinyglobby : idem", async () => {
    const n0 = refusPour("/a/xLohnY");
    const l = await glob(["**/*"], { cwd: T, absolute: true });
    expect(l.some((f) => f.includes("xLohnY"))).toBe(false);
    expect(l.some((f) => f.endsWith("/b/ok.txt"))).toBe(true);
    expect(refusPour("/a/xLohnY")).toBeGreaterThan(n0);
  });
});

// K-REVUE-3 D8 : child_process à callback → refus au callback (nextTick), l'original n'est pas appelé ; spawn / fork → ChildProcess
// qui émet « error ». Les refus de gardeKind (git grep sur la paie) aussi. R10 : createReadStream refusé → flux qui émet « error ».
const NATIF = /garde native/;
const amCallback = (f) => new Promise((res) => { let geworfen = null; let ret; try { ret = f((e) => res({ e, geworfen, ret })); } catch (e) { geworfen = e; res({ e: null, geworfen, ret }); } });
describe("(d) D8 : child_process à callback / ChildProcess ; R10 : createReadStream", () => {
  it("cp.exec(\"npx esbuild x\", cb) : refus au callback, aucun throw", async () => {
    const r = await amCallback((cb) => cp.exec("npx esbuild x", cb));
    expect(r.geworfen).toBe(null); expect(r.e && NATIF.test(r.e.message)).toBe(true);
  });
  it("cp.execFile(\"esbuild\", [\"x\"], cb) : refus au callback", async () => {
    const r = await amCallback((cb) => cp.execFile("esbuild", ["x"], cb));
    expect(r.geworfen).toBe(null); expect(r.e && NATIF.test(r.e.message)).toBe(true);
  });
  it("cp.execFile(\"git\", [\"grep\", …, chemin « lohn »], cb) : refus de gardeKind au callback", async () => {
    const r = await amCallback((cb) => cp.execFile("git", ["grep", "-n", "banal", "--", "src/aLohnB.js"], cb));
    expect(r.geworfen).toBe(null); expect(r.e && PAIE.test(r.e.message)).toBe(true);
  });
  it("cp.spawn(\"sh\", [\"-c\", \"rollup -v\"]) et cp.fork(CLI rollup) : ChildProcess qui émet « error »", async () => {
    for (const mach of [() => cp.spawn("sh", ["-c", "rollup -v"]), () => cp.fork("node_modules/rollup/dist/bin/rollup")]) {
      let geworfen = null; let c = null;
      try { c = mach(); } catch (e) { geworfen = e; }
      expect(geworfen).toBe(null);
      const e = await new Promise((res) => c.on("error", res));
      expect(NATIF.test(e.message)).toBe(true);
    }
  });
  it("une erreur d'ARGUMENT (pas un refus) reste levée en synchrone", () => {
    expect(() => cp.exec(42)).toThrow(TypeError);
  });
  it("R10 : fs.createReadStream(fichier « lohn ») : flux qui émet « error », aucun throw, rien lu", async () => {
    let geworfen = null; let s = null;
    try { s = fs.createReadStream(path.join(T, "c/lohn.txt")); } catch (e) { geworfen = e; }
    expect(geworfen).toBe(null);
    const e = await new Promise((res) => { s.on("error", res); s.on("data", () => res(new Error("LU"))); });
    expect(PAIE.test(e.message)).toBe(true);
  });
});
