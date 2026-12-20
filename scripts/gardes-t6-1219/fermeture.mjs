// K-GARDES-T6 (19.12, C3) — outils PURS des deux gardes d'outillage du train 6 (aucun import de vite, de vitest, de playwright,
// d'esbuild, de rolldown ni de rollup ; seulement node:fs, node:path et le PARSEUR @babel/parser, en JavaScript pur).
//
//  · fermetureLokal(einstieg) — R9 (K-REVUE-4) : vite charge vite.config.js en l'ASSEMBLANT avec rolldown (configLoader « bundle »
//    par défaut), donc en lecture NATIVE, hors de la wache, pour tout banc vitest. On recalcule ici, en Node, la fermeture LOCALE des
//    imports du fichier d'entrée : imports statiques, export … from, import() et require() à chaîne LITTÉRALE. Spécifieurs relatifs
//    résolus comme vite (fichier exact, puis + .mjs .js .mts .ts .jsx .tsx .cjs .json, puis dossier/index.*). Spécifieurs nus
//    (paquets, node:…) : listés, JAMAIS lus. Le NOM de chaque candidat est testé AVANT tout accès au disque (stat compris) ; un nom
//    de paie n'est ni stat-é ni lu, il est compté. Import calculé (chaîne non littérale, import.meta.glob, require non littéral,
//    spécifieur « # ») → compté comme calculé : la fermeture n'est alors pas prouvée.
//  · horsServicePruefen(text) — R1 (K-REVUE-5) : un script HORS SERVICE n'a AUCUN import statique (ni import, ni export … from),
//    et sa PREMIÈRE instruction est process.exit(2).
import fs from "node:fs";
import path from "node:path";
import { parse } from "@babel/parser";

// Nom de paie : « lohn » n'importe où dans le chemin ENTIER (toute casse), plus les fichiers de paie sans « lohn » dans le nom.
// Volontairement SANS exception (plus strict que la wache : aucun des 2 chemins d'exception n'a à entrer dans une config).
const PAIE_OHNE_LOHN = /(^|\/)(AbwesenheitenView\.jsx|vertretungQuelle\.js|woche\.js|lohnPruefung\.js|maLohnSicht\.js)$/i;
export const istPaieName = (p) => { const n = String(p).split("\\").join("/"); return /lohn/i.test(n) || PAIE_OHNE_LOHN.test(n); };

export const ENDUNGEN = [".mjs", ".js", ".mts", ".ts", ".jsx", ".tsx", ".cjs", ".json"];

function parsen(text, datei) {
  const ext = path.extname(datei).toLowerCase();
  const plugins = [];
  if ([".ts", ".mts", ".cts", ".tsx"].includes(ext)) plugins.push("typescript");
  if ([".jsx", ".tsx", ".js", ".mjs"].includes(ext)) plugins.push("jsx");
  return parse(text, { sourceType: ext === ".cjs" ? "script" : "unambiguous", allowReturnOutsideFunction: true, allowAwaitOutsideFunction: true, errorRecovery: false, plugins });
}

// Parcours générique de l'arbre (aucune dépendance de traversée).
// f(knoten, eltern, schluessel) : eltern = le nœud parent (les tableaux sont traversés), schluessel = le champ du parent.
function besuchen(knoten, f) {
  const stapel = [[knoten, null, null]];
  while (stapel.length) {
    const [k, eltern, schl0] = stapel.pop();
    if (!k || typeof k !== "object") continue;
    if (Array.isArray(k)) { for (const x of k) stapel.push([x, eltern, schl0]); continue; }
    if (typeof k.type === "string") f(k, eltern, schl0);
    const naechster = typeof k.type === "string" ? k : eltern;
    for (const [schl, wert] of Object.entries(k)) { if (schl === "loc" || schl === "start" || schl === "end" || schl === "extra" || schl === "leadingComments" || schl === "trailingComments" || schl === "innerComments") continue; if (wert && typeof wert === "object") stapel.push([wert, naechster, typeof k.type === "string" ? schl : schl0]); }
  }
}

const literal = (n) => {
  if (!n) return null;
  if (n.type === "StringLiteral") return n.value;
  if (n.type === "TemplateLiteral" && n.expressions.length === 0) return n.quasis.map((q) => q.value.cooked).join("");
  return null;
};
const zeile = (n) => (n && n.loc ? n.loc.start.line : 0);

const istImportMeta = (n) => n && n.type === "MetaProperty" && n.meta && n.meta.name === "import" && n.property && n.property.name === "meta";
const istImportMetaUrl = (n) => n && n.type === "MemberExpression" && !n.computed && istImportMeta(n.object) && n.property && n.property.name === "url";
const nameVon = (callee) => (callee && callee.type === "Identifier" ? callee.name : callee && callee.type === "MemberExpression" && !callee.computed && callee.property ? callee.property.name : null);
// nom d'une propriété de membre : non calculée, ou calculée par un littéral (x["require"])
const eigenschaft = (m) => (m && (m.type === "MemberExpression" || m.type === "OptionalMemberExpression") && m.property ? (!m.computed && m.property.type === "Identifier" ? m.property.name : m.computed ? literal(m.property) : null) : null);
const VM_NAMEN = new Set(["SourceTextModule", "SyntheticModule", "Script", "runInThisContext", "runInNewContext", "runInContext", "compileFunction"]);
const OPTIONEN = new Set(["NODE_OPTIONS", "execArgv"]);
const istCreateRequireAufruf = (n) => n && n.type === "CallExpression" && nameVon(n.callee) === "createRequire";
// Un Identifier est-il seulement un NOM (clé d'objet, propriété non calculée, label…) et non une RÉFÉRENCE ?
const nurName = (n, eltern, schl) => !!eltern && (
  (eltern.type === "MemberExpression" && schl === "property" && !eltern.computed) || (eltern.type === "OptionalMemberExpression" && schl === "property" && !eltern.computed)
  || ((eltern.type === "ObjectProperty" || eltern.type === "ObjectMethod" || eltern.type === "ClassMethod" || eltern.type === "ClassProperty") && schl === "key" && !eltern.computed)
  || ((eltern.type === "LabeledStatement" || eltern.type === "BreakStatement" || eltern.type === "ContinueStatement") && schl === "label")
  || ((eltern.type === "ImportSpecifier" || eltern.type === "ExportSpecifier") && (schl === "imported" || schl === "exported")));

