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
import { fileURLToPath } from "node:url";

const WACHE = path.resolve(process.cwd(), "scripts/bank-wache.mjs");
const GARDE = path.resolve(process.cwd(), "scripts/paie-garde.mjs");
const NODE = process.execPath;
let T; const D = {};
const schreiben = (name, text) => { const p = path.join(T, name); fs.writeFileSync(p, text); D[name] = p; return p; };

// opérations d'une ligne : [nom, code] ; le code reçoit P (chemin visé) et rend une promesse ou une valeur
const OPS = {
  readFileSync: "fs.readFileSync(P)", readFile: "new Promise((a, b) => fs.readFile(P, (e) => (e ? b(e) : a())))",
  promisesReadFile: "fs.promises.readFile(P)", openSync: "fs.openSync(P, 'r')", open: "new Promise((a, b) => fs.open(P, 'r', (e) => (e ? b(e) : a())))",
  promisesOpen: "fs.promises.open(P, 'r')", createReadStream: "new Promise((a, b) => { const s = fs.createReadStream(P); s.on('error', b); s.on('open', () => { s.destroy(); a(); }); })",   // R10 (K-REVUE-3) : le refus arrive par « error » copyFileSync: "fs.copyFileSync(P, P + '.kopie')",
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
const LADER = `import(process.argv[2]).then(() => { process.stdout.write("GELADEN\\n"); },
  (e) => { process.stderr.write("FEHLER " + e.code + " " + e.message + "\\n"); process.exit(e.code === "PGLITE" || e.code === "PAIE" ? 3 : 4); });
`;
const sonde = (op, p, env) => String(cp.spawnSync(NODE, [D["sonde.mjs"], op, p], { encoding: "utf8", ...(env ? { env } : {}) }).stdout).trim();
const hier = async (code, p) => { try { await (0, eval)("(fs, P) => " + code)(fs, p); return "PASSE"; } catch (e) { return `CODE ${e.code}`; } };

// C2-ROUGES-SUITE (21.12.2026) : ce banc ne vaut que SOUS bank-wache (en-tête l.3). Jusqu'au 21.12, la suite le jouait sous
// setup-paie-wache (vite.config.js), qui refusait aussi dans ce worker ; a008fbceed9 (garde retirée, ordre du Chef) l'a débranché,
// et les 46 tests « (worker) » tombaient en ENOENT. Hors wache, le banc se relance donc lui-même sous elle, avec la commande de
// l'en-tête, et exige que TOUS ses tests y passent ; sous la wache (BANK_WACHE_WURZEL posé par bank-wache.mjs), il joue ses blocs.
const UNTER_WACHE = Boolean(process.env.BANK_WACHE_WURZEL);
const unterWache = (titel, fn) => (UNTER_WACHE ? describe(titel, fn) : undefined);
if (!UNTER_WACHE) {
  describe("0. sous bank-wache : le banc se relance sous la wache (commande de l'en-tête) et tous ses tests y passent", () => {
    it("node --import ./scripts/bank-wache.mjs vitest run <ce fichier> --maxWorkers=1", () => {
      const aus = path.join(os.tmpdir(), `bank-wache-revue-${process.pid}-${Date.now()}.json`);
      const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VITEST|VITE_|NODE_OPTIONS$|BANK_WACHE_|PAIE_GARDE_)/.test(k)));
      const r = cp.spawnSync(NODE, ["--import", WACHE, path.resolve(process.cwd(), "node_modules/vitest/vitest.mjs"), "run", path.relative(process.cwd(), fileURLToPath(import.meta.url)),
        "--maxWorkers=1", "--reporter=json", `--outputFile=${aus}`], { cwd: process.cwd(), encoding: "utf8", env, timeout: 600000 });
      const j = JSON.parse(fs.readFileSync(aus, "utf8")); fs.unlinkSync(aus);
      expect(j.numFailedTests, (r.stderr || "").slice(-2000)).toBe(0);
      expect(j.numPendingTests + j.numTodoTests).toBe(0);
      expect(j.numPassedTests).toBe(j.numTotalTests);
      expect(j.numTotalTests).toBeGreaterThanOrEqual(51);
      expect(r.status).toBe(0);
    }, 600000);
  });
}

