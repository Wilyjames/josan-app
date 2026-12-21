// K-SERVEUR-BOUCHON (ordre n°52 de COORD2) — GARDE : la liste des bancs qui créent un serveur est RECALCULÉE à chaque passage
// (scripts/serveur-ausschluss-1219.mjs, graphe d'imports + arêtes « processus »), jamais figée.
//  ① pas de dérive : docs/c3/serveur-bouchon-1219-bancs.txt = classement recalculé ; scripts/serveur-ausschluss-1219.json = TOUS les
//     bancs à serveur (A, B, C, D, N) moins les exceptions PROUVÉES (AUSNAHMEN : optimizeDeps coupé en littéral, mesuré par le banc) — COORD3 23:10Z.
//  ⑤ chaque nom de la section UNION de la liste du bus (copie docs/c3/BANCS-SERVEUR-VITE-1219.txt) présent dans l'arbre est dans le json
//     ou une exception prouvée, sinon ROUGE avec le nom ; contre-épreuve : le json sans la classe A → ROUGE.
//     Un banc-serveur NOUVEAU qui n'est pas (A) apparaît dans le recalcul sans être nommé → ROUGE (NON PROUVÉ, à nommer).
//  ② chaque banc-serveur est (A) prouvé, ou NOMMÉ : (B)/(D) dans la liste NON PROUVÉ (serveur sans bouchon, n°52), (C) dans la liste
//     K-WACHE-FILS (noms seulement).
//  ③ (A) prouvé = la config du dépôt monte paieBouchonVite (vite.config.js), le bouchon est actif sous vitest, et la contre-épreuve
//     src/__tests__/serveur-bouchon-1219.test.js existe avec ses cas (bouchon, mutant).
//  ④ le classement sur des bancs SYNTHÉTIQUES (dossier jetable, aucun nom de paie) : A, B (configFile:false ; racine hors dépôt ;
//     via une aide), C (fils vite), D (http qui sert dist), N (http neutre) ; un banc-serveur nouveau sans bouchon → NON PROUVÉ.
//  D1 (K-REVUE-4 23:31Z) : lancements suivis — execPath importé (et ses alias), commandes en variables, emballages locaux et d'aides
//     importées, path.join / gabarits, arguments en variable, « exec( » ; non suivable → classe P « serveur possible », EXCLUE.
//  R19 + R22 : ④ ne lance « vitest list » que si un fils TÉMOIN (même env) est refusé par la wache en lisant un fichier synthétique
//     au nom de paie ; sinon ROUGE « fils sans garde », sans fils (contre-épreuve : NODE_OPTIONS vidé → le témoin lit → ROUGE, 0 fils).
//  ⑥ D2 : la preuve d'exception est comptée sur le code sans commentaires ; 4 mutants du texte → ROUGES.
// R17 : le fils de « vitest list » hérite de la wache par NODE_OPTIONS SEULEMENT si la wache s'y ajoute elle-même
//     (scripts/paie-garde.wache.mjs l.34-35) ; une autre wache qui ne le fait pas ne couvre pas ce fils.
// Ce banc ne lance aucun serveur ni aucun autre banc. Les noms de paie sont écartés par le nom avant lecture (script, pathspec n°47).
import { describe, it, expect, afterAll } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { klassieren, ausTxt, txtAus, jsonAus, ausschluss, LISTE_TXT, LISTE_JSON, AUSNAHMEN, ausnahmeBeweis } from "../../scripts/serveur-ausschluss-1219.mjs";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const TXT = fs.readFileSync(path.join(WURZEL, LISTE_TXT), "utf8");
const JSON_ROH = fs.readFileSync(path.join(WURZEL, LISTE_JSON), "utf8");
const GELISTET = ausTxt(TXT);
const DIRS = [];
afterAll(() => { for (const d of DIRS.splice(0)) if (path.dirname(d) === os.tmpdir() && path.basename(d).startsWith("serveur-ausschluss-1219-") && !/lohn/i.test(d)) fs.rmSync(d, { recursive: true, force: true }); });