/**
 * Les spécifieurs d'un texte source : { statisch, dynamisch, berechnet: [{art, zeile}], urls, funktionen }.
 * Suivis comme des imports (littéral → suivi, sinon « calculé ») : import(), require(), module.require(), les ALIAS de require
 * (q = require ; q(…)), les liaisons de createRequire(…) (r = createRequire(import.meta.url) ; r(…)) et createRequire(…)(…),
 * register(<littéral>, import.meta.url) (module.register). Toujours « calculé » : import.meta.glob et import.meta[…] calculé,
 * eval, Function / new Function, require / alias / createRequire utilisés autrement qu'appelés ou liés, register non littéral
 * ou dont la base n'est pas import.meta.url.
 */
export function spezifizierer(text, datei) {
  const ast = parsen(text, datei);
  const raus = { statisch: [], dynamisch: [], berechnet: [], urls: [], funktionen: [], refs: [] };
  // Passe 1 : noms liés à require (alias) ou à un createRequire(…), jusqu'au point fixe.
  const rq = new Set(["require"]);
  const bindungen = [];
  besuchen(ast.program, (n) => {
    if (n.type === "VariableDeclarator" && n.id && n.id.type === "Identifier" && n.init) bindungen.push([n.id.name, n.init]);
    else if (n.type === "AssignmentExpression" && n.operator === "=" && n.left && n.left.type === "Identifier") bindungen.push([n.left.name, n.right]);
  });
  for (let geaendert = true; geaendert;) { geaendert = false; for (const [name, init] of bindungen) if (!rq.has(name) && ((init.type === "Identifier" && rq.has(init.name)) || istCreateRequireAufruf(init))) { rq.add(name); geaendert = true; } }
  const berechnet = (art, n) => raus.berechnet.push({ art, zeile: zeile(n), pos: n.start });
  const folgen = (arg, n, art) => { const s = literal(arg); if (s === null) berechnet(`${art} non littéral`, n); else raus.dynamisch.push({ spez: s, zeile: zeile(n) }); };
  besuchen(ast.program, (n, eltern, schl) => {
    if (n.type === "FunctionDeclaration" && n.id) raus.funktionen.push({ name: n.id.name, start: n.start, end: n.end, zeileVon: zeile(n), zeileBis: n.loc ? n.loc.end.line : 0, params: n.params.map((x) => (x.type === "Identifier" ? x.name : null)) });
    if (n.type === "Identifier" && !nurName(n, eltern, schl)) raus.refs.push({ name: n.name, zeile: zeile(n), decl: !!(eltern && eltern.type === "VariableDeclarator" && schl === "id"), member: eltern && (eltern.type === "MemberExpression" || eltern.type === "OptionalMemberExpression") && schl === "object" ? eigenschaft(eltern) : null });
    if (n.type === "ImportDeclaration" || n.type === "ExportAllDeclaration" || (n.type === "ExportNamedDeclaration" && n.source)) raus.statisch.push({ spez: n.source.value, zeile: zeile(n) });
    else if (n.type === "TSImportEqualsDeclaration" && n.moduleReference && n.moduleReference.type === "TSExternalModuleReference") raus.statisch.push({ spez: n.moduleReference.expression.value, zeile: zeile(n) });
    else if (n.type === "ImportExpression" || (n.type === "CallExpression" && n.callee && n.callee.type === "Import")) {
      const arg = n.source || n.arguments[0];
      const s = literal(arg);
      if (s === null) raus.berechnet.push({ art: "import() non littéral", zeile: zeile(n), pos: n.start, argName: arg && arg.type === "Identifier" ? arg.name : null }); else raus.dynamisch.push({ spez: s, zeile: zeile(n) });
    } else if (n.type === "CallExpression" && n.callee && ((n.callee.type === "Identifier" && rq.has(n.callee.name)) || (n.callee.type === "MemberExpression" && !n.callee.computed && n.callee.object && n.callee.object.type === "Identifier" && n.callee.object.name === "module" && n.callee.property && n.callee.property.name === "require") || istCreateRequireAufruf(n.callee))) {
      folgen(n.arguments[0], n, "require");
    } else if (n.type === "CallExpression" && nameVon(n.callee) === "register") {
      if (n.arguments.length < 2 || !istImportMetaUrl(n.arguments[1])) berechnet("register sans base import.meta.url", n); else folgen(n.arguments[0], n, "register");
    } else if (n.type === "MemberExpression" && istImportMeta(n.object) && (n.computed || (n.property && /^glob(Eager)?$/.test(n.property.name || "")))) {
      berechnet(n.computed ? "import.meta[…] calculé" : "import.meta.glob", n);
    } else if (n.type === "Identifier" && (n.name === "eval" || n.name === "Function")) {
      // eval / Function : référence OU nom de propriété (globalThis.eval, x.Function) → calculé ; seules les clés d'objet sont tolérées
      const schluessel = eltern && (eltern.type === "ObjectProperty" || eltern.type === "ObjectMethod" || eltern.type === "ClassMethod") && schl === "key" && !eltern.computed;
      if (!schluessel) berechnet(`${n.name} (code construit à l'exécution)`, n);
    } else if (n.type === "Identifier" && rq.has(n.name) && !nurName(n, eltern, schl)) {
      const gerufen = eltern && (eltern.type === "CallExpression" || eltern.type === "OptionalCallExpression") && schl === "callee";
      const gebunden = eltern && ((eltern.type === "VariableDeclarator" && (schl === "id" || schl === "init")) || (eltern.type === "AssignmentExpression" && (schl === "left" || schl === "right")));
      const mitglied = eltern && eltern.type === "MemberExpression" && schl === "object" && !eltern.computed && ["resolve", "cache", "main", "extensions"].includes(eltern.property && eltern.property.name);
      const param = eltern && /Function|Method/.test(eltern.type) && schl === "params";
      if (!gerufen && !gebunden && !mitglied && !param) berechnet(`${n.name} (require ou alias) utilisé comme valeur`, n);
    }
    // ---- D1 (K-REVUE-3, 23:30Z) : autres chargeurs de code ----
    const prop = eigenschaft(n);
    if (prop === "require" && !(eltern && eltern.type === "CallExpression" && schl === "callee" && !n.computed && n.object && n.object.type === "Identifier" && n.object.name === "module")) {
      // module.require(…) est traité plus haut ; require.main.require(<littéral>) est SUIVI ; tout autre membre « require » → calculé
      const gerufen = eltern && (eltern.type === "CallExpression" || eltern.type === "NewExpression") && schl === "callee";
      const aufRequireMain = n.object && n.object.type === "MemberExpression" && eigenschaft(n.object) === "main" && n.object.object && n.object.object.type === "Identifier" && rq.has(n.object.object.name);
      if (gerufen && aufRequireMain && eltern.type === "CallExpression") folgen(eltern.arguments[0], eltern, "require.main.require");
      else berechnet(gerufen ? "membre « require » appelé sur un autre objet que module ou require.main" : "membre « require » pris comme valeur", n);
    }
    if ((n.type === "Identifier" && ["_load", "dlopen"].includes(n.name)) || (prop && ["_load", "dlopen"].includes(prop))) berechnet(`${n.type === "Identifier" ? n.name : prop} (chargeur interne de Node)`, n);
    if ((n.type === "NewExpression" || n.type === "CallExpression") && n.callee && (n.callee.type === "Identifier" ? n.callee.name : eigenschaft(n.callee)) === "Worker") {
      const a = n.arguments[0];
      const url = a && a.type === "NewExpression" && a.callee && a.callee.type === "Identifier" && a.callee.name === "URL" && a.arguments.length === 2 && istImportMetaUrl(a.arguments[1]) ? literal(a.arguments[0]) : null;
      if (n.type === "NewExpression" && url !== null) raus.dynamisch.push({ spez: url, zeile: zeile(n) });
      else berechnet("Worker (chemin relatif au cwd, non littéral, ou sans new URL(…, import.meta.url))", n);
    }
    if ((n.type === "NewExpression" || n.type === "CallExpression") && n.callee && VM_NAMEN.has(n.callee.type === "Identifier" ? n.callee.name : eigenschaft(n.callee))) berechnet(`vm : ${n.callee.type === "Identifier" ? n.callee.name : eigenschaft(n.callee)}`, n);
    if (n.type === "CallExpression" && n.callee && ["setTimeout", "setInterval", "setImmediate"].includes(n.callee.type === "Identifier" ? n.callee.name : eigenschaft(n.callee)) && n.arguments[0] && ["StringLiteral", "TemplateLiteral", "BinaryExpression"].includes(n.arguments[0].type)) berechnet("minuterie avec une chaîne de code", n);
    if (prop && OPTIONEN.has(prop) && eltern && ((eltern.type === "AssignmentExpression" && schl === "left") || (eltern.type === "UnaryExpression" && eltern.operator === "delete") || eltern.type === "UpdateExpression" || (eltern.type === "MemberExpression" && schl === "object"))) berechnet(`${prop} modifié (ou manipulé : push, splice…)`, n);
    if ((n.type === "ObjectProperty" || n.type === "ObjectMethod") && n.key && OPTIONEN.has(n.key.type === "Identifier" && !n.computed ? n.key.name : n.key.type === "StringLiteral" ? n.key.value : null)) berechnet("NODE_OPTIONS / execArgv posé dans un objet", n);
    if (n.type === "StringLiteral" && OPTIONEN.has(n.value) && !(eltern && eltern.type === "ObjectProperty" && schl === "key")) berechnet(`chaîne « ${n.value} »`, n);
    if (istCreateRequireAufruf(n)) {
      const ok = eltern && ((eltern.type === "VariableDeclarator" && schl === "init" && eltern.id.type === "Identifier") || (eltern.type === "AssignmentExpression" && schl === "right" && eltern.left.type === "Identifier") || (eltern.type === "CallExpression" && schl === "callee"));
      if (!ok) berechnet("createRequire(…) hors liaison suivie", n);
    }
    if (n.type === "NewExpression" && n.callee && n.callee.type === "Identifier" && n.callee.name === "URL" && n.arguments.length === 2 && n.arguments[1].type === "MemberExpression" && istImportMeta(n.arguments[1].object)) {
      const s = literal(n.arguments[0]);
      raus.urls.push({ spez: s === null ? "(non littéral)" : s, zeile: zeile(n) });
    }
  });
  for (const x of [...raus.statisch, ...raus.dynamisch]) if (x.spez === "vm" || x.spez === "node:vm") raus.berechnet.push({ art: "module vm importé (exécute du code construit)", zeile: x.zeile, pos: 0 });
  for (const b of weisseListe(ast)) raus.berechnet.push(b);
  return raus;
}

