// K-GARDES-T6 (19.12, C3) — R9 de K-REVUE-4 : vite charge vite.config.js en l'ASSEMBLANT (rolldown, configLoader « bundle » par
// défaut) : lecture NATIVE, hors de la wache, pour TOUT banc vitest. Ce banc recalcule EN NODE (sous la wache, sans rien assembler)
// la fermeture LOCALE des imports de vite.config.js, nom testé AVANT chaque accès au disque, et exige : 0 nom de paie, 0 import
// calculé, 0 import relatif non résolu. Racine visée : FERMETURE_WURZEL (worktree détaché) ou, par défaut, ce dépôt.
// Contre-épreuves sur des configs synthétiques (dossier temporaire du système) : paie → ROUGE ; import calculé → ROUGE.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fermetureLokal, verdikt, istPaieName } from "../../../scripts/gardes-t6-1219/fermeture.mjs";

const DEPOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const ZIEL = path.resolve(process.env.FERMETURE_WURZEL || DEPOT);

// EXCEPTION EXACTE (décision COORD3 23:07Z, BESOIN R9 du train 6) — la SEULE admise :
//  · fichier EXACT scripts/paie-garde.mjs (relatif à la racine visée) ;
//  · TEXTE EXACT de la fonction importOhnePaie ci-dessous (octet pour octet ; pas un numéro de ligne), UNE seule occurrence ;
//  · l'import() non littéral doit être DANS cette fonction, avec son paramètre « url » pour argument.
// Justification : import non littéral dans une fonction qu'AUCUN fichier de la fermeture n'appelle (ses appelants sont des scripts
// hors config) ; le bundle de config de rolldown ne peut pas le résoudre, il ne lit donc rien en natif ; à l'exécution, il passe par
// le chargeur de modules de Node, donc sous la wache. Toute autre forme, tout autre fichier, toute 2e occurrence → ROUGE.
const AUSNAHME = {
  datei: "scripts/paie-garde.mjs",
  text: 'async function importOhnePaie(url) {\n  if (!hooksPoses) { const { register } = await import("node:module"); register("./paie-garde.hooks.mjs", import.meta.url); hooksPoses = true; }\n  return import(url);\n}',
};

// EXCEPTIONS DE LIGNE (décision COORD3 23:41Z ⑤) — fichier EXACT + texte EXACT de la ligne, trouvé EXACTEMENT 1 fois, sinon ROUGE.
// Elles couvrent les occurrences sensibles de CETTE ligne seulement (écriture de process.env, ou process.env passé comme valeur).
//  · vite.config.js : n'écrit que des clés qui COMMENCENT par VITE_ (filtre k.startsWith('VITE_') sur la même ligne), lues dans
//    build-schalter.json, et seulement si elles sont absentes ; jamais NODE_OPTIONS ni execArgv.
//  · scripts/lib/banc-ohne-prod.mjs (×3) : umgebungEntschaerfen et buildPruefen n'écrivent que les clés de la constante PAARE
//    (VITE_SUPABASE_URL_PRODUKTION, VITE_SUPABASE_KEY_PRODUKTION, VITE_SUPABASE_URL, VITE_SUPABASE_KEY, VITE_SUPABASE_URL_STAGING,
//    VITE_SUPABASE_KEY_STAGING ; PAARE n'est jamais modifiée) et VITE_UMGEBUNG (littéral) ; aucune clé calculée sans borne.
const ZEILEN_AUSNAHMEN = [
  { datei: "vite.config.js", text: "    for (const [k, v] of Object.entries(bs)) if (k.startsWith('VITE_') && process.env[k] === undefined) process.env[k] = String(v)" },
  { datei: "scripts/lib/banc-ohne-prod.mjs", text: "export function umgebungEntschaerfen(env = process.env) {" },
  { datei: "scripts/lib/banc-ohne-prod.mjs", text: "export function buildPruefen(env, schreiben = process.env) {" },
  { datei: "scripts/lib/banc-ohne-prod.mjs", text: "      const ersetzt = umgebungEntschaerfen(process.env);" },
  //  · scripts/paie-garde.mjs (train 6 ; décision C3 23:49Z) : dans la fonction qui pose les hooks de la garde de base locale, la garde
  //    prend node:module pour registerHooks (refus de résolution du paquet de base locale). Exigée seulement si le fichier est dans la fermeture (absent de la
  //    prod). La liaison « m » est bornée : dans cette fonction, chaque référence doit être m.registerHooks, sinon ROUGE.
  { datei: "scripts/paie-garde.mjs", text: '  const m = process.getBuiltinModule("node:module");', nurWennInFermeture: true, bindung: { name: "m", nurMember: ["registerHooks"] } },
];