let K = null;
const k = () => (K ??= klassieren(WURZEL));
const CS = ["create", "Server"].join("");   // jamais « createServer( » ni « spawn( » écrits en clair dans ce banc (le générateur les lirait comme des appels)
const SP = ["sp", "awn"].join("");
const RD = ["roll", "down"].join("");   // idem pour le pré-grep natif : ce nom n'est écrit que dans un fichier jetable, jamais importé ici
const EX = ["ex", "ec"].join("");   // D1 (K-REVUE-4) : « exec( » non plus écrit en clair

const BANK = "**/*[lL][oO][hH][nN]*/**,**/*[lL][oO][hH][nN]*";
const ohneVitestEnv = (env0 = process.env) => Object.fromEntries(Object.entries(env0).filter(([x]) => !/^(VITEST|__VITEST|TEST$|NODE_ENV$)/.test(x)));
/** Les fichiers que vitest sélectionne par défaut (`vitest list --filesOnly`, rien n'est lancé ; le fils hérite de la wache par NODE_OPTIONS
 *  — R17 : vrai seulement pour une wache qui s'ajoute elle-même à NODE_OPTIONS, comme paie-garde.wache.mjs). */
/** R19 + R22 (K-REVUE-4) : le vrai fils n'est lancé que si un fils TÉMOIN, avec le MÊME env, est refusé par la wache quand il lit un
 *  fichier SYNTHÉTIQUE au nom de paie (<tmp>/x/b…C.js, contenu banal, écrit sous un nom neutre puis renommé ; jamais lu par ce banc).
 *  Preuve par le refus (PaieGelesen dans la sortie du témoin), sans dépendre du nom de la wache. Pas de refus → ROUGE « fils sans garde ». */
function zeugeGarde(env0, starter = spawnSync) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "serveur-ausschluss-1219-")); DIRS.push(d);
  fs.mkdirSync(path.join(d, "x"));
  const neutre = path.join(d, "x", "neutre.js"); fs.writeFileSync(neutre, "export default 1;\n");
  const opfer = path.join(d, "x", "b" + ["Lo", "hn"].join("") + "C.js"); fs.renameSync(neutre, opfer);
  const code = `try { require("node:fs").readFileSync(${JSON.stringify(opfer)}); process.stdout.write("GELESEN"); } catch (e) { process.stdout.write("REFUS:" + (e && e.constructor ? e.constructor.name : "") + ":" + (e && e.code)); }`;
  const r = starter(process.execPath, ["-e", code], { cwd: WURZEL, encoding: "utf8", env: ohneVitestEnv(env0), timeout: 60000 });
  return { garde: /^REFUS:PaieGelesen:PAIE$/.test(String(r.stdout || "")), sortie: String(r.stdout || "").slice(0, 80) };
}
function auswahl(env0 = process.env, lancer = execFileSync, starter = spawnSync) {
  const z = zeugeGarde(env0, starter);
  if (!z.garde) throw new Error(`fils sans garde : le témoin n'est pas refusé par la wache (${z.sortie}) — le fils n'est PAS lancé`);
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "serveur-ausschluss-1219-")); DIRS.push(d);
  const j = path.join(d, "liste.json");
  try { lancer(process.execPath, ["node_modules/.bin/vitest", "list", "--filesOnly", `--json=${j}`], { cwd: WURZEL, stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 28, env: { ...ohneVitestEnv(env0), BANK_AUSSCHLUSS: BANK } }); }
  catch (e) { throw new Error(`vitest list : rc ${e.status} ${String(e.stderr).slice(-300)}`); }
  return new Set(JSON.parse(fs.readFileSync(j, "utf8")).map((x) => path.relative(WURZEL, x.file).split(path.sep).join("/")));
}