// ===== LISTE BLANCHE (décision C3 23:38Z, D2 de K-REVUE-3) =====
// Un fichier n'est VERT que si CHAQUE occurrence d'un nom sensible appartient à une FORME SUIVIE connue :
//   import/export statiques littéraux ; import("lit") ; require("lit") nu ; module.require("lit") ; require.main.require("lit") ;
//   const r = createRequire(import.meta.url) puis r("lit") seulement ; register("lit", import.meta.url) ;
//   new Worker(new URL("lit", import.meta.url)) ; import { createRequire | register } from "node:module" et import { Worker } from
//   "node:worker_threads" SANS renommage (leurs références sont alors contrôlées une par une par la même règle).
// Tout le reste (alias, déstructuration, renommage, membre calculé non littéral sur un objet sensible, chaîne littérale égale à un nom
// sensible, minuterie dont le 1er argument n'est pas une fonction, process.env écrit ou passé comme valeur) → « calculé ».
export const SENSIBEL = new Set(["require", "module", "Module", "_load", "dlopen", "Worker", "worker_threads", "vm", "eval", "Function", "Reflect", "globalThis", "global", "arguments", "createRequire", "register", "NODE_OPTIONS", "execArgv", "mainModule", "binding",
  // D3/D4 (K-REVUE-3 23:49Z) : constructeurs de fonction et chargeurs internes de node:module
  "constructor", "getBuiltinModule", "_compile", "_resolveFilename", "_extensions", "_linkedBinding", "runMain"]);