let F;
beforeAll(() => {
  T = fs.mkdtempSync(path.join(os.tmpdir(), "bank-wache-revue-"));
  schreiben("sonde.mjs", SONDE); schreiben("praed.mjs", PRAED); schreiben("lader.mjs", LADER); schreiben("neutral.txt", "n\n");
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

unterWache("1. lecture / ouverture refusée par le nom (ce worker ET un fils, env hérité ET env {})", () => {
  const faelle = ["bLohnC", "gross", "lohnsaetze", "woche", "abw", "vq", "lp", "mls", "modul", "migration", "kodiert", "ausnahmeAusserhalb", "ausnahmePunkte", "ausnahmeFalsch"];
  for (const fall of faelle) {
    it(fall, async () => {
      for (const [op, code] of Object.entries(OPS)) {
        if (fall === "kodiert" && op.startsWith("copy")) continue;
        // un chemin DU DÉPÔT n'est essayé que dans un fils : dans ce worker, setup-paie-wache (enveloppe extérieure) le refuserait d'abord
        // train 6 (n°46) : setup-paie-wache COMPTE aussi, dans ce worker, l'URL file:// encodée (son imRepo résout la chaîne « file:… »
        // sous la racine du dépôt) : sonde VOLONTAIRE et synthétique → elle passe dans un FILS gardé par bank-wache, pour CHAQUE opération
        if (!fall.startsWith("ausnahmeP") && fall !== "ausnahmeFalsch" && fall !== "kodiert") expect(await hier(code, F[fall]), `${fall} ${op} (worker)`).toBe("CODE PAIE");
        if (fall === "kodiert" || ["readFileSync", "promisesOpen", "createReadStream"].includes(op)) {
          expect(sonde(op, F[fall]), `${fall} ${op} (fils)`).toBe("CODE PAIE");
          expect(sonde(op, F[fall], {}), `${fall} ${op} (fils env {})`).toBe("CODE PAIE");
        }
      }
    });
  }
  it("PGlite : lecture et ouverture d'un chemin sous node_modules/@electric-sql/pglite (dans un FILS gardé par bank-wache, env hérité ET env {})", () => {
    // train 6 (n°46) : setup-paie-wache COMPTE, sans condition, toute ouverture PGlite de ce worker comme une tentative (même un chemin
    // synthétique sous os.tmpdir()) : ces sondes VOLONTAIRES passent dans un fils, où seule bank-wache refuse ; même attente, chaque opération
    for (const op of Object.keys(OPS)) {
      if (op.startsWith("copy")) continue;
      expect(sonde(op, F.pgliteDatei), `${op} (fils)`).toBe("CODE PGLITE");
      expect(sonde(op, F.pgliteDatei, {}), `${op} (fils env {})`).toBe("CODE PGLITE");
    }
  });
});

unterWache("2. listage : REFUS d'un dossier « lohn » ou PGlite, jamais de filtre", () => {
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
    expect(fs.readdirSync(T).filter((n) => n !== "lien-paquet.json").sort()).toEqual(["lader.mjs", "neutral.txt", "neutraldir", "praed.mjs", "sonde.mjs"]);
  });
});

