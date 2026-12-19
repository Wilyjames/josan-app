// n°48 (COORD2 19:40Z) — COMPTEUR À PART des bancs PGlite sortis de la suite par défaut (NON PROUVÉ (PGlite, n°46)).
//  ① scripts/pglite-ausschluss-1219.json = liste régénérée (docs/c3/garde-pglite-1219-bancs.txt = graphe d'imports) : pas de dérive ;
//     un banc PGlite qui apparaît sans être listé → ROUGE ; une entrée qui ne charge pas PGlite → ROUGE ;
//  ② chaque entrée existe et charge PGlite (direct ou via une aide) ;
//  ③ vitest ne les sélectionne pas par défaut (`vitest list --filesOnly`, rien n'est lancé) ;
//  ④ lancé explicitement, un banc listé échoue BRUYAMMENT ; la garde refuse PGlite à la résolution (fils, wache commune).
// Ce banc ne charge jamais PGlite. Les noms de paie sont écartés par le nom avant lecture (script, pathspec n°47).
import { describe, it, expect, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { graphe, ausTxt, txtAus, jsonAus, LISTE_TXT, LISTE_JSON } from "../../scripts/pglite-ausschluss-1219.mjs";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const WACHE = path.join(WURZEL, "scripts/paie-garde.wache.mjs");
const JSON_ROH = fs.readFileSync(path.join(WURZEL, LISTE_JSON), "utf8");
const PFADE = JSON.parse(JSON_ROH).pfade;
const N = PFADE.length;
const REFUS = /garde : PGlite refusé \(n°46\)/;
const PAKET = ["@electric-sql", "pglite"].join("/");
const SELBST = "src/__tests__/pglite-ausschluss-1219.test.js";
const BANK = "**/*[lL][oO][hH][nN]*/**,**/*[lL][oO][hH][nN]*";
const ohneVitestEnv = () => Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VITEST|__VITEST|TEST$|NODE_ENV$)/.test(k)));
const lauf = (bin, args, { env = {}, cwd = WURZEL } = {}) => { try { return { rc: 0, out: execFileSync(bin, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 28, env: { ...ohneVitestEnv(), ...env } }) }; } catch (e) { return { rc: e.status, out: String(e.stdout) + String(e.stderr) }; } };
/** Écart liste ↔ graphe : fehlt = banc PGlite non listé ; zuviel = entrée qui ne charge pas PGlite. */
const abgleich = (liste, alle) => ({ fehlt: alle.filter((f) => !liste.includes(f)), zuviel: liste.filter((f) => !alle.includes(f)) });
const ERSTELLT = [];
afterAll(() => { for (const d of ERSTELLT.splice(0)) if (path.basename(d).startsWith("ausschluss-1219-") && path.dirname(d) === os.tmpdir() && !/lohn/i.test(d)) fs.rmSync(d, { recursive: true, force: true }); });

let G = null;
const g = () => (G ??= graphe(WURZEL));
/** Les fichiers que vitest sélectionne par défaut (`vitest list --filesOnly`, rien n'est lancé). */
let AUSWAHL = null;
const auswahl = () => {
  if (AUSWAHL) return AUSWAHL;
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "ausschluss-1219-")); ERSTELLT.push(d);
  const j = path.join(d, "liste.json");
  const r = lauf(process.execPath, ["node_modules/.bin/vitest", "list", "--filesOnly", `--json=${j}`], { env: { BANK_AUSSCHLUSS: BANK } });
  expect(r.rc, r.out.slice(-400)).toBe(0);
  return (AUSWAHL = new Set(JSON.parse(fs.readFileSync(j, "utf8")).map((x) => path.relative(WURZEL, x.file).split(path.sep).join("/"))));
};