const MOD_STRINGS = new Set(["module", "vm", "worker_threads", "node:module", "node:vm", "node:worker_threads"]);
const OBJ_SENSIBEL = new Set(["module", "process", "globalThis", "global", "require", "Module", "Reflect"]);
const MOD_SENSIBEL = (spez) => { const n = String(spez).replace(/^node:/, ""); return n === "module" || n === "vm" || n === "worker_threads" ? n : null; };
const istLit = (n) => literal(n) !== null;
const istProcessEnv = (m) => m && (m.type === "MemberExpression" || m.type === "OptionalMemberExpression") && m.object && m.object.type === "Identifier" && m.object.name === "process" && eigenschaft(m) === "env";
const istBerechnetesGlied = (m) => !!m && (m.type === "MemberExpression" || m.type === "OptionalMemberExpression") && m.computed && !istLit(m.property);
// cible réellement appelée : (a, b, X) → X ; X.call / X.apply / X.bind → X (répété)
function rufZiel(c) {
  for (let i = 0; i < 20 && c; i++) {
    if (c.type === "SequenceExpression") { c = c.expressions[c.expressions.length - 1]; continue; }
    if ((c.type === "MemberExpression" || c.type === "OptionalMemberExpression") && ["call", "apply", "bind"].includes(eigenschaft(c))) { c = c.object; continue; }
    return c;
  }
  return c;
}
function weisseListe(ast) {
  const alle = []; besuchen(ast.program, (n, e, k) => alle.push([n, e, k]));
  const ok = new Set();   // nœuds CONSOMMÉS par une forme suivie
  const raus = [];
  const calc = (art, n) => raus.push({ art: `liste blanche : ${art}`, zeile: zeile(n), pos: n.start });
  const rBindungen = new Map();   // nom → nœud déclarateur, pour const r = createRequire(import.meta.url)
  for (const [n, e, k] of alle) {
    // imports statiques et ré-exports
    if ((n.type === "ImportDeclaration" || n.type === "ExportAllDeclaration" || n.type === "ExportNamedDeclaration") && n.source) {
      ok.add(n.source);
      if (String(n.source.value).replace(/^node:/, "") === "process") {   // seule forme admise : import process from "node:process"
        for (const sp of n.specifiers || []) { if (n.type === "ImportDeclaration" && sp.type === "ImportDefaultSpecifier" && sp.local.name === "process") ok.add(sp.local); else calc(`import de ${n.source.value} autre que « import process from »`, sp); }
        if (n.type !== "ImportDeclaration") calc(`ré-export de ${n.source.value}`, n);
        continue;
      }
      const m = MOD_SENSIBEL(n.source.value);
      if (!m) continue;
      if (n.type !== "ImportDeclaration" || m === "vm") { calc(`${n.type === "ImportDeclaration" ? "import" : "ré-export"} de ${n.source.value}`, n); continue; }
      const erlaubt = m === "module" ? ["createRequire", "register"] : ["threadId", "isMainThread"];   // décision COORD3 23:41Z ①
      for (const sp of n.specifiers) {
        if (sp.type === "ImportSpecifier" && sp.imported && sp.imported.type === "Identifier" && sp.imported.name === sp.local.name && erlaubt.includes(sp.local.name)) { ok.add(sp.imported); ok.add(sp.local); }
        else calc(`import de ${n.source.value} hors forme suivie (renommage, défaut, espace de noms, ou nom non admis)`, sp);
      }
    }
    if ((n.type === "ImportExpression" || (n.type === "CallExpression" && n.callee && n.callee.type === "Import"))) { const a = n.source || n.arguments[0]; if (istLit(a)) { ok.add(a); if (MOD_SENSIBEL(literal(a))) calc(`import() de ${literal(a)}`, n); } }
    if (n.type === "CallExpression" && n.callee) {
      const c = n.callee; const a = n.arguments;
      const einLit = a.length === 1 && istLit(a[0]);
      if (c.type === "Identifier" && c.name === "require" && einLit) { ok.add(c); ok.add(a[0]); if (MOD_SENSIBEL(literal(a[0]))) calc(`require de ${literal(a[0])}`, n); }
      else if (c.type === "MemberExpression" && !c.computed && eigenschaft(c) === "require" && einLit && c.object.type === "Identifier" && c.object.name === "module") { ok.add(c.object); ok.add(c.property); ok.add(a[0]); }
      else if (c.type === "MemberExpression" && !c.computed && eigenschaft(c) === "require" && einLit && c.object.type === "MemberExpression" && !c.object.computed && eigenschaft(c.object) === "main" && c.object.object.type === "Identifier" && c.object.object.name === "require") { ok.add(c.object.object); ok.add(c.property); ok.add(a[0]); }
      else if (c.type === "Identifier" && c.name === "register" && a.length === 2 && istLit(a[0]) && istImportMetaUrl(a[1])) { ok.add(c); ok.add(a[0]); }
      else if (c.type === "Identifier" && c.name === "createRequire" && a.length === 1 && istImportMetaUrl(a[0]) && e && e.type === "VariableDeclarator" && k === "init" && e.id.type === "Identifier") { ok.add(c); rBindungen.set(e.id.name, e.id); }
    }
    if (n.type === "NewExpression" && n.callee && n.callee.type === "Identifier" && n.callee.name === "Worker" && n.arguments.length === 1) {
      const u = n.arguments[0];
      if (u.type === "NewExpression" && u.callee.type === "Identifier" && u.callee.name === "URL" && u.arguments.length === 2 && istLit(u.arguments[0]) && istImportMetaUrl(u.arguments[1])) { ok.add(n.callee); ok.add(u.arguments[0]); }
    }
  }
  // liaisons createRequire : CHAQUE référence doit être r("littéral")
  for (const [name, decl] of rBindungen) for (const [n, e, k] of alle) {
    if (n.type !== "Identifier" || n.name !== name || n === decl || nurName(n, e, k)) continue;
    if (!(e && e.type === "CallExpression" && k === "callee" && e.arguments.length === 1 && istLit(e.arguments[0]))) calc(`liaison createRequire « ${name} » utilisée autrement que ${name}("littéral")`, n);
  }
  // ② globalThis[X] : X lié dans CE fichier par const X = Symbol.for("littéral"), jamais réaffecté
  const symbole = new Set();
  for (const [n, e] of alle) if (n.type === "VariableDeclarator" && e && e.type === "VariableDeclaration" && e.kind === "const" && n.id.type === "Identifier" && n.init && n.init.type === "CallExpression" && n.init.callee.type === "MemberExpression" && !n.init.callee.computed && n.init.callee.object.type === "Identifier" && n.init.callee.object.name === "Symbol" && eigenschaft(n.init.callee) === "for" && n.init.arguments.length === 1 && istLit(n.init.arguments[0])) symbole.add(n.id.name);
  for (const [n] of alle) if ((n.type === "AssignmentExpression" && n.left.type === "Identifier" && symbole.has(n.left.name)) || (n.type === "UpdateExpression" && n.argument.type === "Identifier" && symbole.has(n.argument.name))) symbole.delete(n.left ? n.left.name : n.argument.name);
  for (const [n] of alle) if ((n.type === "MemberExpression" || n.type === "OptionalMemberExpression") && n.computed && n.object.type === "Identifier" && n.object.name === "globalThis" && n.property.type === "Identifier" && symbole.has(n.property.name)) { ok.add(n); ok.add(n.object); }
  // « constructor » admis SEULEMENT comme clé (non calculée) d'une méthode de classe
  for (const [n] of alle) if ((n.type === "ClassMethod" || n.type === "ClassPrivateMethod") && !n.computed && n.key && n.key.type === "Identifier" && n.key.name === "constructor") ok.add(n.key);
  // contrôle de CHAQUE occurrence sensible
  for (const [n, e, k] of alle) {
    // D5 (K-REVUE-3 23:55Z) : un membre calculé NON littéral qui est le callee d'un appel ou d'un new → calculé, quel que soit l'objet
    // D6 (K-REVUE-3 00:04Z) : même règle pour la balise d'un gabarit étiqueté, l'objet de .call/.apply/.bind, et la dernière expression
    // d'une séquence appelée ((0, obj[expr])(…)) ; « rufZiel » déroule ces enveloppes jusqu'à la cible réellement appelée.
    const ziel = (n.type === "CallExpression" || n.type === "OptionalCallExpression" || n.type === "NewExpression") ? n.callee : n.type === "TaggedTemplateExpression" ? n.tag : null;
    if (ziel && istBerechnetesGlied(rufZiel(ziel))) { calc("membre calculé non littéral appelé (obj[expr](…), new, .call/.apply/.bind, gabarit étiqueté, (0, obj[expr])(…))", n); continue; }
    if (ok.has(n)) continue;
    const formatModule = n.type === "StringLiteral" && n.value === "module" && e && e.type === "ObjectProperty" && k === "value" && !e.computed && ((e.key.type === "Identifier" && e.key.name === "format") || (e.key.type === "StringLiteral" && e.key.value === "format"));   // ③
    if (n.type === "StringLiteral" && MOD_STRINGS.has(n.value) && !formatModule) { calc(`chaîne « ${n.value} » hors import admis`, n); continue; }
    if ((n.type === "MemberExpression" || n.type === "OptionalMemberExpression") && eigenschaft(n) === "cache" && n.object.type === "Identifier" && (n.object.name === "require" || n.object.name === "Module")) { calc(`${n.object.name}.cache`, n); continue; }
    // déstructuration d'un objet sensible (const { env } = process ; const { require: r } = module …) → calculé
    if (n.type === "VariableDeclarator" && n.id && (n.id.type === "ObjectPattern" || n.id.type === "ArrayPattern") && n.init && ((n.init.type === "Identifier" && (OBJ_SENSIBEL.has(n.init.name) || n.init.name === "process")) || istProcessEnv(n.init))) { calc("déstructuration d'un objet sensible", n); continue; }
    // process : seulement comme objet d'un membre, ou sous typeof
    if (n.type === "Identifier" && n.name === "process" && !ok.has(n) && !nurName(n, e, k) && !(e && (e.type === "MemberExpression" || e.type === "OptionalMemberExpression") && k === "object") && !(e && e.type === "UnaryExpression" && e.operator === "typeof")) { calc("process pris comme valeur", n); continue; }
    // ③ « module » admis seulement comme valeur de la clé format d'un objet littéral
    if (n.type === "StringLiteral" && n.value === "module" && e && e.type === "ObjectProperty" && k === "value" && !e.computed && ((e.key.type === "Identifier" && e.key.name === "format") || (e.key.type === "StringLiteral" && e.key.value === "format"))) continue;
    if (n.type === "Identifier" && SENSIBEL.has(n.name)) { calc(`nom sensible « ${n.name} » hors forme suivie`, n); continue; }
    if ((n.type === "StringLiteral" && (SENSIBEL.has(n.value) || n.value === "process.env")) || (n.type === "TemplateLiteral" && n.expressions.length === 0 && SENSIBEL.has(literal(n)))) { calc(`chaîne littérale « ${literal(n)} » égale à un nom sensible`, n); continue; }
    if ((n.type === "MemberExpression" || n.type === "OptionalMemberExpression") && n.computed && !istLit(n.property) && ((n.object.type === "Identifier" && OBJ_SENSIBEL.has(n.object.name)) || istProcessEnv(n.object))) { calc("membre calculé non littéral sur un objet sensible", n); continue; }
    if (istProcessEnv(n)) {
      // permis : LECTURE process.env.CLE / process.env["CLE"] d'une clé non sensible ; tout le reste → calculé
      // ⑤ lectures pures : process.env.NOM (ou ["NOM"]) non sensible et non écrit ; !!process.env ; typeof process.env
      if (e && e.type === "UnaryExpression" && (e.operator === "!" || e.operator === "typeof") && k === "argument") continue;
      const lecture = e && (e.type === "MemberExpression" || e.type === "OptionalMemberExpression") && k === "object" && eigenschaft(e) !== null && !SENSIBEL.has(eigenschaft(e));
      const geschrieben = lecture && alle.some(([x, xe, xk]) => x === e && xe && ((xe.type === "AssignmentExpression" && xk === "left") || xe.type === "UpdateExpression" || (xe.type === "UnaryExpression" && xe.operator === "delete")));
      if (!lecture || geschrieben) calc(geschrieben ? "process.env écrit" : "process.env pris comme valeur (ou clé sensible)", n);
      continue;
    }
    if (n.type === "CallExpression" && n.callee && ["setTimeout", "setInterval", "setImmediate"].includes(n.callee.type === "Identifier" ? n.callee.name : eigenschaft(n.callee)) && !(n.arguments[0] && (n.arguments[0].type === "FunctionExpression" || n.arguments[0].type === "ArrowFunctionExpression"))) calc("minuterie dont le 1er argument n'est ni une fonction ni une flèche", n);
  }
  return raus;
}

