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
function besuchen(knoten, f) {
  const stapel = [knoten];
  while (stapel.length) {
    const k = stapel.pop();
    if (!k || typeof k !== "object") continue;
    if (Array.isArray(k)) { for (const x of k) stapel.push(x); continue; }
    if (typeof k.type === "string") f(k);
    for (const [schl, wert] of Object.entries(k)) { if (schl === "loc" || schl === "start" || schl === "end" || schl === "extra" || schl === "leadingComments" || schl === "trailingComments" || schl === "innerComments") continue; if (wert && typeof wert === "object") stapel.push(wert); }
  }
}

const literal = (n) => {
  if (!n) return null;
  if (n.type === "StringLiteral") return n.value;
  if (n.type === "TemplateLiteral" && n.expressions.length === 0) return n.quasis.map((q) => q.value.cooked).join("");
  return null;
};
const zeile = (n) => (n && n.loc ? n.loc.start.line : 0);

/** Les spécifieurs d'un texte source : { statisch: [{spez, zeile}], dynamisch: [...], berechnet: [{art, zeile}], urls: [...] }. */
export function spezifizierer(text, datei) {
  const ast = parsen(text, datei);
  const raus = { statisch: [], dynamisch: [], berechnet: [], urls: [], funktionen: [] };
  besuchen(ast.program, (n) => {
    if (n.type === "FunctionDeclaration" && n.id) raus.funktionen.push({ name: n.id.name, start: n.start, end: n.end, params: n.params.map((x) => (x.type === "Identifier" ? x.name : null)) });
    if (n.type === "ImportDeclaration" || n.type === "ExportAllDeclaration" || (n.type === "ExportNamedDeclaration" && n.source)) raus.statisch.push({ spez: n.source.value, zeile: zeile(n) });
    else if (n.type === "TSImportEqualsDeclaration" && n.moduleReference && n.moduleReference.type === "TSExternalModuleReference") raus.statisch.push({ spez: n.moduleReference.expression.value, zeile: zeile(n) });
    else if (n.type === "ImportExpression" || (n.type === "CallExpression" && n.callee && n.callee.type === "Import")) {
      const s = literal(n.source || n.arguments[0]);
      const arg = n.source || n.arguments[0];
      if (s === null) raus.berechnet.push({ art: "import() non littéral", zeile: zeile(n), pos: n.start, argName: arg && arg.type === "Identifier" ? arg.name : null }); else raus.dynamisch.push({ spez: s, zeile: zeile(n) });
    } else if (n.type === "CallExpression" && n.callee && ((n.callee.type === "Identifier" && n.callee.name === "require") || (n.callee.type === "MemberExpression" && n.callee.object && n.callee.object.type === "Identifier" && n.callee.object.name === "module" && n.callee.property && n.callee.property.name === "require"))) {
      const s = literal(n.arguments[0]);
      if (s === null) raus.berechnet.push({ art: "require non littéral", zeile: zeile(n) }); else raus.dynamisch.push({ spez: s, zeile: zeile(n) });
    } else if (n.type === "MemberExpression" && n.object && n.object.type === "MetaProperty" && n.property && /^glob(Eager)?$/.test(n.property.name || "")) {
      raus.berechnet.push({ art: "import.meta.glob", zeile: zeile(n) });
    } else if (n.type === "NewExpression" && n.callee && n.callee.type === "Identifier" && n.callee.name === "URL" && n.arguments.length === 2 && n.arguments[1].type === "MemberExpression" && n.arguments[1].object && n.arguments[1].object.type === "MetaProperty") {
      const s = literal(n.arguments[0]);
      raus.urls.push({ spez: s === null ? "(non littéral)" : s, zeile: zeile(n) });
    }
  });
  return raus;
}

const relativ = (s) => s.startsWith("./") || s.startsWith("../") || s === "." || s === ".." || s.startsWith("/");

/** Candidats de résolution d'un spécifieur relatif, DANS L'ORDRE de vite. */
export function kandidaten(spez, vonDatei) {
  const basis = path.resolve(path.dirname(vonDatei), spez);
  return [basis, ...ENDUNGEN.map((e) => basis + e), ...ENDUNGEN.map((e) => path.join(basis, "index" + e))];
}

/**
 * Fermeture LOCALE des imports de `einstieg`. `wurzel` sert seulement à écrire les chemins en relatif.
 * Rend { dateien, extern, urls, paie, berechnet, unaufgeloest }. Aucun fichier n'est stat-é ni lu avant le test de son NOM.
 */