// `links` : { chemin relatif NEUTRE du lien : cible (texte) } ; la cible peut porter un nom de paie, elle n'est JAMAIS créée (lien pendant).
function synthetisch(dateien, f, links = {}) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "gardes-t6-r9-"));
  const angelegt = [];
  try {
    for (const [rel, text] of Object.entries(dateien)) {
      if (istPaieName(rel)) throw new Error("une contre-épreuve n'écrit jamais de fichier au nom de paie : " + rel);
      const p = path.join(tmp, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); angelegt.push(p);
    }
    for (const [rel, ziel] of Object.entries(links)) {
      if (istPaieName(rel)) throw new Error("un lien de contre-épreuve porte un nom neutre : " + rel);
      const p = path.join(tmp, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.symlinkSync(ziel, p); angelegt.push(p);
    }
    return f(tmp);
  } finally {
    for (const p of angelegt.reverse()) fs.unlinkSync(p);
    const ordner = new Set();   // tous les dossiers créés entre tmp et chaque fichier (connus : jamais de listage)
    for (const p of angelegt) for (let d = path.dirname(p); d.length > tmp.length && d.startsWith(tmp); d = path.dirname(d)) ordner.add(d);
    for (const d of [...ordner].sort((a, b) => b.length - a.length)) fs.rmdirSync(d);
    fs.rmdirSync(tmp);
  }
}