const relativ = (s) => s.startsWith("./") || s.startsWith("../") || s === "." || s === ".." || s.startsWith("/");

/** Candidats de résolution d'un spécifieur relatif, DANS L'ORDRE de vite. */
export function kandidaten(spez, vonDatei) {
  const basis = path.resolve(path.dirname(vonDatei), spez);
  return [basis, ...ENDUNGEN.map((e) => basis + e), ...ENDUNGEN.map((e) => path.join(basis, "index" + e))];
}

/**
 * R2 (K-REVUE-5) : résout un chemin COMPOSANT PAR COMPOSANT, en suivant les liens symboliques par lstat/readlink (des NOMS, jamais
 * de contenu). Le NOM est testé avant chaque accès : chaque préfixe, et chaque cible de lien (relative résolue). Un nom de paie à une
 * étape → { paie: true }, sans aller plus loin. Rend { pfad (réel), datei } ou { fehlt: true }. 40 sauts au plus.
 */
export function aufloesen(abs) {
  let teile = path.resolve(abs).split(path.sep).filter(Boolean); let aktuell = path.parse(path.resolve(abs)).root; let spruenge = 0;
  while (teile.length) {
    const naechst = path.join(aktuell, teile.shift());
    if (istPaieName(naechst)) return { paie: true };
    let st; try { st = fs.lstatSync(naechst); } catch { return { fehlt: true }; }
    if (st.isSymbolicLink()) {
      if (++spruenge > 40) return { fehlt: true };
      const ziel = path.resolve(aktuell, fs.readlinkSync(naechst));
      if (istPaieName(ziel)) return { paie: true };
      teile = [...ziel.split(path.sep).filter(Boolean), ...teile]; aktuell = path.parse(ziel).root; continue;
    }
    aktuell = naechst;
  }
  let st; try { st = fs.lstatSync(aktuell); } catch { return { fehlt: true }; }
  return { pfad: aktuell, datei: st.isFile() };
}