export function fermetureLokal(einstieg, { wurzel = path.dirname(einstieg), ausnahme = null } = {}) {
  const rel = (p) => path.relative(wurzel, p).split("\\").join("/");
  const erg = { dateien: [], extern: new Set(), urls: [], paie: [], berechnet: [], unaufgeloest: [], ausnahmen: [] };
  if (istPaieName(einstieg)) { erg.paie.push({ von: "(entrée)", nach: "(nom de paie, non lu)" }); return fertig(erg); }
  const gesehen = new Set(); const warte = [path.resolve(einstieg)];
  while (warte.length) {
    const datei = warte.shift();
    if (gesehen.has(datei)) continue; gesehen.add(datei);
    if (istPaieName(datei)) { erg.paie.push({ von: "?", nach: "(nom de paie, non lu)" }); continue; }   // ne peut arriver : testé avant l'ajout
    erg.dateien.push(rel(datei));
    if (path.extname(datei).toLowerCase() === ".json") continue;   // JSON : aucun import, jamais parsé
    const text = fs.readFileSync(datei, "utf8");   // nom testé ci-dessus ; sous la wache stricte en plus
    let s;
    try { s = spezifizierer(text, datei); } catch (e) { erg.berechnet.push({ datei: rel(datei), art: `source illisible par le parseur (${e.message})`, zeile: 0 }); continue; }
    for (const b of ausnahmeAnwenden(s, text, rel(datei), ausnahme, erg)) erg.berechnet.push({ datei: rel(datei), ...b });
    for (const u of s.urls) { if (u.spez !== "(non littéral)" && relativ(u.spez) && istPaieName(path.resolve(path.dirname(datei), u.spez))) erg.paie.push({ von: rel(datei), nach: "(URL : nom de paie, non lu)", zeile: u.zeile }); erg.urls.push({ datei: rel(datei), ...u }); }
    for (const { spez, zeile: z } of [...s.statisch, ...s.dynamisch]) {
      if (spez.startsWith("#")) { erg.berechnet.push({ datei: rel(datei), art: "spécifieur « # » (imports du package.json)", zeile: z }); continue; }
      if (!relativ(spez)) { if (istPaieName(spez)) erg.paie.push({ von: rel(datei), nach: "(paquet au nom de paie, non lu)", zeile: z }); erg.extern.add(spez.startsWith("node:") ? spez : spez.split("/").slice(0, spez.startsWith("@") ? 2 : 1).join("/")); continue; }
      const k = kandidaten(spez, datei);
      if (k.some(istPaieName)) { erg.paie.push({ von: rel(datei), nach: "(nom de paie, non lu)", zeile: z }); continue; }   // AVANT tout stat
      const treffer = k.find((c) => { try { return fs.statSync(c).isFile(); } catch { return false; } });
      if (!treffer) { erg.unaufgeloest.push({ datei: rel(datei), spez, zeile: z }); continue; }
      if (!gesehen.has(treffer)) warte.push(treffer);
    }
  }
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
  const rest = [];
  for (const b of s.berechnet) {
    if (fn && b.art === "import() non littéral" && b.pos > fn.start && b.pos < fn.end && b.argName && fn.params.length === 1 && fn.params[0] === b.argName) erg.ausnahmen.push({ datei: relDatei, zeile: b.zeile, fonction: fn.name });
    else rest.push(b);
  }
  if (erg.ausnahmen.filter((a) => a.datei === relDatei).length > 1) return [...rest, { art: "exception : plus d'un import admis dans la fonction", zeile: 0 }];
  return rest;
}
function fertig(erg) { return { ...erg, extern: [...erg.extern].sort() }; }

/** Verdict d'une fermeture : VERT seulement si 0 nom de paie, 0 import calculé, 0 import relatif non résolu. */
export function verdikt(erg) {
  if (erg.paie.length) return { gruen: false, grund: `ROUGE (paie) : ${erg.paie.length} import(s) vers un nom de paie` };
  if (erg.berechnet.length) return { gruen: false, grund: `ROUGE — NON PROUVÉ (import calculé) : ${erg.berechnet.map((b) => `${b.datei}:${b.zeile} ${b.art}`).join(" ; ")}` };
  if (erg.unaufgeloest.length) return { gruen: false, grund: `ROUGE — NON PROUVÉ (import relatif non résolu) : ${erg.unaufgeloest.map((u) => `${u.datei}:${u.zeile}`).join(" ; ")}` };
  const ausn = (erg.ausnahmen || []).length ? ` (exception exacte admise : ${erg.ausnahmen.map((a) => `${a.datei}:${a.zeile} ${a.fonction}`).join(" ; ")})` : "";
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