describe("R9 — fermeture locale de vite.config.js", () => {
  it(`fermeture de ${path.basename(ZIEL)}/vite.config.js : 0 paie, 0 import calculé`, () => {
    const einstieg = path.join(ZIEL, "vite.config.js");
    expect(istPaieName(einstieg)).toBe(false);
    const erg = fermetureLokal(einstieg, { wurzel: ZIEL, ausnahme: AUSNAHME, zeilenAusnahmen: ZEILEN_AUSNAHMEN });
    const v = verdikt(erg);
    // chaque exception de ligne exigée est trouvée 1 fois : 4 (branche, prod) ou 5 (train 6, où scripts/paie-garde.mjs est dans la fermeture)
    expect(erg.ausnahmen.filter((a) => a.zeilenAusnahme).length, v.grund).toBe(ZEILEN_AUSNAHMEN.filter((z) => !z.nurWennInFermeture || erg.dateien.includes(z.datei)).length);
    console.log(`[R9] racine ${ZIEL} : ${erg.dateien.length} fichiers locaux, ${erg.paie.length} paie, ${erg.berechnet.length} calculé(s), ${erg.unaufgeloest.length} non résolu(s)\n[R9] fichiers : ${erg.dateien.join(", ")}\n[R9] paquets externes (non lus) : ${erg.extern.join(", ")}\n[R9] new URL(…, import.meta.url) (non importés) : ${erg.urls.map((u) => `${u.datei}:${u.zeile} ${u.spez}`).join(", ") || "0 trouvé"}\n[R9] ${v.grund}`);
    if (process.env.FERMETURE_BERICHT && !istPaieName(process.env.FERMETURE_BERICHT)) fs.writeFileSync(process.env.FERMETURE_BERICHT, JSON.stringify({ ziel: ZIEL, verdikt: v.grund, ...erg }, null, 1) + "\n");   // relevé pour la note (chemin choisi par le lanceur)
    expect(v.gruen, v.grund).toBe(true);
    expect(erg.dateien[0]).toBe("vite.config.js");
  });

  it("TÉMOIN : config synthétique propre (chaîne, index, json, paquets) → VERT, fermeture exacte", () => {
    synthetisch({
      "vite.config.js": 'import { defineConfig } from "vite";\nimport fs from "node:fs";\nimport { a } from "./lib/a";\nexport default defineConfig({});\n',
      "lib/a.mjs": 'export { b } from "./b";\nimport d from "../daten.json" with { type: "json" };\nexport const a = async () => import("./c.mjs");\n',
      "lib/b/index.js": "export const b = 1;\n",
      "lib/c.mjs": "export const c = require(\"./b/index.js\");\n",
      "daten.json": "{}\n",
    }, (tmp) => {
      const erg = fermetureLokal(path.join(tmp, "vite.config.js"), { wurzel: tmp });
      expect(verdikt(erg).gruen, verdikt(erg).grund).toBe(true);
      expect(erg.dateien.sort()).toEqual(["daten.json", "lib/a.mjs", "lib/b/index.js", "lib/c.mjs", "vite.config.js"]);
      expect(erg.extern).toEqual(["node:fs", "vite"]);
    });
  });

  it("CONTRE-ÉPREUVE paie : la config atteint un nom de paie (direct, par une chaîne, sans « lohn » dans le nom) → ROUGE", () => {
    const faelle = [
      { "vite.config.js": 'import { x } from "./lohnRechner.js";\nexport default {};\n' },
      { "vite.config.js": 'import "./lib/a.mjs";\n', "lib/a.mjs": 'export * from "./tief/LohnSicht";\n' },
      { "vite.config.js": 'const m = await import("./src/lib/woche.js");\n' },
      { "vite.config.js": 'import "./x.mjs";\n', "x.mjs": 'export { AbwesenheitenView } from "./ui/AbwesenheitenView.jsx";\n' },
    ];
    for (const fall of faelle) synthetisch(fall, (tmp) => {
      const erg = fermetureLokal(path.join(tmp, "vite.config.js"), { wurzel: tmp });
      const v = verdikt(erg);
      expect(v.gruen, JSON.stringify(Object.keys(fall))).toBe(false);
      expect(v.grund).toMatch(/^ROUGE \(paie\)/);
    });
  });

  it("CONTRE-ÉPREUVE import calculé : chaîne non littérale, import.meta.glob, require non littéral, « # » → ROUGE NON PROUVÉ", () => {
    const faelle = [
      'const n = "a";\nconst m = await import("./" + n + ".mjs");\nexport default {};\n',
      "const t = `./${process.env.X}.js`;\nawait import(t);\n",
      'const alle = import.meta.glob("./scripts/*.mjs");\n',
      'const r = require(process.env.CFG);\n',
      'import x from "#intern";\n',
    ];
    for (const text of faelle) synthetisch({ "vite.config.js": text }, (tmp) => {
      const v = verdikt(fermetureLokal(path.join(tmp, "vite.config.js"), { wurzel: tmp }));
      expect(v.gruen, text).toBe(false);
      expect(v.grund).toMatch(/NON PROUVÉ \(import calculé\)/);
    });
  });

  it("EXCEPTION EXACTE : admise dans scripts/paie-garde.mjs seule ; ailleurs, en double, ou un autre import calculé → ROUGE", () => {
    const cfg = 'import { a } from "./scripts/paie-garde.mjs";\nexport default {};\n';
    const gut = `let hooksPoses = false;\nexport const a = 1;\nexport ${AUSNAHME.text}\n`;
    // la fonction admise appelle register("./paie-garde.hooks.mjs", import.meta.url), désormais SUIVI : le fichier voisin existe dans chaque cas
    const HOOKS = { "scripts/paie-garde.hooks.mjs": "export {};\n", "lib/scripts/paie-garde.hooks.mjs": "export {};\n" };
    const lauf = (dateien) => synthetisch({ ...HOOKS, ...dateien }, (tmp) => verdikt(fermetureLokal(path.join(tmp, "vite.config.js"), { wurzel: tmp, ausnahme: AUSNAHME })));
    // témoin : le texte exact, une fois, dans le fichier exact → VERT, exception comptée
    const t = lauf({ "vite.config.js": cfg, "scripts/paie-garde.mjs": gut });
    expect(t.gruen, t.grund).toBe(true);
    expect(t.grund).toMatch(/exception exacte admise : scripts\/paie-garde\.mjs:\d+ importOhnePaie/);
    // sans exception passée → ROUGE (le banc ne l'admet pas par défaut)
    synthetisch({ ...HOOKS, "vite.config.js": cfg, "scripts/paie-garde.mjs": gut }, (tmp) => expect(verdikt(fermetureLokal(path.join(tmp, "vite.config.js"), { wurzel: tmp })).gruen).toBe(false));
    const rouges = {
      "même texte dans un AUTRE fichier": { "vite.config.js": 'import { a } from "./scripts/autre-garde.mjs";\n', "scripts/autre-garde.mjs": gut },
      "même nom de fichier dans un autre dossier": { "vite.config.js": 'import { a } from "./lib/scripts/paie-garde.mjs";\n', "lib/scripts/paie-garde.mjs": gut },
      "2e occurrence dans paie-garde.mjs": { "vite.config.js": cfg, "scripts/paie-garde.mjs": `${gut}export function huelle() {\n${AUSNAHME.text}\nreturn importOhnePaie;\n}\n` },
      "autre import calculé dans paie-garde.mjs": { "vite.config.js": cfg, "scripts/paie-garde.mjs": `${gut}export const b = (n) => import("./" + n);\n` },
      "texte modifié (un espace)": { "vite.config.js": cfg, "scripts/paie-garde.mjs": gut.replace("return import(url);", "return import( url);") },
      "argument autre que le paramètre": { "vite.config.js": cfg, "scripts/paie-garde.mjs": `let hooksPoses = false;\nconst x = "y";\nexport const a = 1;\nexport ${AUSNAHME.text.replace("return import(url);", "return import(x);")}\n` },
    };
    for (const [n, d] of Object.entries(rouges)) {
      const v = lauf(d);
      expect(v.gruen, n).toBe(false);
      expect(v.grund, n).toMatch(/NON PROUVÉ \(import calculé\)/);
    }
  });

  it("R1 (K-REVUE-5) : formes d'import calculé → ROUGE NON PROUVÉ ; formes LITTÉRALES suivies (paie atteinte → ROUGE paie)", () => {
    const lauf = (d, links) => synthetisch(d, (tmp) => { const erg = fermetureLokal(path.join(tmp, "vite.config.js"), { wurzel: tmp }); return { erg, v: verdikt(erg) }; }, links);
    const calcules = {
      "import.meta[\"glob\"]": 'const g = import.meta["glob"]("./*.mjs");\n',
      "import.meta[k]": 'const k = "glob";\nconst g = import.meta[k];\n',
      "createRequire puis r(var)": 'import { createRequire } from "node:module";\nconst r = createRequire(import.meta.url);\nconst n = "./a";\nr(n);\n',
      "createRequire(…)(var) direct": 'import { createRequire } from "node:module";\nconst n = "./a";\ncreateRequire(import.meta.url)(n);\n',
      "createRequire passé ailleurs": 'import { createRequire } from "node:module";\nfaire(createRequire(import.meta.url));\nfunction faire(x) { return x; }\n',
      "module.createRequire, alias, var": 'import m from "node:module";\nconst r = m.createRequire(import.meta.url);\nconst q = r;\nq(process.env.X);\n',
      "alias de require, var": 'const q = require;\nq(process.env.X);\n',
      "require passé comme valeur": 'charger(require);\nfunction charger(f) { return f("./x"); }\n',
      "new Function(…import(u))": 'const f = new Function("u", "return import(u)");\n',
      "Function(…) sans new": 'const f = Function("return 1");\n',
      "eval(\"import(…)\")": 'eval("import(\'./x.mjs\')");\n',
      "globalThis.eval": 'globalThis.eval("1");\n',
      "(0, eval)": '(0, eval)("1");\n',
      "register non littéral": 'import { register } from "node:module";\nconst h = "./h.mjs";\nregister(h, import.meta.url);\n',
      "register sans base import.meta.url": 'import { register } from "node:module";\nregister("./h.mjs");\n',
      "module.register non littéral": 'import m from "node:module";\nm.register(process.env.H, import.meta.url);\n',
      // liste blanche (23:41Z) : ces formes littérales ne sont PLUS suivies, elles sont « calculé »
      "createRequire(…)(\"./x\") direct": 'import { createRequire } from "node:module";\ncreateRequire(import.meta.url)("./x.cjs");\n',
      "alias q = require ; q(\"./x\")": 'const q = require;\nq("./x.cjs");\n',
      "alias par affectation": 'let q;\nq = require;\nq("./x.cjs");\n',
      "module.register(\"./x\", import.meta.url)": 'import m from "node:module";\nm.register("./x.mjs", import.meta.url);\n',
    };
    for (const [n, text] of Object.entries(calcules)) {
      const { v } = lauf({ "vite.config.js": text });
      expect(v.gruen, n).toBe(false);
      expect(v.grund, n).toMatch(/NON PROUVÉ \(import calculé\)/);
    }
    // littéraux SUIVIS : la cible neutre entre dans la fermeture ; une cible au nom de paie → ROUGE paie (rien n'est lu)
    const gefolgt = {
      "createRequire puis r(\"./x\")": ['import { createRequire } from "node:module";\nconst r = createRequire(import.meta.url);\nr("./ZIEL");\n', "x.cjs"],
      "register(\"./x\", import.meta.url)": ['import { register } from "node:module";\nregister("./ZIEL", import.meta.url);\n', "x.mjs"],
    };
    for (const [n, [text, ziel]] of Object.entries(gefolgt)) {
      const gut = lauf({ "vite.config.js": text.replace("./ZIEL", "./" + ziel), [ziel]: ziel.endsWith(".cjs") ? "exports.x = 1;\n" : "export {};\n" });
      expect(gut.v.gruen, n + " (neutre) : " + gut.v.grund).toBe(true);
      expect(gut.erg.dateien, n).toContain(ziel);
      const rot = lauf({ "vite.config.js": text.replace("./ZIEL", "./LohnZiel." + ziel.split(".")[1]) });
      expect(rot.v.gruen, n + " (paie)").toBe(false);
      expect(rot.v.grund, n).toMatch(/^ROUGE \(paie\)/);
    }
  });

  it("R2 (K-REVUE-5) : un lien symbolique au nom NEUTRE qui vise un nom de paie → ROUGE paie, sans lecture", () => {
    const lauf = (d, links) => synthetisch(d, (tmp) => verdikt(fermetureLokal(path.join(tmp, "vite.config.js"), { wurzel: tmp })), links);
    // fichier-lien neutre → cible de paie (pendante, jamais créée)
    let v = lauf({ "vite.config.js": 'import "./neutre.mjs";\n' }, { "neutre.mjs": "./verborgen/lohnDaten.mjs" });
    expect(v.gruen).toBe(false); expect(v.grund).toMatch(/^ROUGE \(paie\)/);
    // sans extension : le candidat « neutre.js » est un lien vers une cible de paie
    v = lauf({ "vite.config.js": 'import "./neutre";\n' }, { "neutre.js": "../ailleurs/AbwesenheitenView.jsx" });
    expect(v.gruen).toBe(false); expect(v.grund).toMatch(/^ROUGE \(paie\)/);
    // DOSSIER-lien neutre → dossier de paie : « ./lib/a.mjs » passe par lui
    v = lauf({ "vite.config.js": 'import "./lib/a.mjs";\n' }, { lib: "./Lohnordner" });
    expect(v.gruen).toBe(false); expect(v.grund).toMatch(/^ROUGE \(paie\)/);
    // chaîne de liens : neutre → neutre2 → paie
    v = lauf({ "vite.config.js": 'import "./n1.mjs";\n' }, { "n1.mjs": "./n2.mjs", "n2.mjs": "./tief/lohn.mjs" });
    expect(v.gruen).toBe(false); expect(v.grund).toMatch(/^ROUGE \(paie\)/);
    // l'ENTRÉE elle-même est un lien vers un nom de paie
    synthetisch({}, (tmp) => { const r = verdikt(fermetureLokal(path.join(tmp, "vite.config.js"), { wurzel: tmp })); expect(r.gruen).toBe(false); expect(r.grund).toMatch(/^ROUGE \(paie\)/); }, { "vite.config.js": "./lohn.config.js" });
    // TÉMOIN : lien neutre → fichier neutre → VERT, le fichier RÉEL est dans la fermeture
    synthetisch({ "vite.config.js": 'import "./lien.mjs";\n', "echt/ziel.mjs": "export const z = 1;\n" }, (tmp) => {
      const erg = fermetureLokal(path.join(tmp, "vite.config.js"), { wurzel: tmp });
      expect(verdikt(erg).gruen, verdikt(erg).grund).toBe(true);
      expect(erg.dateien).toContain("echt/ziel.mjs");
    }, { "lien.mjs": "./echt/ziel.mjs" });
  });

  it("D1 (K-REVUE-3) : autres chargeurs de code → ROUGE NON PROUVÉ ; formes littérales suivies ; témoins VERTS", () => {
    const lauf = (d) => synthetisch(d, (tmp) => { const erg = fermetureLokal(path.join(tmp, "vite.config.js"), { wurzel: tmp }); return { erg, v: verdikt(erg) }; });
    const calcules = {
      "1 process.mainModule.require": 'process.mainModule.require("./p.js");\n',
      "2 globalThis.require": 'globalThis.require("./g.js");\n',
      "3 require.main.require non littéral": 'require.main.require(process.env.X);\n',
      "4 module.constructor._load": 'module.constructor._load("./l.js");\n',
      "5 Module._load": 'import Module from "node:module";\nModule._load("./l2.js");\n',
      "6 new Worker(\"./w.js\") (base = cwd)": 'import { Worker } from "node:worker_threads";\nnew Worker("./w.js");\n',
      "7 new Worker(new URL(var, import.meta.url))": 'import { Worker } from "node:worker_threads";\nconst n = "./w2.js";\nnew Worker(new URL(n, import.meta.url));\n',
      "8 new vm.SourceTextModule": 'import vm from "node:vm";\nconst code = "1";\nnew vm.SourceTextModule(code);\n',
      "9 vm.runInThisContext": 'import vm from "node:vm";\nvm.runInThisContext("1");\n',
      "10 setTimeout avec une chaîne": 'setTimeout("x()", 0);\n',
      "11 NODE_OPTIONS = …": 'process.env.NODE_OPTIONS = "--import ./n.mjs";\n',
      "12 process.dlopen": 'process.dlopen(module, "./a.node");\n',
      "require pris comme valeur sur un objet": 'const r = process.mainModule.require;\n',
      "module[\"require\"](…) calculé": 'module["require"]("./x.js");\n',
      "NODE_OPTIONS dans un objet env": 'const env = { ...process.env, NODE_OPTIONS: "--import ./n.mjs" };\n',
      "execArgv.push": 'process.execArgv.push("--import", "./n.mjs");\n',
      "execArgv dans les options d'un Worker": 'import { Worker } from "node:worker_threads";\nnew Worker(new URL("./w3.mjs", import.meta.url), { execArgv: [] });\n',
      "setInterval avec un gabarit": 'setInterval(`x()`, 10);\n',
      "vm par require": 'const { runInNewContext } = require("node:vm");\n',
      "compileFunction importé": 'import { compileFunction } from "node:vm";\ncompileFunction("return 1");\n',
      "Worker sans new": 'import { Worker } from "node:worker_threads";\nWorker("./w.js");\n',
      "new Worker(new URL(littéral)) : import de Worker refusé (23:41Z ①)": 'import { Worker } from "node:worker_threads";\nnew Worker(new URL("./w3.mjs", import.meta.url));\n',
    };
    for (const [n, text] of Object.entries(calcules)) {
      const { v } = lauf({ "vite.config.js": text, "w3.mjs": "export {};\n" });
      expect(v.gruen, n).toBe(false);
      expect(v.grund, n).toMatch(/NON PROUVÉ \(import calculé\)/);
    }
    // formes LITTÉRALES suivies : cible neutre → VERT et listée ; cible au nom de paie → ROUGE (paie)
    const gefolgt = {
      "require.main.require(\"./x\")": ['require.main.require("./ZIEL");\n', "x.cjs"],
      "module.require(\"./x\")": ['module.require("./ZIEL");\n', "x.cjs"],
    };
    for (const [n, [text, ziel]] of Object.entries(gefolgt)) {
      const gut = lauf({ "vite.config.js": text.replace("./ZIEL", "./" + ziel), [ziel]: ziel.endsWith(".cjs") ? "exports.x = 1;\n" : "export {};\n" });
      expect(gut.v.gruen, n + " (neutre) : " + gut.v.grund).toBe(true);
      expect(gut.erg.dateien, n).toContain(ziel);
      const rot = lauf({ "vite.config.js": text.replace("./ZIEL", "./LohnZiel." + ziel.split(".")[1]) });
      expect(rot.v.gruen, n + " (paie)").toBe(false);
      expect(rot.v.grund, n).toMatch(/^ROUGE \(paie\)/);
    }
    // TÉMOINS : formes voisines et inoffensives → VERT
    const temoins = {
      "setTimeout / setInterval avec une flèche ou une fonction": 'setTimeout(() => 1, 0);\nsetInterval(function () { return 2; }, 10);\n',
      "lecture d'une autre variable d'env": 'const h = process.env.HOME;\n',
      "méthode load / requireFoo": 'const o = { load() { return 1; }, requireFoo() { return 2; } };\no.load();\no.requireFoo();\n',
      "threadId et isMainThread de node:worker_threads": 'import { threadId, isMainThread } from "node:worker_threads";\nexport const t = [threadId, isMainThread];\n',
    };
    for (const [n, text] of Object.entries(temoins)) {
      const { v } = lauf({ "vite.config.js": text });
      expect(v.gruen, n + " : " + v.grund).toBe(true);
    }
  });

  it("D2 (K-REVUE-3) + LISTE BLANCHE : V1–V10 et 3 formes de plus → ROUGE ; admissions bornées et témoins → VERT", () => {
    const lauf = (d) => synthetisch(d, (tmp) => verdikt(fermetureLokal(path.join(tmp, "vite.config.js"), { wurzel: tmp })));
    const rouges = {
      "V1 const { require: r } = module": 'const { require: r } = module;\nr("./x.cjs");\n',
      "V2 globalThis[\"req\"+\"uire\"]": 'globalThis["req" + "uire"]("./x.cjs");\n',
      "V3 Reflect.get(module, \"require\")": 'Reflect.get(module, "require")("./x.cjs");\n',
      "V4 import { Worker as W }": 'import { Worker as W } from "node:worker_threads";\nnew W("./x.js");\n',
      "V5 const K = Worker": 'import { Worker } from "node:worker_threads";\nconst K = Worker;\nnew K("./x.js");\n',
      "V6 setTimeout(c, 0) avec une chaîne liée": 'const c = "import(\'./x\')";\nsetTimeout(c, 0);\n',
      "V7 process.env[\"NODE_\"+\"OPTIONS\"] = …": 'process.env["NODE_" + "OPTIONS"] = "--import ./n.mjs";\n',
      "V8 Object.defineProperty(process.env, …)": 'Object.defineProperty(process.env, "NODE_" + "OPTIONS", { value: "--import ./n.mjs" });\n',
      "V10 module.constructor[\"_lo\"+\"ad\"]": 'module.constructor["_lo" + "ad"]("./x.cjs");\n',
      "C3-a alias de global": 'const g = global;\ng.require("./x.cjs");\n',
      "C3-b process.binding": 'process.binding("fs");\n',
      "C3-c const { env } = process ; env.NODE_PATH = …": 'const { env } = process;\nenv.NODE_PATH = "./x";\n',
      "import { env } from node:process": 'import { env } from "node:process";\nenv.NODE_PATH = "./x";\n',
      "process passé comme valeur": 'const p = process;\np.env.NODE_PATH = "./x";\n',
      "écriture process.env.NOM (sans exception)": 'process.env.NODE_PATH = "./x";\n',
      "globalThis[X] avec X non Symbol.for": 'const X = "require";\nglobalThis[X]("./x.cjs");\n',
      "globalThis[X] avec X réaffecté": 'let X = Symbol.for("a");\nX = "require";\nglobalThis[X]("./x.cjs");\n',
      "« module » hors clé format": 'const t = { type: "module" };\n',
      "import de node:worker_threads par défaut": 'import wt from "node:worker_threads";\nexport const t = wt.threadId;\n',
      "import * as de node:worker_threads": 'import * as wt from "node:worker_threads";\nexport const t = wt.threadId;\n',
      "module.exports (CommonJS)": 'module.exports = 1;\n',
      "arguments": 'function f() { return arguments[0]; }\nf();\n',
    };
    for (const [n, text] of Object.entries(rouges)) {
      const v = lauf({ "vite.config.js": text, "x.cjs": "exports.x = 1;\n" });
      expect(v.gruen, n).toBe(false);
      expect(v.grund, n).toMatch(/NON PROUVÉ \(import calculé\)/);
    }
    const temoins = {
      "lectures pures de process.env": 'const a = !!process.env;\nconst b = typeof process.env;\nconst c = process.env.HOME;\nconst d = process.env.VITE_X === "an";\nconst e = typeof process !== "undefined";\n',
      "import process from node:process": 'import process from "node:process";\nconst h = process.env.HOME;\n',
      "globalThis[X] avec const X = Symbol.for(\"…\")": 'const X = Symbol.for("paie-garde.essai");\nglobalThis[X] = true;\nconst v = globalThis[X];\n',
      "format: \"module\" dans un objet": 'export function load() { return { format: "module", shortCircuit: true }; }\n',
      "require(\"./x\") nu et module.require littéral": 'require("./x.cjs");\nmodule.require("./x.cjs");\n',
    };
    for (const [n, text] of Object.entries(temoins)) {
      const v = lauf({ "vite.config.js": text, "x.cjs": "exports.x = 1;\n" });
      expect(v.gruen, n + " : " + v.grund).toBe(true);
    }
  });

  it("EXCEPTIONS DE LIGNE : texte exact 1 fois → VERT ; un caractère changé, doublé, ou absent → ROUGE « exception introuvable »", () => {
    const zeile = ZEILEN_AUSNAHMEN[0];
    const kopf = 'import process from "node:process";\nconst bs = {};\n';
    const lauf = (text, liste) => synthetisch({ "vite.config.js": text }, (tmp) => { const erg = fermetureLokal(path.join(tmp, "vite.config.js"), { wurzel: tmp, zeilenAusnahmen: liste }); return { erg, v: verdikt(erg) }; });
    const gut = lauf(`${kopf}${zeile.text}\n`, [zeile]);
    expect(gut.v.gruen, gut.v.grund).toBe(true);
    expect(gut.erg.ausnahmen.filter((a) => a.zeilenAusnahme && a.gedeckt > 0)).toHaveLength(1);
    // sans l'exception : la même ligne écrit process.env → ROUGE
    expect(lauf(`${kopf}${zeile.text}\n`, []).v.gruen).toBe(false);
    // un caractère changé → l'exception est introuvable ET la ligne reste calculée
    const geaendert = lauf(`${kopf}${zeile.text.replace("'VITE_'", "'VITE'")}\n`, [zeile]);
    expect(geaendert.v.gruen).toBe(false); expect(geaendert.v.grund).toMatch(/exception introuvable/);
    // ligne en double → ROUGE
    const doppelt = lauf(`${kopf}${zeile.text}\n${zeile.text}\n`, [zeile]);
    expect(doppelt.v.gruen).toBe(false); expect(doppelt.v.grund).toMatch(/exception introuvable ou en double \(texte exact trouvé 2 fois/);
    // exception d'un fichier absent de la fermeture → ROUGE
    const fehlt = lauf(`${kopf}${zeile.text}\n`, [zeile, ZEILEN_AUSNAHMEN[1]]);
    expect(fehlt.v.gruen).toBe(false); expect(fehlt.v.grund).toMatch(/exception introuvable/);
  });

  it("D3/D4 (K-REVUE-3 23:49Z) : constructeurs de fonction, getBuiltinModule, internes de Module → ROUGE ; constructor de classe → VERT", () => {
    const lauf = (d) => synthetisch(d, (tmp) => verdikt(fermetureLokal(path.join(tmp, "vite.config.js"), { wurzel: tmp })));
    const rouges = {
      "D3-1 (() => {}).constructor(…)()": '(() => {}).constructor("return import(\'./x.mjs\')")();\n',
      "D3-2 getPrototypeOf(async function(){}).constructor": 'const AF = Object.getPrototypeOf(async function () {}).constructor;\n',
      "D3-3 [].map.constructor(…)()": '[].map.constructor("return 1")();\n',
      "D4-1 getBuiltinModule + new M(…)._compile": 'const M = process.getBuiltinModule("node:module");\nnew M("x")._compile("1", "x.js");\n',
      "D4-2 getBuiltinModule(…).runMain()": 'process.getBuiltinModule("node:module").runMain();\n',
      "C3-d \"constructor\" en membre calculé littéral": 'const F = (() => {})["constructor"];\n',
      "C3-e constructor en clé d'objet": 'const o = { constructor: 1 };\n',
      "C3-f require.cache": 'const c = require.cache;\n',
      "chaîne \"node:vm\" seule": 'const n = "node:vm";\n',
      "getBuiltinModule de node:fs (nom sensible, toujours)": 'const f = process.getBuiltinModule("node:fs");\n',
      "_resolveFilename / _extensions / _linkedBinding": 'const a = x._resolveFilename;\nconst b = x._extensions;\nconst c = x._linkedBinding;\n',
    };
    for (const [n, text] of Object.entries(rouges)) {
      const v = lauf({ "vite.config.js": text });
      expect(v.gruen, n).toBe(false);
      expect(v.grund, n).toMatch(/NON PROUVÉ \(import calculé\)/);
    }
    const temoins = {
      "constructor de classe": 'class A { constructor() { this.x = 1; } }\nclass B extends A { constructor() { super(); } }\nexport const b = new B();\n',
      "import statique de node:module admis": 'import { createRequire } from "node:module";\nconst r = createRequire(import.meta.url);\nr("./x.cjs");\n',
    };
    for (const [n, text] of Object.entries(temoins)) {
      const v = lauf({ "vite.config.js": text, "x.cjs": "exports.x = 1;\n" });
      expect(v.gruen, n + " : " + v.grund).toBe(true);
    }
  });

  it("5e EXCEPTION DE LIGNE (train 6) : getBuiltinModule de la pose des hooks, liaison m bornée à m.registerHooks", () => {
    const zeile = ZEILEN_AUSNAHMEN[4];
    const cfg = 'import { p } from "./scripts/paie-garde.mjs";\nexport default {};\n';
    const datei = (innen) => `export const p = 1;\nexport function hooksSetzen() {\n${innen}\n  return true;\n}\n`;
    const gutInnen = `${zeile.text}\n  if (typeof m.registerHooks !== "function") return false;\n  m.registerHooks({ resolve(s, c, n) { return n(s, c); } });`;
    const lauf = (d) => synthetisch(d, (tmp) => verdikt(fermetureLokal(path.join(tmp, "vite.config.js"), { wurzel: tmp, zeilenAusnahmen: [zeile] })));
    // texte exact, m seulement en m.registerHooks → VERT
    const gut = lauf({ "vite.config.js": cfg, "scripts/paie-garde.mjs": datei(gutInnen) });
    expect(gut.gruen, gut.grund).toBe(true);
    // m utilisé autrement (m._load, m passé comme valeur) → ROUGE
    for (const extra of ['  m._load("./x.cjs");', "  const n = m;", "  m.createRequire(import.meta.url);"]) {
      const v = lauf({ "vite.config.js": cfg, "scripts/paie-garde.mjs": datei(`${gutInnen}\n${extra}`) });
      expect(v.gruen, extra).toBe(false); expect(v.grund, extra).toMatch(/NON PROUVÉ \(import calculé\)/);
    }
    // ligne modifiée d'un caractère, fichier dans la fermeture → ROUGE « exception introuvable »
    const geaendert = lauf({ "vite.config.js": cfg, "scripts/paie-garde.mjs": datei(gutInnen.replace('"node:module"', '"node:modules"')) });
    expect(geaendert.gruen).toBe(false); expect(geaendert.grund).toMatch(/exception introuvable/);
    // même ligne dans un AUTRE fichier → ROUGE (l'exception ne vaut que pour scripts/paie-garde.mjs)
    const anders = lauf({ "vite.config.js": 'import { p } from "./scripts/autre.mjs";\n', "scripts/autre.mjs": datei(gutInnen) });
    expect(anders.gruen).toBe(false);
    // fichier ABSENT de la fermeture (branche, prod) : l'exception n'est pas exigée → la fermeture reste VERTE
    const ohne = lauf({ "vite.config.js": "export default {};\n" });
    expect(ohne.gruen, ohne.grund).toBe(true);
  });

  it("D5 (K-REVUE-3 23:55Z) : membre calculé non littéral APPELÉ (ou new) → ROUGE, quel que soit l'objet ; lu sans appel → VERT", () => {
    const lauf = (d) => synthetisch(d, (tmp) => verdikt(fermetureLokal(path.join(tmp, "vite.config.js"), { wurzel: tmp })));
    const rouges = {
      "D5-1 const k = \"con\"+\"structor\" ; (() => {})[k](…)()": 'const k = "con" + "structor";\n(() => {})[k]("return 1")();\n',
      "D5-2 p[[\"con\",\"structor\"].join(\"\")](…)()": 'const p = () => {};\np[["con", "structor"].join("")]("1")();\n',
      "C3-g appel optionnel o[k]?.()": 'const o = {};\nconst k = "a";\no[k]?.();\n',
      "new (o[k])()": 'const o = {};\nconst k = "a";\nnew o[k]();\n',
      "globalThis[Symbol.for] APPELÉ": 'const X = Symbol.for("a");\nglobalThis[X]();\n',
    };
    for (const [n, text] of Object.entries(rouges)) {
      const v = lauf({ "vite.config.js": text });
      expect(v.gruen, n).toBe(false);
      expect(v.grund, n).toMatch(/NON PROUVÉ \(import calculé\)/);
    }
    const temoins = {
      "membre calculé lu sans appel": 'const o = { a: 1 };\nconst k = "a";\nconst v = o[k];\nexport const w = [v, o[k] + 1];\n',
      "membre calculé LITTÉRAL appelé": 'const o = { a() { return 1; } };\nexport const v = o["a"]();\n',
    };
    for (const [n, text] of Object.entries(temoins)) {
      const v = lauf({ "vite.config.js": text });
      expect(v.gruen, n + " : " + v.grund).toBe(true);
    }
  });

  it("D6 (K-REVUE-3 00:04Z) : membre calculé appelé de façon INDIRECTE (.call/.apply/.bind, gabarit étiqueté, séquence) → ROUGE", () => {
    const lauf = (d) => synthetisch(d, (tmp) => verdikt(fermetureLokal(path.join(tmp, "vite.config.js"), { wurzel: tmp })));
    const kopf = 'const k = "con" + "structor";\nconst p = () => {};\n';
    const rouges = {
      "D6-1 p[k].call(null, …)()": 'p[k].call(null, "return 1")();\n',
      "D6-2 p[k].apply(null, […])()": 'p[k].apply(null, ["return 1"])();\n',
      "D6-3 p[k].bind(null, …)()()": 'p[k].bind(null, "return 1")()();\n',
      "D6-4 gabarit étiqueté p[k]`…`()": "p[k]`return 1`();\n",
      "D6-5 (0, p[k])(…)()": '(0, p[k])("return 1")();\n',
      "C3-h p[k].call.call(…)": 'p[k].call.call(p[k], null, "return 1");\n',
    };
    for (const [n, text] of Object.entries(rouges)) {
      const v = lauf({ "vite.config.js": kopf + text });
      expect(v.gruen, n).toBe(false);
      expect(v.grund, n).toMatch(/NON PROUVÉ \(import calculé\)/);
    }
    const temoins = {
      "o.f.call / apply / bind non calculés": 'const o = { f(a) { return a; } };\no.f.call(null, 1);\no.f.apply(null, [1]);\no.f.bind(null, 1)();\n',
      "gabarit étiqueté par un nom": 'const t = (s) => s;\nexport const v = t`x`;\n',
      "séquence sans appel calculé": 'const o = { a: 1 };\nconst k = "a";\nconst f = () => 1;\nexport const v = [(0, f)(), o[k]];\n',
    };
    for (const [n, text] of Object.entries(temoins)) {
      const v = lauf({ "vite.config.js": text });
      expect(v.gruen, n + " : " + v.grund).toBe(true);
    }
  });
});