describe(`NON PROUVÉ (serveur sans bouchon, n°52) : ${JSON.parse(JSON_ROH).anzahl} bancs hors suite (tous les bancs à serveur, moins les exceptions prouvées)`, () => {
  it("④ vitest ne les sélectionne pas par défaut (vite.config.js lit la liste) ; les bancs (A) et les témoins, si", () => {
    const cfg = fs.readFileSync(path.join(WURZEL, "vite.config.js"), "utf8");
    expect(cfg).toContain("...JSON.parse(fs.readFileSync(new URL('./scripts/serveur-ausschluss-1219.json', import.meta.url), 'utf8')).pfade,");
    // R19 : contre-épreuve d'abord — NODE_OPTIONS vidé → ROUGE « fils sans garde », et AUCUN fils lancé (lanceur compté)
    // R22 : contre-épreuve — NODE_OPTIONS vidé : le témoin LIT le fichier synthétique sans refus → ROUGE ; aucun vrai fils (compté)
    let gestartet = 0; const zaehler = () => { gestartet++; };
    // Train 6 (K-WACHE-FILS) : sous scripts/bank-wache.mjs, un fils lancé avec un env EXPLICITE (même NODE_OPTIONS vidé) reçoit quand
    // même « --import bank-wache » : il est GARDÉ (plus strict, pas une fuite). L'ancienne attente « NODE_OPTIONS vidé → fils sans garde »
    // ne vaut donc plus que sous une wache qui ne transmet que par l'env hérité (paie-garde.wache.mjs) ; sous bank-wache on asserte la garde.
    const BANK_WACHE = path.join(WURZEL, "scripts", "bank-wache.mjs");
    const unterBankWache = String(process.env.NODE_OPTIONS || "").includes(BANK_WACHE);
    const ohne = zeugeGarde({ ...process.env, NODE_OPTIONS: "" });
    if (unterBankWache) {
      expect(ohne.garde, "K-WACHE-FILS : NODE_OPTIONS vidé, le fils reste gardé par bank-wache").toBe(true); expect(ohne.sortie).toBe("REFUS:PaieGelesen:PAIE");
    } else {
      expect(ohne.garde).toBe(false); expect(ohne.sortie).toBe("GELESEN");
      expect(() => auswahl({ ...process.env, NODE_OPTIONS: "" }, zaehler)).toThrow(/fils sans garde/);
    }
    // R19 + R22, sous TOUTE wache : un témoin NON refusé (fils sans garde, simulé par un lanceur qui rend « GELESEN » sans rien lancer ni
    // lire) → auswahl ROUGIT « fils sans garde », et AUCUN vrai fils n'est lancé (lanceur compté)
    const sansGarde = () => ({ status: 0, stdout: "GELESEN", stderr: "" });
    expect(zeugeGarde(process.env, sansGarde)).toEqual({ garde: false, sortie: "GELESEN" });
    expect(() => auswahl(process.env, zaehler, sansGarde)).toThrow(/fils sans garde/);
    expect(gestartet).toBe(0);
    // R23 : attendu — le témoin lancé avec l'env de CE banc est refusé par la wache (PaieGelesen)
    expect(zeugeGarde(process.env).garde, "attendu : le témoin, avec l'env de ce banc, est refusé par la wache (PaieGelesen)").toBe(true);
    const a = auswahl(); const pfade = JSON.parse(JSON_ROH).pfade;
    expect(pfade.length).toBeGreaterThan(0);
    expect(pfade.filter((f) => a.has(f))).toEqual([]);
    for (const f of ["src/__tests__/serveur-bouchon-1219.test.js", "src/__tests__/serveur-ausschluss-1219.test.js"]) expect(a.has(f), f).toBe(true);
    for (const f of GELISTET.A.filter((x) => x.startsWith("src/__tests__/serveur-"))) expect(a.has(f), f).toBe(true);   // les (A) de ce lot restent dans la suite
  }, 600000);
});