unterWache("4. parité avec la garde PGlite de garde-pglite-1219 (cc7d56f9be) : mêmes cas, dans un fils sous cette wache", () => {
  const PAKET = "@electric-sql/pglite";
  const kind = (args, cwd) => { const r = cp.spawnSync(NODE, args, { encoding: "utf8", cwd: cwd || process.cwd() }); return { rc: r.status, out: `${r.stdout}${r.stderr}` }; };
  const REFUS = /garde : PGlite refusé \(n°46\)/;
  it("spécifieurs : paquet, sous-chemins, MAJUSCULES → refusés à l'import ; voisins non pris", () => {
    for (const s of [PAKET, `${PAKET}/template`, `${PAKET}/worker`, "@ELECTRIC-SQL/PGLITE"]) { const r = kind([D["lader.mjs"], s], T); expect(r.rc, s).toBe(3); expect(r.out, s).toMatch(REFUS); }
    for (const s of ["@electric-sql/pglite-tools", "pglite", "@electric-sql/other"]) { const r = kind([D["lader.mjs"], s], T); expect(r.rc, s).toBe(4); expect(r.out, s).not.toMatch(REFUS); }
  });
  it("résolution SEULE : import.meta.resolve et require (cwd = dépôt) → refusés ; témoin vitest résolu", () => {
    const res = kind(["--input-type=module", "-e", `import.meta.resolve(${JSON.stringify(PAKET)})`]); expect(res.rc).not.toBe(0); expect(res.out).toMatch(REFUS);
    const req = kind(["-e", `require(${JSON.stringify(PAKET)})`]); expect(req.rc).not.toBe(0); expect(req.out).toMatch(REFUS);
    const ok = kind(["--input-type=module", "-e", `if (!import.meta.resolve("vitest").startsWith("file:")) process.exit(3);`]); expect(ok.rc, ok.out).toBe(0);
  });
  it("chemins : réel, URL, file:// encodé %40, lien symbolique, relatif sous node_modules/@electric-sql, absent → refusés avant ouverture (pas ENOENT)", () => {
    const echt = path.join(process.cwd(), "node_modules", PAKET, "package.json");
    const lien = path.join(T, "lien-paquet.json"); fs.symlinkSync(echt, lien); D["lien-paquet.json"] = lien;
    for (const code of [`require("node:fs").readFileSync(${JSON.stringify(echt)})`, `require("node:fs").openSync(${JSON.stringify(echt)}, "r")`,
      `require("node:fs").readFileSync(new URL(${JSON.stringify("file://" + echt)}))`, `require("node:fs").readFileSync(${JSON.stringify("file://" + echt.replace("@electric-sql", "%40electric-sql"))})`,
      `require("node:fs").readFileSync(${JSON.stringify(lien)})`, `require("node:fs").openSync(${JSON.stringify(lien)}, "r")`]) {
      const r = kind(["-e", code]); expect(r.rc, code).not.toBe(0); expect(r.out, code).toMatch(REFUS); expect(r.out).not.toMatch(/ENOENT/);
    }
    const nmEs = path.join(process.cwd(), "node_modules", "@electric-sql");
    for (const code of [`require("node:fs").readFileSync("pglite/package.json")`, `require("node:fs").openSync("./pglite/package.json", "r")`, `require("node:fs").readFileSync("pglite/absent-wache-fils.wasm")`]) {
      const r = kind(["-e", code], nmEs); expect(r.rc, code).not.toBe(0); expect(r.out, code).toMatch(REFUS); expect(r.out).not.toMatch(/ENOENT/);
    }
  });
  it("prédicat istPglitePfad : les formes de garde-pglite-1219 prises, « pglitex » non prise", () => {
    const formen = [`/x/node_modules/${PAKET}/dist/postgres.wasm`, `node_modules/${PAKET}/package.json`, `file:///x/node_modules/${PAKET}/dist/index.js`,
      `file:///x/node_modules/%40electric-sql/pglite/dist/postgres.data`, `C:\\x\\node_modules\\@electric-sql\\pglite\\a.wasm`, "/x/node_modules/@electric-sql/pglitex/a.js"];
    const r = kind(["--input-type=module", "-e", `const W = await import(${JSON.stringify("file://" + WACHE)}); process.stdout.write(JSON.stringify(${JSON.stringify(formen)}.map((f) => W.istPglitePfad(f))));`]);
    expect(JSON.parse(r.out)).toEqual([true, true, true, true, true, false]);
  });
});

