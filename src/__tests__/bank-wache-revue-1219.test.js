// C3 K-WACHE-FILS (19.12.2026) — REVUE DE CHAQUE REFUS de scripts/bank-wache.mjs, dans CE worker et dans un FILS node.
// Prouve que la wache versée est au moins aussi stricte que (1) la copie locale stricte des règles C3 (13:08Z, 13:18Z, n°41 + 18:33Z,
// n°46 + 19:45Z) et (2) src/__tests__/setup-paie-wache.mjs (istPaie || migration de paie). À lancer SOUS cette wache :
// BANK_AUSSCHLUSS='…' TZ=<UTC|Europe/Berlin> node --import ./scripts/bank-wache.mjs node_modules/.bin/vitest run <ce fichier> --maxWorkers=1
// Tous les chemins visés sont SYNTHÉTIQUES, sous un dossier jetable de os.tmpdir(), et n'existent pas (refus = par le nom, avant
// toute lecture ; sinon ENOENT). Les prédicats (partie 3) ne portent que sur des NOMS : aucun fichier n'est ouvert.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import cp from "node:child_process";

const WACHE = path.resolve(process.cwd(), "scripts/bank-wache.mjs");
const GARDE = path.resolve(process.cwd(), "scripts/paie-garde.mjs");
const NODE = process.execPath;
let T; const D = {};
const schreiben = (name, text) => { const p = path.join(T, name); fs.writeFileSync(p, text); D[name] = p; return p; };

// opérations d'une ligne : [nom, code] ; le code reçoit P (chemin visé) et rend une promesse ou une valeur
const OPS = {
  readFileSync: "fs.readFileSync(P)", readFile: "new Promise((a, b) => fs.readFile(P, (e) => (e ? b(e) : a())))",
  promisesReadFile: "fs.promises.readFile(P)", openSync: "fs.openSync(P, 'r')", open: "new Promise((a, b) => fs.open(P, 'r', (e) => (e ? b(e) : a())))",
  promisesOpen: "fs.promises.open(P, 'r')", createReadStream: "fs.createReadStream(P)", copyFileSync: "fs.copyFileSync(P, P + '.kopie')",
};
const DIR_OPS = {
  readdirSync: "fs.readdirSync(P)", readdir: "new Promise((a, b) => fs.readdir(P, (e) => (e ? b(e) : a())))", promisesReaddir: "fs.promises.readdir(P)",
  opendirSync: "fs.opendirSync(P)", opendir: "new Promise((a, b) => fs.opendir(P, (e) => (e ? b(e) : a())))", promisesOpendir: "fs.promises.opendir(P)",
  rmSyncRekursiv: "fs.rmSync(P, { recursive: true, force: true })",
};
const SONDE = `import fs from "node:fs";
const [op, P] = [process.argv[2], process.argv[3]];
const OPS = ${JSON.stringify({ ...OPS, ...DIR_OPS })};
try { await (0, eval)("(fs, P) => " + OPS[op])(fs, P); process.stdout.write("PASSE\\n"); }
catch (e) { process.stdout.write("CODE " + e.code + "\\n"); }
`;
const PRAED = `const W = await import(${JSON.stringify("file://" + WACHE)}); const G = await import(${JSON.stringify("file://" + GARDE)});
const namen = JSON.parse(process.argv[2]);
process.stdout.write(JSON.stringify(namen.map((n) => ({ n, w: W.istGesperrt(n), setup: G.istPaie(n) || G.istPaieMigration(n) })) ) + "\\n");
`;
const sonde = (op, p, env) => String(cp.spawnSync(NODE, [D["sonde.mjs"], op, p], { encoding: "utf8", ...(env ? { env } : {}) }).stdout).trim();
const hier = async (code, p) => { try { await (0, eval)("(fs, P) => " + code)(fs, p); return "PASSE"; } catch (e) { return `CODE ${e.code}`; } };

let F;
beforeAll(() => {
  T = fs.mkdtempSync(path.join(os.tmpdir(), "bank-wache-revue-"));
  schreiben("sonde.mjs", SONDE); schreiben("praed.mjs", PRAED); schreiben("neutral.txt", "n\n");
  fs.mkdirSync(path.join(T, "neutraldir")); D.neutraldir = path.join(T, "neutraldir");
  F = {   // AUCUN de ces chemins n'existe
    bLohnC: path.join(T, "src/a/bLohnC.js"), gross: path.join(T, "x/LOHN/y.txt"), lohnsaetze: path.join(T, "lohnsaetze.json"),
    woche: path.join(T, "x/woche.js"), abw: path.join(T, "x/AbwesenheitenView.jsx"), vq: path.join(T, "x/vertretungQuelle.js"),
    lp: path.join(T, "x/lohnPruefung.js"), mls: path.join(T, "x/maLohnSicht.js"), modul: path.join(T, "src/modules/lohn/zz.js"),
    migration: path.join(T, "supabase/migrations/1_zz_lohn_zz.sql"), kodiert: `file://${T}/x/%6Cohn.js`,
    ausnahmeAusserhalb: path.join(T, "src/modules/ln/digitalOhneDokument.js"),
    ausnahmePunkte: `${process.cwd()}/src/modules/ln/../ln/digitalOhneDokument.js`,   // concaténé : path.join effacerait le « .. »
    ausnahmeFalsch: path.join(process.cwd(), "src/modules/ln/xdigitalOhneDokument.js"),
    pgliteDatei: path.join(T, "node_modules/@electric-sql/pglite/dist/x.wasm"),
  };
});
afterAll(() => {
  for (const [k, p] of Object.entries(D)) if (k !== "neutraldir") { try { fs.unlinkSync(p); } catch { /* parti */ } }
  try { fs.rmdirSync(D.neutraldir); } catch { /* */ } try { fs.rmdirSync(T); } catch { /* */ }
});