/**
 * Fermeture LOCALE des imports de `einstieg`. `wurzel` sert seulement à écrire les chemins en relatif.
 * Rend { dateien, extern, urls, paie, berechnet, unaufgeloest }. Aucun fichier n'est stat-é ni lu avant le test de son NOM.
 */
export function fermetureLokal(einstieg, { wurzel = path.dirname(einstieg), ausnahme = null, zeilenAusnahmen = [] } = {}) {
  const erg = { dateien: [], extern: new Set(), urls: [], paie: [], berechnet: [], unaufgeloest: [], ausnahmen: [] };
  if (istPaieName(einstieg)) { erg.paie.push({ von: "(entrée)", nach: "(nom de paie, non lu)" }); return fertig(erg); }
  const w = aufloesen(path.resolve(wurzel)); const e = aufloesen(path.resolve(einstieg));
  if (w.paie || e.paie) { erg.paie.push({ von: "(entrée)", nach: "(lien symbolique vers un nom de paie, non lu)" }); return fertig(erg); }
  if (!e.pfad || !e.datei) { erg.unaufgeloest.push({ datei: "(entrée)", spez: String(einstieg), zeile: 0 }); return fertig(erg); }
  const wurzelEcht = w.pfad || path.resolve(wurzel);
  const rel = (p) => path.relative(wurzelEcht, p).split("\\").join("/");
  const gesehen = new Set(); const warte = [e.pfad]; const zGefunden = new Map();
  while (warte.length) {
    const datei = warte.shift();
    if (gesehen.has(datei)) continue; gesehen.add(datei);
    if (istPaieName(datei)) { erg.paie.push({ von: "?", nach: "(nom de paie, non lu)" }); continue; }   // ne peut arriver : testé avant l'ajout
    erg.dateien.push(rel(datei));
    if (path.extname(datei).toLowerCase() === ".json") continue;   // JSON : aucun import, jamais parsé
    const text = fs.readFileSync(datei, "utf8");   // nom testé ci-dessus ; sous la wache stricte en plus
    let s;
    try { s = spezifizierer(text, datei); } catch (e) { erg.berechnet.push({ datei: rel(datei), art: `source illisible par le parseur (${e.message})`, zeile: 0 }); continue; }
    let offen = ausnahmeAnwenden(s, text, rel(datei), ausnahme, erg);
    // ⑤ exceptions par fichier EXACT + texte EXACT de la ligne : 1 occurrence exigée ; elles couvrent les occurrences de CETTE ligne
    const zeilen = text.split("\n");
    for (const za of zeilenAusnahmen) {
      if (za.datei !== rel(datei)) continue;
      const nr = []; zeilen.forEach((z, i) => { if (z === za.text) nr.push(i + 1); });
      zGefunden.set(za, (zGefunden.get(za) || 0) + nr.length);
      if (nr.length !== 1) continue;
      const vorher = offen.length; offen = offen.filter((b) => b.zeile !== nr[0]);
      erg.ausnahmen.push({ datei: za.datei, zeile: nr[0], zeilenAusnahme: true, gedeckt: vorher - offen.length });
      if (za.bindung) {   // la liaison posée par la ligne admise : dans la fonction qui la porte, chaque référence = membre admis
        const fn = s.funktionen.filter((f) => f.zeileVon <= nr[0] && nr[0] <= f.zeileBis).sort((a, b) => (a.zeileBis - a.zeileVon) - (b.zeileBis - b.zeileVon))[0];
        const von = fn ? fn.zeileVon : 1; const bis = fn ? fn.zeileBis : zeilen.length;
        for (const r of s.refs) if (r.name === za.bindung.name && r.zeile >= von && r.zeile <= bis && !(r.decl && r.zeile === nr[0]) && !za.bindung.nurMember.includes(r.member)) offen.push({ art: `exception de ligne : la liaison « ${r.name} » est utilisée autrement que ${za.bindung.nurMember.map((m) => `${r.name}.${m}`).join(" / ")}`, zeile: r.zeile });
      }
    }
    for (const b of offen) erg.berechnet.push({ datei: rel(datei), ...b });
    for (const u of s.urls) { if (u.spez !== "(non littéral)" && relativ(u.spez) && istPaieName(path.resolve(path.dirname(datei), u.spez))) erg.paie.push({ von: rel(datei), nach: "(URL : nom de paie, non lu)", zeile: u.zeile }); erg.urls.push({ datei: rel(datei), ...u }); }
    for (const { spez, zeile: z } of [...s.statisch, ...s.dynamisch]) {
      if (spez.startsWith("#")) { erg.berechnet.push({ datei: rel(datei), art: "spécifieur « # » (imports du package.json)", zeile: z }); continue; }
      if (!relativ(spez)) { if (istPaieName(spez)) erg.paie.push({ von: rel(datei), nach: "(paquet au nom de paie, non lu)", zeile: z }); erg.extern.add(spez.startsWith("node:") ? spez : spez.split("/").slice(0, spez.startsWith("@") ? 2 : 1).join("/")); continue; }
      const k = kandidaten(spez, datei);
      if (k.some(istPaieName)) { erg.paie.push({ von: rel(datei), nach: "(nom de paie, non lu)", zeile: z }); continue; }   // AVANT tout stat
      let treffer = null; let paieLink = false;
      for (const c of k) { const r = aufloesen(c); if (r.paie) { paieLink = true; break; } if (r.pfad && r.datei) { treffer = r.pfad; break; } }
      if (paieLink) { erg.paie.push({ von: rel(datei), nach: "(lien symbolique vers un nom de paie, non lu)", zeile: z }); continue; }
      if (!treffer) { erg.unaufgeloest.push({ datei: rel(datei), spez, zeile: z }); continue; }
      if (!gesehen.has(treffer)) warte.push(treffer);
    }
  }
  // chaque exception de ligne doit être trouvée EXACTEMENT 1 fois (fichier de la fermeture + texte exact), sinon ROUGE
  for (const za of zeilenAusnahmen) if (!(za.nurWennInFermeture && !erg.dateien.includes(za.datei)) && (zGefunden.get(za) || 0) !== 1) erg.berechnet.push({ datei: za.datei, art: `exception introuvable ou en double (texte exact trouvé ${zGefunden.get(za) || 0} fois, 1 exigée)`, zeile: 0 });
  return fertig(erg);
}
/**
 * Exception EXACTE (décision COORD3 23:07Z) : un import() non littéral n'est admis que si (1) le fichier est EXACTEMENT
 * `ausnahme.datei` (relatif à la racine), (2) le TEXTE EXACT `ausnahme.text` (une déclaration de fonction entière, octet pour octet)
 * apparaît UNE seule fois dans ce fichier, (3) l'import est DANS cette fonction et (4) son argument est le paramètre de la fonction.
 * Toute autre forme reste calculée (ROUGE). Plusieurs occurrences du texte → ROUGE, même pour l'occurrence attendue.
 */