unterWache("3. prédicats (NOMS seuls) : la wache ⊇ setup-paie-wache ET ⊇ la copie locale stricte", () => {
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

unterWache("5. récursion (K-REVUE-3 D1, D2, R1) : un parent NEUTRE qui contient un dossier « lohn » SYNTHÉTIQUE → REFUS, rien de listé ni copié", () => {
  // noms SYNTHÉTIQUES sous le dossier jetable ; aucun dossier du dépôt n'est sondé
  const REK = {
    readdirSyncRek: "fs.readdirSync(P, { recursive: true })", readdirSyncRekTypen: "fs.readdirSync(P, { recursive: true, withFileTypes: true })",
    readdirCbRek: "new Promise((a, b) => fs.readdir(P, { recursive: true }, (e, r) => (e ? b(e) : a(r))))", promisesReaddirRek: "fs.promises.readdir(P, { recursive: true })",
    opendirSyncRek: "(() => { const h = fs.opendirSync(P, { recursive: true }); const o = []; let x; while ((x = h.readSync())) o.push(x.name); h.closeSync(); return o; })()",
    opendirCbRek: "new Promise((a, b) => fs.opendir(P, { recursive: true }, async (e, h) => { if (e) return b(e); const o = []; for await (const x of h) o.push(x.name); a(o); }))",
    promisesOpendirRek: "(async () => { const o = []; for await (const x of await fs.promises.opendir(P, { recursive: true })) o.push(x.name); return o; })()",
    globSync: "fs.globSync('**/*', { cwd: P })", globCb: "new Promise((a, b) => fs.glob('**/*', { cwd: P }, (e, r) => (e ? b(e) : a(r))))",
    promisesGlob: "(async () => { const o = []; for await (const x of fs.promises.glob('**/*', { cwd: P })) o.push(x); return o; })()",
    cpSync: "fs.cpSync(P, P + '-kopie-cpSync', { recursive: true })", cpCb: "new Promise((a, b) => fs.cp(P, P + '-kopie-cpCb', { recursive: true }, (e) => (e ? b(e) : a())))",
    promisesCp: "fs.promises.cp(P, P + '-kopie-promisesCp', { recursive: true })", rmSyncRek: "fs.rmSync(P, { recursive: true, force: true })",
    rmCbRek: "new Promise((a, b) => fs.rm(P, { recursive: true }, (e) => (e ? b(e) : a())))", promisesRmRek: "fs.promises.rm(P, { recursive: true })",
  };
  const REK_SONDE = `import fs from "node:fs";
const OPS = ${JSON.stringify(REK)};
try { await (0, eval)("(fs, P) => " + OPS[process.argv[2]])(fs, process.argv[3]); process.stdout.write("PASSE\\n"); } catch (e) { process.stdout.write("CODE " + e.code + "\\n"); }
`;
  let R, E, N, sondeR; const angelegt = [];
  const datei = (p, t) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, t); angelegt.push(p); };
  beforeAll(() => {
    R = path.join(T, "rek"); fs.mkdirSync(R);
    E = path.join(R, "eltern"); N = path.join(R, "neutral");
    datei(path.join(E, "n.txt"), "n\n"); datei(path.join(E, "xLohnDir", "a.txt"), "S\n");   // synthétique, jamais lu
    datei(path.join(N, "n.txt"), "n\n"); datei(path.join(N, "sub", "b.txt"), "b\n");
    sondeR = path.join(R, "rek-sonde.mjs"); datei(sondeR, REK_SONDE);
  });
  afterAll(() => {
    // effacement SANS listage : fichiers connus (créés ici ou copiés depuis le parent NEUTRE), puis rmdir non récursif
    const kopien = ["cpSync", "cpCb", "promisesCp"].flatMap((k) => [E, N].map((d) => `${d}-kopie-${k}`));
    for (const k of kopien) for (const f of ["n.txt", "sub/b.txt", "xLohnDir/a.txt"]) { try { fs.unlinkSync(path.join(k, f)); } catch { /* absent */ } }
    for (const k of kopien) { for (const d of ["sub", "xLohnDir", ""]) { try { fs.rmdirSync(path.join(k, d)); } catch { /* absent */ } } }
    for (const p of angelegt) { try { fs.unlinkSync(p); } catch { /* */ } }
    for (const d of [path.join(E, "xLohnDir"), E, path.join(N, "sub"), N, R]) { try { fs.rmdirSync(d); } catch { /* */ } }
  });
  const fils = (op, p) => String(cp.spawnSync(NODE, [sondeR, op, p], { encoding: "utf8" }).stdout).trim();
  for (const [op, code] of Object.entries(REK)) {
    it(`${op} : parent neutre contenant xLohnDir → REFUS (worker ET fils), rien de copié ni effacé`, async () => {
      expect(await hier(code, E), `${op} (worker)`).toBe("CODE PAIE");
      expect(fils(op, E), `${op} (fils)`).toBe("CODE PAIE");
      expect(fs.existsSync(path.join(E, "xLohnDir", "a.txt"))).toBe(true);   // rm récursif refusé : rien effacé (nom seul)
      for (const k of ["cpSync", "cpCb", "promisesCp"]) expect(fs.existsSync(path.join(`${E}-kopie-${k}`, "xLohnDir", "a.txt")), k).toBe(false);
    });
  }
  it("témoin : le parent NEUTRE se liste, se copie et se « globe » (worker et fils) ; filter fourni chaîné", async () => {
    for (const op of Object.keys(REK).filter((k) => !/^rm|Rm/.test(k))) {
      expect(await hier(REK[op], N), `${op} (worker)`).toBe("PASSE");
      expect(fils(op, N), `${op} (fils)`).toBe("PASSE");
    }
    expect(fs.readdirSync(N, { recursive: true }).sort()).toEqual(["n.txt", "sub", "sub/b.txt"]);
    const z = `${N}-kopie-filterCp`;
    fs.cpSync(N, z, { recursive: true, filter: (q) => !q.endsWith("b.txt") });
    expect([fs.existsSync(path.join(z, "n.txt")), fs.existsSync(path.join(z, "sub", "b.txt"))]).toEqual([true, false]);
    for (const f of ["n.txt"]) fs.unlinkSync(path.join(z, f)); fs.rmdirSync(path.join(z, "sub")); fs.rmdirSync(z);
  });
});