describe("1. lecture / ouverture refusée par le nom (ce worker ET un fils, env hérité ET env {})", () => {
  const faelle = ["bLohnC", "gross", "lohnsaetze", "woche", "abw", "vq", "lp", "mls", "modul", "migration", "kodiert", "ausnahmeAusserhalb", "ausnahmePunkte", "ausnahmeFalsch"];
  for (const fall of faelle) {
    it(fall, async () => {
      for (const [op, code] of Object.entries(OPS)) {
        if (fall === "kodiert" && op.startsWith("copy")) continue;
        // un chemin DU DÉPÔT n'est essayé que dans un fils : dans ce worker, setup-paie-wache (enveloppe extérieure) le refuserait d'abord
        if (!fall.startsWith("ausnahmeP") && fall !== "ausnahmeFalsch") expect(await hier(code, F[fall]), `${fall} ${op} (worker)`).toBe("CODE PAIE");
        if (["readFileSync", "promisesOpen", "createReadStream"].includes(op)) {
          expect(sonde(op, F[fall]), `${fall} ${op} (fils)`).toBe("CODE PAIE");
          expect(sonde(op, F[fall], {}), `${fall} ${op} (fils env {})`).toBe("CODE PAIE");
        }
      }
    });
  }
  it("PGlite : lecture et ouverture d'un chemin sous node_modules/@electric-sql/pglite", async () => {
    for (const [op, code] of Object.entries(OPS)) { if (op.startsWith("copy")) continue; expect(await hier(code, F.pgliteDatei), op).toBe("CODE PGLITE"); }
    expect(sonde("readFileSync", F.pgliteDatei, {})).toBe("CODE PGLITE");
  });
});

describe("2. listage : REFUS d'un dossier « lohn » ou PGlite, jamais de filtre", () => {
  for (const [op, code] of Object.entries(DIR_OPS)) {
    it(op, async () => {
      for (const d of [path.join(T, "aLohnB"), path.join(T, "x/LOHN"), path.join(T, "lohn")]) {
        expect(await hier(code, d), `${op} ${d.slice(T.length)} (worker)`).toBe("CODE PAIE");
        expect(sonde(op, d, {}), `${op} (fils env {})`).toBe("CODE PAIE");
      }
      for (const d of [path.join(T, "node_modules/@electric-sql/pglite"), path.join(T, "node_modules/@electric-sql/pglite/dist")]) {
        expect(await hier(code, d), `${op} pglite (worker)`).toBe("CODE PGLITE");
        expect(sonde(op, d), `${op} pglite (fils)`).toBe("CODE PGLITE");
      }
    });
  }
  it("un dossier NEUTRE se liste (aucun filtre ; il est vide ici)", async () => {
    expect(await hier("fs.readdirSync(P)", D.neutraldir)).toBe("PASSE");
    expect(fs.readdirSync(T).sort()).toEqual(["neutral.txt", "neutraldir", "praed.mjs", "sonde.mjs"]);
  });
});

describe("3. prédicats (NOMS seuls) : la wache ⊇ setup-paie-wache ET ⊇ la copie locale stricte", () => {
  const NAMEN = [
    "src/a/bLohnC.js", "x/LOHN/y.txt", "lohnsaetze.json", "x/woche.js", "x/AbwesenheitenView.jsx", "x/vertretungQuelle.js",
    "x/lohnPruefung.js", "x/maLohnSicht.js", "src/modules/lohn/zz.js", "src/__tests__/zz-lohn-zz/a.test.js", "docs/schalter/lohn-zz.md",
    "supabase/migrations/1_zz_lohn_zz.sql", "supabase/rollback/1_zz_lohn_zz.sql", "src/styles/refonte/lohn.js", "dist/assets/ZzLohn-1.js",
    "src/modules/ln/xdigitalOhneDokument.js", "src/modules/ln/../ln/digitalOhneDokument.js", "/tmp/src/modules/ln/digitalOhneDokument.js",
    "src/modules/ln/digitalOhneDokument.js", "src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js", "src/modules/ln/zz.js", "x/neutral.txt",
  ];
  const AUSNAHMEN = new Set(["src/modules/ln/digitalOhneDokument.js", "src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js"]);
  it("chaque nom refusé par setup (istPaie || migration) ou par la copie stricte (istPaie || /lohn/i, sauf les 2 exacts) l'est par la wache", () => {
    const r = cp.spawnSync(NODE, [D["praed.mjs"], JSON.stringify(NAMEN)], { encoding: "utf8", cwd: process.cwd() });
    const zeilen = JSON.parse(r.stdout);
    let geprueft = 0;
    for (const { n, w, setup } of zeilen) {
      const streng = setup || (/lohn/i.test(n) && !AUSNAHMEN.has(n));
      if (setup || streng) { expect(w, n).toBe(true); geprueft++; }
    }
    expect(geprueft).toBe(18);
    expect(zeilen.filter((z) => !z.w).map((z) => z.n)).toEqual(["src/modules/ln/digitalOhneDokument.js", "src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js", "src/modules/ln/zz.js", "x/neutral.txt"]);
  });
  it("les 2 exceptions EXACTES se lisent (taille seule), un fichier neutre aussi", () => {
    for (const p of ["src/modules/ln/digitalOhneDokument.js", "src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js"]) {
      expect(sonde("readFileSync", path.join(process.cwd(), p))).toBe("PASSE");
      expect(fs.readFileSync(p).length).toBeGreaterThan(0);
    }
    expect(sonde("readFileSync", D["neutral.txt"], {})).toBe("PASSE");
  });
});