function ausnahmeAnwenden(s, text, relDatei, ausnahme, erg) {
  if (!ausnahme || relDatei !== ausnahme.datei || !s.berechnet.length) return s.berechnet;
  let vorkommen = 0; for (let i = text.indexOf(ausnahme.text); i >= 0; i = text.indexOf(ausnahme.text, i + 1)) vorkommen += 1;
  if (vorkommen !== 1) return [...s.berechnet, { art: `exception : texte admis trouvé ${vorkommen} fois (1 exigée)`, zeile: 0 }];
  const fn = s.funktionen.find((f) => text.slice(f.start, f.end) === ausnahme.text);
  // décision COORD3 23:41Z ④ : TOUTES les occurrences sensibles À L'INTÉRIEUR du texte exact de la fonction sont couvertes
  const rest = []; const gedeckt = [];
  for (const b of s.berechnet) { if (fn && typeof b.pos === "number" && b.pos >= fn.start && b.pos < fn.end) gedeckt.push(b); else rest.push(b); }
  if (gedeckt.length) erg.ausnahmen.push({ datei: relDatei, zeile: gedeckt.map((b) => b.zeile).sort((a, b) => a - b)[0], fonction: fn.name, gedeckt: gedeckt.length });
  return rest;
}
function fertig(erg) { return { ...erg, extern: [...erg.extern].sort() }; }