describe(`NON PROUVÉ (PGlite, n°46) : ${N} bancs hors suite`, () => {
  it(`① pas de dérive : ${LISTE_JSON} = liste régénérée = graphe d'imports (${N} entrées, triées, sans doublon)`, () => {
    const txt = fs.readFileSync(path.join(WURZEL, LISTE_TXT), "utf8");
    expect(JSON_ROH).toBe(jsonAus(ausTxt(txt)));
    expect(txt).toBe(txtAus(g()));
    expect(PFADE).toEqual([...new Set(PFADE)].sort());
    expect(abgleich(PFADE, g().alle)).toEqual({ fehlt: [], zuviel: [] });
    expect(N).toBeGreaterThan(0);
  }, 180000);

  it("② chaque entrée existe et charge PGlite (direct ou via une aide) ; ce banc n'en est pas", () => {
    const alle = new Set(g().alle);
    for (const p of PFADE) { expect(fs.existsSync(path.join(WURZEL, p)), p).toBe(true); expect(alle.has(p), p).toBe(true); }
    expect(alle.has(SELBST)).toBe(false);
    expect(alle.has("src/__tests__/garde-pglite-1219.test.js")).toBe(false);
  }, 180000);

  it("③ vitest ne les sélectionne pas par défaut (vitest list --filesOnly, rien n'est lancé) ; témoin : ce banc est sélectionné", () => {
    const gewaehlt = auswahl();
    expect(gewaehlt.has(SELBST)).toBe(true);
    expect(PFADE.filter((p) => gewaehlt.has(p))).toEqual([]);
  }, 180000);

  it("④ lancé explicitement : un banc listé échoue bruyamment (rc≠0) ; l'aide PGlite, importée sous la wache commune, est refusée à la résolution", () => {
    const opfer = PFADE[0];
    // verrou : on ne lance le banc listé QUE s'il est exclu (sinon on échoue ici, sans rien lancer : jamais un banc PGlite exécuté)
    expect(auswahl().has(opfer), `${opfer} sélectionné par vitest : lancement refusé`).toBe(false);
    const r = lauf(process.execPath, ["node_modules/.bin/vitest", "run", opfer, "--maxWorkers=1"], { env: { BANK_AUSSCHLUSS: BANK } });
    expect(r.rc).not.toBe(0);
    expect(r.out).toMatch(/No test files found/);
    // l'aide commune des bancs PGlite : import statique du paquet → refusé avant toute évaluation (liaison ESM), PGlite jamais exécuté
    const hilfe = path.join(WURZEL, "src/__tests__/_pglite-modell.js");
    const h = lauf(process.execPath, ["--import", WACHE, "--input-type=module", "-e", `await import(${JSON.stringify(new URL(`file://${hilfe}`).href)});`], { env: { NODE_OPTIONS: "" } });
    expect(h.rc).not.toBe(0); expect(h.out).toMatch(REFUS);
    const p = lauf(process.execPath, ["--import", WACHE, "--input-type=module", "-e", `await import(${JSON.stringify(PAKET)});`], { env: { NODE_OPTIONS: "" } });
    expect(p.rc).not.toBe(0); expect(p.out).toMatch(REFUS);
  }, 180000);

  it("contre-épreuves (dépôt jetable) : entrée retirée → ROUGE ; entrée en trop → ROUGE ; banc PGlite fictif non listé → ROUGE", () => {
    // sur la vraie liste, en mémoire
    const ohneEins = PFADE.slice(1);
    expect(abgleich(ohneEins, g().alle).fehlt).toEqual([PFADE[0]]);
    expect(jsonAus(ohneEins)).not.toBe(JSON_ROH);
    expect(abgleich([...PFADE, SELBST].sort(), g().alle).zuviel).toEqual([SELBST]);
    // dépôt jetable : un banc PGlite fictif, une aide, un banc neutre
    const d = fs.mkdtempSync(path.join(os.tmpdir(), "ausschluss-1219-")); ERSTELLT.push(d);
    const w = (rel, txt) => { const f = path.join(d, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, txt); };
    w("src/a/direkt.test.js", `import { PGlite } from "${PAKET}";\nexport const x = PGlite;\n`);
    w("src/a/_hilfe.js", `export { PGlite } from "${PAKET}/template";\n`);
    w("src/a/indirekt.test.js", `import { PGlite } from "./_hilfe.js";\nexport const y = PGlite;\n`);
    w("src/a/neutre.test.js", `import path from "node:path";\nexport const z = path.sep; // ${PAKET} en commentaire seulement\n`);
    execFileSync("git", ["init", "-q"], { cwd: d }); execFileSync("git", ["add", "src"], { cwd: d });
    const gj = graphe(d);
    expect(gj.direkt).toEqual(["src/a/direkt.test.js"]);
    expect(gj.indirekt).toEqual(["src/a/indirekt.test.js"]);
    expect(abgleich(["src/a/direkt.test.js"], gj.alle).fehlt).toEqual(["src/a/indirekt.test.js"]);   // banc PGlite non listé → ROUGE
    expect(abgleich([...gj.alle, "src/a/neutre.test.js"], gj.alle).zuviel).toEqual(["src/a/neutre.test.js"]);   // entrée en trop → ROUGE
    w("src/b/neu.test.js", `const m = await import("${PAKET}");\nexport default m;\n`); execFileSync("git", ["add", "src"], { cwd: d });
    expect(abgleich(gj.alle, graphe(d).alle).fehlt).toEqual(["src/b/neu.test.js"]);   // apparu, non listé → ROUGE
  }, 180000);
});