describe("n°52 — bancs qui créent un serveur : classement recalculé, aucun banc-serveur non prouvé caché", () => {
  it("① pas de dérive : la liste versionnée = le classement recalculé ; la liste d'exclusion = A+B+C+D+N moins les exceptions prouvées", () => {
    const neu = k();
    const nichtGenannt = ["B", "C", "D"].flatMap((c) => neu[c].filter((f) => !GELISTET[c].includes(f)).map((f) => `${c} ${f}`));
    expect(nichtGenannt, "banc-serveur NOUVEAU sans bouchon prouvé : NON PROUVÉ, à nommer (--graphe)").toEqual([]);
    expect(TXT).toBe(txtAus(neu));
    expect(JSON_ROH).toBe(jsonAus(ausschluss(GELISTET)));
    expect(JSON.parse(JSON_ROH).pfade).toEqual(ausschluss(neu));
  }, 240000);

  it("② chaque banc-serveur est dans la liste d'exclusion, sauf une exception PROUVÉE ; aucun banc dans deux classes", () => {
    const neu = k(); const ex = new Set(JSON.parse(JSON_ROH).pfade);
    expect(neu.alle).toEqual(expect.arrayContaining(neu.P));   // « serveur possible » : dans alle, donc exclu
    for (const f of [...neu.alle, ...neu.N]) {
      const c = ["A", "B", "C", "D", "N", "P"].filter((x) => neu[x].includes(f));
      expect(c.length, f).toBe(1);
      expect(ex.has(f) || AUSNAHMEN.includes(f), `${c[0]} ${f}`).toBe(true);
    }
    for (const f of AUSNAHMEN) {   // chaque exception : banc à serveur, hors liste, réglage littéral + mesure de la config effective présents 1 fois
      expect(neu.alle.includes(f), f).toBe(true);
      expect(ex.has(f), f).toBe(false);
      expect(ausnahmeBeweis(fs.readFileSync(path.join(WURZEL, f), "utf8")), f).toBe(true);
    }
    expect(ausnahmeBeweis("rien")).toBe(false);   // témoin
    expect(neu.C, "D1 : le banc oeil (execPath importé + emballage → oeil.mjs → vite preview)").toContain("src/__tests__/v10.oeil-sol-propre-port-libre.test.js");
    expect(neu.A).toContain("src/__tests__/serveur-bouchon-1219.test.js");
    expect(neu.alle).not.toContain("src/__tests__/serveur-ausschluss-1219.test.js");
  }, 240000);

  it("⑤ liste du bus (UNION, COORD3 23:10Z) : chaque nom présent dans l'arbre est exclu ou exception prouvée ; les 3 (A) que l'outil natif ne voit pas sont exclus ; contre-épreuve : sans la classe A → ROUGE", () => {
    const bus = fs.readFileSync(path.join(WURZEL, "docs/c3/BANCS-SERVEUR-VITE-1219.txt"), "utf8").split("\n");
    const sek = {}; let s0 = null;
    for (const l of bus) { const h = /^## (\S+)/.exec(l); if (h) { s0 = h[1]; sek[s0] = []; continue; } if (s0 && l.trim() && !l.startsWith("#")) sek[s0].push(l.trim()); }
    expect(sek.UNION.length).toBeGreaterThan(300);
    const da = sek.UNION.filter((f) => fs.existsSync(path.join(WURZEL, f)));
    const pruefe = (pfade) => { const ex = new Set(pfade); return da.filter((f) => !ex.has(f) && !AUSNAHMEN.includes(f)); };
    const pfade = JSON.parse(JSON_ROH).pfade;
    expect(pruefe(pfade), "noms du bus ni exclus ni exception prouvée").toEqual([]);
    for (const n of ["src/__tests__/mod-rev-ma-design-1111/p002-ist-formular-schliesst.test.js", "src/__tests__/mod-rev-ma-design-1111/p002-zeiten-erfassen-ziel.test.js", "src/__tests__/nuit-1121-ma/teamfil-anhang-doppeltipp.test.js"]) {
      expect(fs.existsSync(path.join(WURZEL, n)), n).toBe(true);
      expect(pfade, n).toContain(n);
    }
    const ohneA = pfade.filter((f) => !GELISTET.A.includes(f));   // contre-épreuve : la classe A retirée du json
    const rot = pruefe(ohneA);
    expect(rot.length).toBeGreaterThan(200);
    expect(() => expect(rot).toEqual([])).toThrow();
  });

  it("⑥ D2 + L2 (K-REVUE-4) : la preuve d'exception n'est pas falsifiable — 8 MUTANTS du texte du banc, chacun ROUGE", () => {
    const f = AUSNAHMEN[0]; const t = fs.readFileSync(path.join(WURZEL, f), "utf8");
    expect(ausnahmeBeweis(t), f).toBe(true);
    const zeile = t.split("\n").find((l) => l.startsWith("const OHNE_DEPS_OPT = "));
    expect(zeile).toBeTruthy();
    const ersetze = (a, b) => { expect(t.split(a).length - 1, a).toBeGreaterThan(0); return t.split(a).join(b); };
    const mutanten = {
      "⑩ dans it.skip": ersetze('it("⑩', 'it.skip("⑩'),
      "⑩ dans it.skipIf(true)": ersetze('it("⑩', 'it.skipIf(true)("⑩'),
      "OHNE_DEPS_OPT retiré des 2 serveurs": ersetze("plugins: [...plugins, OHNE_DEPS_OPT]", "plugins: [...plugins]"),
      "crochet vidé, littéral gardé en commentaire": ersetze(zeile, `const OHNE_DEPS_OPT = { name: "ohne-deps-optimierung-1219", enforce: "post" };   // ${zeile}`),
      // L2 (K-REVUE-4 00:13Z) : ⑩ sous une condition
      "⑩ sous if (ligne d'avant)": ersetze('  it("⑩', '  if (process.env.JAMAIS)\n  it("⑩'),
      "⑩ sous if (même ligne)": ersetze('  it("⑩', '  if (process.env.JAMAIS) it("⑩'),
      "⑩ sous &&": ersetze('  it("⑩', '  process.env.JAMAIS &&\n  it("⑩'),
      "⑩ dans un bloc if { }": ersetze('  it("⑩', '  if (process.env.JAMAIS) {\n  it("⑩').replace(/\n\}\);\s*$/, "\n}\n});\n"),
    };
    expect(Object.keys(mutanten).length).toBe(8);
    for (const [n, m] of Object.entries(mutanten)) { expect(m).not.toBe(t); expect(ausnahmeBeweis(m), n).toBe(false); }
  });

  it("③ (A) prouvé : vite.config.js monte paieBouchonVite, actif sous vitest ; la contre-épreuve existe (bouchon + mutant)", () => {
    const cfg = fs.readFileSync(path.join(WURZEL, "vite.config.js"), "utf8");
    expect(cfg).toMatch(/import \{ paieBouchonVite \} from '\.\/scripts\/paie-garde\.vite\.mjs'/);
    expect(cfg).toMatch(/^\s*plugins: \[paieBouchonVite\(\),/m);
    const vite = fs.readFileSync(path.join(WURZEL, "scripts/paie-garde.vite.mjs"), "utf8");
    expect(vite).toMatch(/apply: \(\) => !!process\.env\.VITEST && process\.env\.PAIE_ECHT !== "1",/);
    expect(process.env.VITEST).toBeTruthy();
    expect(process.env.PAIE_ECHT).not.toBe("1");
    const ce = fs.readFileSync(path.join(WURZEL, "src/__tests__/serveur-bouchon-1219.test.js"), "utf8");
    for (const t of ["② module de paie SYNTHÉTIQUE : la requête renvoie le BOUCHON", "③ MUTANT : sans le plugin", "④ requête DIRECTE", "⑤ FILET", "expect(groesse(journal())).toBe(vorher)"]) expect(ce).toContain(t);
  });

  it("④ classement de bancs synthétiques ; un banc-serveur nouveau sans bouchon → NON PROUVÉ (B), jamais (A)", () => {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), "serveur-ausschluss-1219-")); DIRS.push(d);
    expect(/lohn/i.test(d)).toBe(false);
    const W = 'const W = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");\n';
    const kopf = 'import path from "node:path"; import { fileURLToPath } from "node:url";\n' + `import { ${CS} } from "vite";\n`;
    const dateien = {
      "t/a-repo.test.js": kopf + W + `await ${CS}({ root: W, configFile: path.join(W, "vite.config.js") });\n`,
      "t/a-standard.test.js": kopf + `await ${CS}({ server: { port: 0 } });\n`,
      "t/b-false.test.js": kopf + `await ${CS}({ configFile: false, plugins: [] });\n`,
      "t/b-fremd.test.js": kopf + 'import os from "node:os";\nconst T = os.tmpdir();\n' + `await ${CS}({ root: T, configFile: path.join(T, "vite.config.js") });\n`,
      "t/a-inline.test.js": kopf + 'import { paieBouchonVite } from "../scripts/paie-garde.vite.mjs";\n' + `await ${CS}({ configFile: false, plugins: [paieBouchonVite()] });\n`,
      "t/_hilfe.js": kopf + `export const starte = () => ${CS}({ configFile: false });\n`,
      "t/b-hilfe.test.js": 'import { starte } from "./_hilfe.js";\nawait starte();\n',
      "t/c-fils.test.js": `import { ${SP} } from "node:child_process";\n${SP}("npx", ["vite", "--port", "0"]);\n`,
      "t/d-dist.test.js": 'import http from "node:http"; import fs from "node:fs";\n' + `http.${CS}((q, r) => r.end(fs.readFileSync("dist" + q.url)));\n`,
      "t/d-natif.test.js": 'import http from "node:http"; import fs from "node:fs";\n' + `const { ${RD} } = await import("${RD}");\nhttp.${CS}((q, r) => r.end(fs.readFileSync("dist" + q.url)));\n`,
      "t/n-neutre.test.js": 'import http from "node:http";\n' + `http.${CS}((q, r) => { r.writeHead(200); r.end("ok"); });\n`,
      "t/rien.test.js": 'export const x = 1;\n',
      // D1 (K-REVUE-4 23:31Z) : lancements cachés — tous suivis jusqu'au serveur (C), ou classés « serveur possible » (P), jamais ignorés
      "s/srv.mjs": kopf + `await ${CS}({ configFile: false });\n`,
      "t/c-execpath.test.js": `import process, { execPath } from "node:process";\nimport { ${SP}Sync } from "node:child_process";\nfunction jouer(args) { return ${SP}Sync(execPath, args, { encoding: "utf8" }); }\njouer(["s/srv.mjs", "--serveur"]);\n`,
      "t/c-execpath-als.test.js": `import { execPath as NODE } from "node:process";\nimport { ${SP}Sync } from "node:child_process";\n${SP}Sync(NODE, ["s/srv.mjs"]);\n`,
      "t/_lanceur.js": `import { ${SP}Sync } from "node:child_process";\nexport function lance(a) { return ${SP}Sync(process.execPath, a); }\n`,
      "t/c-hilfe-emb.test.js": 'import { lance } from "./_lanceur.js";\nlance(["s/srv.mjs"]);\n',
      "t/c-join.test.js": 'import path from "node:path";\n' + `import { ${SP}Sync } from "node:child_process";\n${SP}Sync(process.execPath, [path.join("s", "srv.mjs")]);\n`,
      "t/c-tpl.test.js": `import { ${SP}Sync } from "node:child_process";\nconst W = process.cwd();\n${SP}Sync(process.execPath, [\`\${W}/s/srv.mjs\`]);\n`,
      "t/c-var-args.test.js": `import { ${SP}Sync } from "node:child_process";\nconst A = ["s/srv.mjs", "--x"];\n${SP}Sync(process.execPath, A);\n`,
      "t/c-npm.test.js": `import { ${SP}Sync } from "node:child_process";\nconst npm = "npm";\n${SP}Sync(npm, ["run", "dev"]);\n`,
      "t/c-exec.test.js": `import { ${EX} } from "node:child_process";\n${EX}("npx vite --port 0");\n`,
      "t/p-unbekannt.test.js": `import cp from "node:child_process";\nconst cmd = process.argv[5];\ncp.${SP}(cmd, []);\n`,
      // L1 (K-REVUE-4 00:13Z) : les 5 formes qui s'échappaient → C ; un appel par crochets non littéraux → P ; git sous un alias → rien
      "t/c-alias.test.js": `import { ${SP}Sync as los } from "node:child_process";\nlos(process.execPath, ["s/srv.mjs"]);\n`,
      "t/c-crochets.test.js": `import cp from "node:child_process";\ncp["${SP}Sync"](process.execPath, ["s/srv.mjs"]);\n`,
      "t/c-worker.test.js": 'import { Worker } from "node:worker_threads";\nnew Worker(new URL("../s/srv.mjs", import.meta.url));\n',
      "t/c-join-tableau.test.js": `import { ${SP}Sync } from "node:child_process";\nconst a = ["s", "srv.mjs"].join("/");\n${SP}Sync(process.execPath, [a]);\n`,
      "t/c-promisify.test.js": `import { promisify } from "node:util";\nimport { ${EX}File } from "node:child_process";\nconst run = promisify(${EX}File);\nawait run(process.execPath, ["s/srv.mjs"]);\n`,
      "t/p-crochets.test.js": `import * as cp from "node:child_process";\nconst k = process.argv[3];\ncp[k](process.execPath, ["s/srv.mjs"]);\n`,
      "t/git-alias.test.js": `import { ${EX}FileSync as __execFile } from "node:child_process";\n__execFile("git", ["status"]);\n`,
      "t/chaine.test.js": `export const s = "${SP}Sync(process.execPath, [\\"s/srv.mjs\\"])";\n`,
      "t/p-fehlt.test.js": `import { ${SP}Sync } from "node:child_process";\n${SP}Sync(process.execPath, ["s/fehlt.mjs"]);\n`,
    };
    for (const [f, t] of Object.entries(dateien)) { fs.mkdirSync(path.join(d, path.dirname(f)), { recursive: true }); fs.writeFileSync(path.join(d, f), t); }
    const r = klassieren(d, Object.keys(dateien));
    expect(r.A).toEqual(["t/a-inline.test.js", "t/a-repo.test.js", "t/a-standard.test.js"]);
    expect(r.B).toEqual(["t/b-false.test.js", "t/b-fremd.test.js", "t/b-hilfe.test.js"]);
    expect(r.C).toEqual(["t/c-alias.test.js", "t/c-crochets.test.js", "t/c-exec.test.js", "t/c-execpath-als.test.js", "t/c-execpath.test.js", "t/c-fils.test.js", "t/c-hilfe-emb.test.js", "t/c-join-tableau.test.js", "t/c-join.test.js", "t/c-npm.test.js", "t/c-promisify.test.js", "t/c-tpl.test.js", "t/c-var-args.test.js", "t/c-worker.test.js"]);   // D1 + L1   // D1 : execPath importé + emballage, aide importée, join, gabarit, arguments en variable, npm en variable, exec(
    expect(r.P).toEqual(["t/p-crochets.test.js", "t/p-fehlt.test.js", "t/p-unbekannt.test.js"]);
    for (const f of ["t/git-alias.test.js", "t/chaine.test.js"]) expect(r.alle.includes(f) || r.N.includes(f), f).toBe(false);   // git n'est pas node ; un lancement DANS une chaîne n'est pas un appel   // D1 : non suivable → « serveur possible », EXCLU (pas ignoré)
    expect(r.D).toEqual(["t/d-dist.test.js", "t/d-natif.test.js"]);
    expect(r.Dnatif).toEqual(["t/d-natif.test.js"]);   // RÈGLE NATIF : marqué par le nom, sans traitement (K-NATIF-GARDE)
    expect(r.N).toEqual(["t/n-neutre.test.js"]);
    // un banc-serveur NOUVEAU sans bouchon, absent d'une liste « figée » d'hier → nommé NON PROUVÉ par l'écart, jamais accepté
    const gestern = { ...r, B: r.B.filter((f) => f !== "t/b-false.test.js") };
    expect(r.B.filter((f) => !gestern.B.includes(f))).toEqual(["t/b-false.test.js"]);
    expect(ausschluss(r)).toEqual([...r.A, ...r.B, ...r.C, ...r.D, ...r.N, ...r.P].sort());
    expect(ausschluss(r).length).toBe(26);   // 3 A + 3 B + 14 C + 2 D + 1 N + 3 P
    expect(ausschluss(r)).toEqual(expect.arrayContaining(["t/c-execpath.test.js", "t/c-hilfe-emb.test.js", "t/p-unbekannt.test.js", "t/n-neutre.test.js"]));   // COORD3 23:10Z : toutes les classes
  });
});