/** Verdict d'une fermeture : VERT seulement si 0 nom de paie, 0 import calculé, 0 import relatif non résolu. */
export function verdikt(erg) {
  if (erg.paie.length) return { gruen: false, grund: `ROUGE (paie) : ${erg.paie.length} import(s) vers un nom de paie` };
  if (erg.berechnet.length) return { gruen: false, grund: `ROUGE — NON PROUVÉ (import calculé) : ${erg.berechnet.map((b) => `${b.datei}:${b.zeile} ${b.art}`).join(" ; ")}` };
  if (erg.unaufgeloest.length) return { gruen: false, grund: `ROUGE — NON PROUVÉ (import relatif non résolu) : ${erg.unaufgeloest.map((u) => `${u.datei}:${u.zeile}`).join(" ; ")}` };
  const ausn = (erg.ausnahmen || []).length ? ` (exception exacte admise : ${erg.ausnahmen.map((a) => `${a.datei}:${a.zeile} ${a.fonction || "ligne exacte"}`).join(" ; ")})` : "";
  return { gruen: true, grund: `VERT : ${erg.dateien.length} fichier(s) locaux, 0 paie, 0 import calculé${ausn}` };
}

/** R1 : un script HORS SERVICE. Rend { ok, grund }. */
export function horsServicePruefen(text, datei = "x.mjs") {
  let ast;
  try { ast = parsen(text, datei.endsWith(".mjs") ? datei : datei + ".mjs"); } catch (e) { return { ok: false, grund: `source illisible par le parseur : ${e.message}` }; }
  const koerper = ast.program.body;
  const statisch = koerper.filter((n) => n.type === "ImportDeclaration" || n.type === "ExportAllDeclaration" || (n.type === "ExportNamedDeclaration" && n.source));
  if (statisch.length) return { ok: false, grund: `${statisch.length} import(s) statique(s) (l. ${statisch.map(zeile).join(", ")}) : ils s'exécutent AVANT le corps` };
  if (ast.program.directives && ast.program.directives.length) return { ok: false, grund: "directive avant process.exit(2)" };
  const erste = koerper[0];
  const exit2 = erste && erste.type === "ExpressionStatement" && erste.expression.type === "CallExpression" && erste.expression.callee.type === "MemberExpression"
    && erste.expression.callee.object.type === "Identifier" && erste.expression.callee.object.name === "process" && !erste.expression.callee.computed
    && erste.expression.callee.property.name === "exit" && erste.expression.arguments.length === 1 && erste.expression.arguments[0].type === "NumericLiteral" && erste.expression.arguments[0].value === 2;
  if (!exit2) return { ok: false, grund: `la 1re instruction n'est pas process.exit(2) (l. ${zeile(erste)}, ${erste ? erste.type : "aucune"})` };
  return { ok: true, grund: `0 import statique ; 1re instruction = process.exit(2) (l. ${zeile(erste)})` };
}
