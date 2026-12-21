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
    // une aide FICTIVE (sous /tmp, comme l'aide commune des bancs PGlite) : import statique du paquet, par son nom puis par le chemin
    // node_modules du dépôt → refusée avant toute évaluation (liaison ESM), PGlite jamais exécuté. Aucun fichier PGlite du dépôt n'est
    // nommé dans ce banc (sinon la règle « chargeur par processus » le prendrait, à raison).
    const d = fs.mkdtempSync(path.join(os.tmpdir(), "ausschluss-1219-")); ERSTELLT.push(d);
    const paketDatei = new URL(`file://${path.join(WURZEL, "node_modules", PAKET, "dist", "index.js")}`).href;
    for (const [name, spez] of [["hilfe-name.mjs", PAKET], ["hilfe-pfad.mjs", paketDatei]]) {
      const hilfe = path.join(d, name); fs.writeFileSync(hilfe, `import { PGlite } from ${JSON.stringify(spez)};\nexport default PGlite;\n`);
      const h = lauf(process.execPath, ["--import", WACHE, "--input-type=module", "-e", `await import(${JSON.stringify(new URL(`file://${hilfe}`).href)});`], { env: { NODE_OPTIONS: "" } });
      expect(h.rc, name).not.toBe(0); expect(h.out, name).toMatch(REFUS);
    }
    const p = lauf(process.execPath, ["--import", WACHE, "--input-type=module", "-e", `await import(${JSON.stringify(PAKET)});`], { env: { NODE_OPTIONS: "" } });
    expect(p.rc).not.toBe(0); expect(p.out).toMatch(REFUS);
  }, 180000);

  // LIMITE (K-REVUE-3 D2, écrite) : la détection est STATIQUE. Un chemin CALCULÉ À L'EXÉCUTION (concaténation de variables, boucle,
  // lecture d'un fichier, argument reçu) n'est pas vu ; le filet est alors la garde (refus PGlite à la résolution et à la lecture, n°46)
  // et, à venir, la transmission de la wache aux processus fils (NODE_OPTIONS).
  it("chargeur par PROCESSUS (K-REVUE-3) : p031 est listé ; les 5 non-chargeurs relevés ne le sont pas", () => {
    const alle = new Set(g().alle);
    expect(PFADE).toContain("src/__tests__/zero-ouv-1111/p031-welt-wochen-winterzeit.test.js");
    expect(g().prozess).toContain("src/__tests__/zero-ouv-1111/p031-welt-wochen-winterzeit.test.js");
    // non-chargeurs : ils nomment des scripts comme DONNÉES (listes, motifs) ou en commentaire, sans les charger par cette ligne
    for (const f of ["src/__tests__/eventlog-direkt-garde.test.js", "src/__tests__/r35-geburtstagsgruss-ohne-schleife.test.js",
      "scripts/c2-allumage-post-pose/post-pose.chromium.test.mjs", "src/modules/v2/ansicht/inverse/__tests__/inverse-reel-1219.test.jsx",
      "src/lib/__tests__/p15-verlauf-tabelle.test.js"]) {
      expect(fs.existsSync(path.join(WURZEL, f)), f).toBe(true);
      expect(alle.has(f), f).toBe(false);
    }
    // K-REVUE-3 D2 : les 11 chargeurs par variable / segments / constante / env sont listés
    for (const f of ["src/__tests__/hotfix-1113/sicht/planungsassistent-sicht-browser.test.js", "src/__tests__/hotfix-1311-quelle-dokumente/quelle-dokumente-browser.test.js",
      "src/__tests__/sicht-39-d15/sicht-39-d15-browser.test.js", "src/modules/stammdaten/__tests__/perf-stamm-1111/stamm-oeffnen-browser.test.js",
      "src/modules/ln/__tests__/hotfix-1113-register-v5-browser.test.js", "src/modules/ln/__tests__/hotfix-1113-register-v5-rendu-browser.test.js",
      "src/__tests__/hotfix-ln-papier-3-1113/sicht/lnp3-sicht-browser.test.js", "src/__tests__/u-app3-1111/gf-l-04-schalter.test.js",
      "src/__tests__/recette-r7-1218/zwei-tabs-trocken.test.js", "src/__tests__/recette-r7-1218/zwei-tabs-schirme-trocken.test.js",
      "src/__tests__/m3-vitesse-w1-37/wochenplan-verlauf-seite-nav.test.js"]) expect(PFADE, f).toContain(f);
    // les 5 écartés après lecture par K-REVUE-3, par la règle (aucune arête vers la fermeture) :
    //  eventlog-direkt-garde : ~90 scripts nommés en DONNÉES (listes lues), jamais dans un lancement ni lié à une variable lancée ;
    //  pglite-ausschluss-1219 (ce banc) : ne lance que vitest/node sur des fichiers FICTIFS de /tmp ou des fichiers hors fermeture ;
    //  v10.porte-phantome, f22b-eslint, ein-ausfuehrer-r6 : lancent node/eslint sur des fichiers hors fermeture PGlite.
    for (const f of ["src/__tests__/eventlog-direkt-garde.test.js", SELBST, "src/__tests__/v10.porte-phantome-rejeu-n436-n437.test.js",
      "src/modules/kraftstoff/__tests__/f22b-eslint-kraftstoff-null.test.js", "src/modules/v2/ausfuehrung/__tests__/ein-ausfuehrer-r6-1219.test.js"]) {
      expect(fs.existsSync(path.join(WURZEL, f)), f).toBe(true);
      expect(alle.has(f), f).toBe(false);
      expect((g().pdeps.get(f) || []).filter((z) => g().huelle.has(z)), f).toEqual([]);
    }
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
    // chargeur INDIRECT SYNTHÉTIQUE par processus (jamais lancé) : le script nommé dans une URL calculée, dans une chaîne de script
    // passée à node -e ; un banc qui nomme le même script en DONNÉE (liste) ou en commentaire, sans le charger, n'est pas pris.
    w("scripts/w/welt-x.mjs", `import { PGlite } from "${PAKET}";\nexport const weltBauen = () => new PGlite();\n`);
    const Q = "`";
    w("src/c/prozess.test.js", [
      `import { execFileSync } from "node:child_process";`,
      `const script = ${Q}const m = await import(\${JSON.stringify(new URL("../../scripts/w/welt-x.mjs", import.meta.url).href)}); await m.weltBauen();${Q};`,
      `export const lauf = () => execFileSync(process.execPath, ["--input-type=module", "-e", script], { env: { ...process.env } });`, ""].join("\n"));
    w("src/c/daten.test.js", [
      `import { execFileSync } from "node:child_process";`,
      `export const LISTE = ["scripts/w/welt-x.mjs"];   // une donnée, pas un chargement`,
      `// await import(new URL("../../scripts/w/welt-x.mjs", import.meta.url).href)`,
      `export const lauf = () => execFileSync(process.execPath, ["-e", "1"]);`, ""].join("\n"));
    execFileSync("git", ["add", "src", "scripts"], { cwd: d });
    // K-REVUE-3 D2 — les 4 formes (jamais lancées) : (i) chemin construit sur une ligne, lancé sur une autre ; (ii) path.join en
    // segments dans les args ; (iii) chaîne dans une constante, lancée par "node" plus bas ; (iv) chemin passé par l'env à un fils vitest.
    w("src/f/i.test.js", [`import path from "node:path"; import { execFileSync } from "node:child_process";`,
      `const SKRIPT = path.join("src", "f", "rendu-i.mjs");`, `export const lauf = () =>`, `  execFileSync(process.execPath, [SKRIPT, "--x"]);`, ""].join("\n"));
    w("src/f/rendu-i.mjs", `import { weltBauen } from "../../scripts/w/welt-x.mjs";\nweltBauen();\n`);
    w("src/f/ii.test.js", [`import path from "node:path"; import { execFileSync } from "node:child_process";`,
      `export const lauf = () => execFileSync(process.execPath, [path.join(ROOT, "scripts", "w", "welt-x.mjs"), "--y"]);`, ""].join("\n"));
    w("src/f/iii.test.js", [`import { spawnSync } from "node:child_process";`, `const SCRIPT = "scripts/w/welt-x.mjs";`,
      `const ohne = (e) => ({ ...e });`, `export const lauf = () => spawnSync("node",`, `  [SCRIPT], { env: ohne(process.env) });`, ""].join("\n"));
    w("src/f/iv.test.js", [`import { spawnSync } from "node:child_process";`, `const LANCEUR = "src/f/lanceur.test.js";`,
      `export const lauf = () => spawnSync("node_modules/.bin/vitest", ["run", LANCEUR], {`, `  env: { ...process.env, SONDE: "scripts/w/welt-x.mjs" },`, `});`, ""].join("\n"));
    // témoins écartés : mêmes chemins en DONNÉE (variable jamais lancée) et en COMMENTAIRE, dans un fichier qui lance node
    w("src/f/donnee.test.js", [`import path from "node:path"; import { execFileSync } from "node:child_process";`,
      `const LISTE = [path.join("scripts", "w", "welt-x.mjs"), "src/f/rendu-i.mjs"];   // une donnée`,
      `// execFileSync(process.execPath, [path.join("scripts", "w", "welt-x.mjs")]);`,
      `export const n = LISTE.length; export const lauf = () => execFileSync(process.execPath, ["-e", "1"]);`, ""].join("\n"));
    execFileSync("git", ["add", "src", "scripts"], { cwd: d });
    const gp = graphe(d);
    expect(gp.prozess).toEqual(["src/c/prozess.test.js", "src/f/i.test.js", "src/f/ii.test.js", "src/f/iii.test.js", "src/f/iv.test.js"]);   // détectés
    expect(gp.alle).not.toContain("src/c/daten.test.js");     // donnée / commentaire : écarté
    expect(gp.alle).not.toContain("src/f/donnee.test.js");    // donnée / commentaire : écarté
    expect(abgleich(gj.alle, gp.alle).fehlt).toEqual(["src/b/neu.test.js", "src/c/prozess.test.js", "src/f/i.test.js", "src/f/ii.test.js", "src/f/iii.test.js", "src/f/iv.test.js"]);   // non listés → ROUGE
  }, 180000);
});