unterWache("6. liens symboliques à nom NEUTRE vers un nom « lohn » SYNTHÉTIQUE (K-REVUE-3 R4) → REFUS par le chemin réel", () => {
  const L = {
    lienFichier: "fs.readFileSync(P + '/sl/neutre.txt').length", lienDossier: "fs.readdirSync(P + '/sl/neutreDir')",
    rekursivUeberLien: "fs.readdirSync(P + '/sl', { recursive: true })", cpDereference: "fs.cpSync(P + '/sl', P + '/kopie-' + process.pid, { recursive: true, dereference: true })",
  };
  const L_SONDE = `import fs from "node:fs";
const OPS = ${JSON.stringify(L)};
try { await (0, eval)("(fs, P) => " + OPS[process.argv[2]])(fs, process.argv[3]); process.stdout.write("PASSE\\n"); } catch (e) { process.stdout.write("CODE " + e.code + "\\n"); }
`;
  let B; const kopien = [];
  beforeAll(() => {
    B = path.join(T, "sl6"); fs.mkdirSync(path.join(B, "eltern", "xLohnDir"), { recursive: true }); fs.mkdirSync(path.join(B, "sl"));
    fs.writeFileSync(path.join(B, "eltern", "xLohnDir", "a.txt"), "S\n"); fs.writeFileSync(path.join(B, "eltern", "n.txt"), "n\n");   // synthétiques, jamais lus
    fs.symlinkSync(path.join(B, "eltern", "xLohnDir", "a.txt"), path.join(B, "sl", "neutre.txt"));
    fs.symlinkSync(path.join(B, "eltern", "xLohnDir"), path.join(B, "sl", "neutreDir"));
    fs.symlinkSync(path.join(B, "eltern", "n.txt"), path.join(B, "nlink.txt"));
    fs.writeFileSync(path.join(B, "l-sonde.mjs"), L_SONDE);
  });
  afterAll(() => {
    // effacement SANS listage : noms connus (liens, fichiers, copies possibles), puis rmdir non récursif
    for (const k of kopien) { for (const f of ["neutre.txt", "neutreDir/a.txt"]) { try { fs.unlinkSync(path.join(k, f)); } catch { /* */ } } for (const d of ["neutreDir", ""]) { try { fs.rmdirSync(path.join(k, d)); } catch { /* */ } } }
    for (const f of ["sl/neutre.txt", "sl/neutreDir", "nlink.txt", "eltern/xLohnDir/a.txt", "eltern/n.txt", "l-sonde.mjs"]) { try { fs.unlinkSync(path.join(B, f)); } catch { /* */ } }
    for (const d of ["sl", "eltern/xLohnDir", "eltern", ""]) { try { fs.rmdirSync(path.join(B, d)); } catch { /* */ } }
  });
  for (const [op, code] of Object.entries(L)) {
    it(`${op} → REFUS (worker ET fils), rien de copié`, async () => {
      kopien.push(path.join(B, `kopie-${process.pid}`));
      expect(await hier(code, B), `${op} (worker)`).toBe("CODE PAIE");
      const r = cp.spawnSync(NODE, [path.join(B, "l-sonde.mjs"), op, B], { encoding: "utf8" });
      kopien.push(path.join(B, `kopie-${r.pid}`));
      expect(String(r.stdout).trim(), `${op} (fils)`).toBe("CODE PAIE");
      for (const k of kopien) expect(fs.existsSync(path.join(k, "neutre.txt")) || fs.existsSync(path.join(k, "neutreDir", "a.txt")), k).toBe(false);
    });
  }
  it("témoin : un lien à nom neutre vers un fichier NEUTRE se lit (worker et fils)", async () => {
    expect(await hier("fs.readFileSync(P + '/nlink.txt').length", B)).toBe("PASSE");
    const r = cp.spawnSync(NODE, ["-e", `require("fs").readFileSync(${JSON.stringify(path.join(B, "nlink.txt"))})`], { encoding: "utf8" });
    expect(r.status, r.stderr).toBe(0);
  });
});
