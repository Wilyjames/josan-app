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
// Ce banc ne lance aucun serveur ni aucun autre banc. Les noms de paie sont écartés par le nom avant lecture (script, pathspec n°47).
import { describe, it, expect, afterAll } from "vitest";
import { execFileSync } from "node:child_process";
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

const BANK = "**/*[lL][oO][hH][nN]*/**,**/*[lL][oO][hH][nN]*";
const ohneVitestEnv = () => Object.fromEntries(Object.entries(process.env).filter(([x]) => !/^(VITEST|__VITEST|TEST$|NODE_ENV$)/.test(x)));
/** Les fichiers que vitest sélectionne par défaut (`vitest list --filesOnly`, rien n'est lancé ; le fils hérite de la wache par NODE_OPTIONS). */
function auswahl() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "serveur-ausschluss-1219-")); DIRS.push(d);
  const j = path.join(d, "liste.json");
  try { execFileSync(process.execPath, ["node_modules/.bin/vitest", "list", "--filesOnly", `--json=${j}`], { cwd: WURZEL, stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 28, env: { ...ohneVitestEnv(), BANK_AUSSCHLUSS: BANK } }); }
  catch (e) { throw new Error(`vitest list : rc ${e.status} ${String(e.stderr).slice(-300)}`); }
  return new Set(JSON.parse(fs.readFileSync(j, "utf8")).map((x) => path.relative(WURZEL, x.file).split(path.sep).join("/")));
}

describe(`NON PROUVÉ (serveur sans bouchon, n°52) : ${JSON.parse(JSON_ROH).anzahl} bancs hors suite (tous les bancs à serveur, moins les exceptions prouvées)`, () => {
  it("④ vitest ne les sélectionne pas par défaut (vite.config.js lit la liste) ; les bancs (A) et les témoins, si", () => {
    const cfg = fs.readFileSync(path.join(WURZEL, "vite.config.js"), "utf8");
    expect(cfg).toContain("...JSON.parse(fs.readFileSync(new URL('./scripts/serveur-ausschluss-1219.json', import.meta.url), 'utf8')).pfade,");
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
    for (const f of [...neu.alle, ...neu.N]) {
      const c = ["A", "B", "C", "D", "N"].filter((x) => neu[x].includes(f));
      expect(c.length, f).toBe(1);
      expect(ex.has(f) || AUSNAHMEN.includes(f), `${c[0]} ${f}`).toBe(true);
    }
    for (const f of AUSNAHMEN) {   // chaque exception : banc à serveur, hors liste, réglage littéral + mesure de la config effective présents 1 fois
      expect(neu.alle.includes(f), f).toBe(true);
      expect(ex.has(f), f).toBe(false);
      expect(ausnahmeBeweis(fs.readFileSync(path.join(WURZEL, f), "utf8")), f).toBe(true);
    }
    expect(ausnahmeBeweis("rien")).toBe(false);   // témoin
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
    };
    for (const [f, t] of Object.entries(dateien)) { fs.mkdirSync(path.join(d, path.dirname(f)), { recursive: true }); fs.writeFileSync(path.join(d, f), t); }
    const r = klassieren(d, Object.keys(dateien));
    expect(r.A).toEqual(["t/a-inline.test.js", "t/a-repo.test.js", "t/a-standard.test.js"]);
    expect(r.B).toEqual(["t/b-false.test.js", "t/b-fremd.test.js", "t/b-hilfe.test.js"]);
    expect(r.C).toEqual(["t/c-fils.test.js"]);
    expect(r.D).toEqual(["t/d-dist.test.js", "t/d-natif.test.js"]);
    expect(r.Dnatif).toEqual(["t/d-natif.test.js"]);   // RÈGLE NATIF : marqué par le nom, sans traitement (K-NATIF-GARDE)
    expect(r.N).toEqual(["t/n-neutre.test.js"]);
    // un banc-serveur NOUVEAU sans bouchon, absent d'une liste « figée » d'hier → nommé NON PROUVÉ par l'écart, jamais accepté
    const gestern = { ...r, B: r.B.filter((f) => f !== "t/b-false.test.js") };
    expect(r.B.filter((f) => !gestern.B.includes(f))).toEqual(["t/b-false.test.js"]);
    expect(ausschluss(r)).toEqual(["t/a-inline.test.js", "t/a-repo.test.js", "t/a-standard.test.js", "t/b-false.test.js", "t/b-fremd.test.js", "t/b-hilfe.test.js", "t/c-fils.test.js", "t/d-dist.test.js", "t/d-natif.test.js", "t/n-neutre.test.js"]);   // COORD3 23:10Z : toutes les classes
  });
});
