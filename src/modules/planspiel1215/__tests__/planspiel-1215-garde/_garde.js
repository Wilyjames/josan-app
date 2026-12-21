// ============================================================
//  REPRISE 15.12.2026 — H4 GARDES du Planspiel 1215 (concept:planspiel_1215) : l'outil commun des bancs transverses.
//  Les bancs scannent TOUT src/modules/planspiel1215/** (sauf ce dossier de gardes) et appliquent des règles
//  génériques. Chaque règle est une fonction pure (fichier, source) → [befund] ; chaque befund nomme le fichier
//  fautif, la ligne et la règle. Dossier vide (aujourd'hui) : aucun fichier, aucun befund, les bancs passent.
//  Contrat : docs/planspiel-1215/INTEGRATION.md (branche reprise/planspiel-contrat-1215).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "@babel/parser";

export const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../..");
export const PS_DIR = "src/modules/planspiel1215";
export const GARDE_DIR = `${PS_DIR}/__tests__/planspiel-1215-garde`;
export const BASIS = "6346443653";
export const lies = (rel) => fs.readFileSync(path.join(WURZEL, rel), "utf8");

const QUELL_EXT = /\.(m?js|jsx|ts|tsx|css)$/;
/** Tous les fichiers sources de src/modules/planspiel1215/** (chemins relatifs à la racine), sans ce dossier de gardes. */
export function planspielDateien() {
  const out = [];
  const gehe = (rel) => {
    const abs = path.join(WURZEL, rel);
    if (!fs.existsSync(abs)) return;
    for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
      const r = `${rel}/${e.name}`;
      if (r === GARDE_DIR || r.startsWith(`${GARDE_DIR}/`)) continue;
      if (e.isDirectory()) gehe(r);
      else if (QUELL_EXT.test(e.name)) out.push(r);
    }
  };
  gehe(PS_DIR);
  return out.sort();
}
export const istTest = (rel) => /(^|\/)__tests__\//.test(rel) || /\.(test|spec)\.[mc]?[jt]sx?$/.test(rel);
export const istLeser = (rel) => /^src\/modules\/planspiel1215\/lesen\/[^/]+\.m?js$/.test(rel) && !istTest(rel);

/** AST babel (JSX) ; null pour le CSS. Une erreur de syntaxe est un befund, jamais un banc vert par défaut. */
export function ast(quelle, datei = "") {
  if (/\.css$/.test(datei)) return null;
  return parse(quelle, { sourceType: "module", errorRecovery: false, plugins: ["jsx", ...(/\.tsx?$/.test(datei) ? ["typescript"] : [])] });
}

/** Parcourt l'AST : besuch(knoten, eltern, schluessel). */
export function laufe(knoten, besuch, eltern = null, schluessel = null) {
  if (!knoten || typeof knoten.type !== "string") return;
  besuch(knoten, eltern, schluessel);
  for (const k of Object.keys(knoten)) {
    if (k === "loc" || k === "start" || k === "end" || k === "leadingComments" || k === "trailingComments" || k === "innerComments" || k === "extra") continue;
    const v = knoten[k];
    if (Array.isArray(v)) for (const x of v) laufe(x, besuch, knoten, k);
    else if (v && typeof v.type === "string") laufe(v, besuch, knoten, k);
  }
}

export const befund = (datei, zeile, regel, text) => ({ datei, zeile, regel, text });
/** Message lisible : « src/…/fichier.jsx:12 [règle] texte », un par ligne. */
export const bericht = (liste) => liste.map((b) => `${b.datei}:${b.zeile ?? "?"} [${b.regel}] ${b.text}`).join("\n");

/** Les spécificateurs importés : import/export from, import(), require(). */
export function importe(baum) {
  const out = [];
  laufe(baum, (n) => {
    if ((n.type === "ImportDeclaration" || n.type === "ExportNamedDeclaration" || n.type === "ExportAllDeclaration") && n.source) out.push({ spez: n.source.value, zeile: n.loc.start.line });
    if (n.type === "ImportExpression" && n.source) out.push({ spez: n.source.type === "StringLiteral" ? n.source.value : null, zeile: n.loc.start.line });
    if (n.type === "CallExpression" && (n.callee.type === "Import" || (n.callee.type === "Identifier" && n.callee.name === "require")) && n.arguments.length) {
      const a = n.arguments[0];
      out.push({ spez: a.type === "StringLiteral" ? a.value : a.type === "TemplateLiteral" && !a.expressions.length ? a.quasis[0].value.cooked : null, zeile: n.loc.start.line });
    }
  });
  return out;
}

const ENDUNGEN = ["", ".js", ".jsx", ".mjs", ".ts", ".tsx", "/index.js", "/index.jsx"];
/** Résout un spécificateur relatif en chemin relatif à la racine ; un paquet → null. */
export function aufloesen(von, spez) {
  if (!spez || !spez.startsWith(".")) return null;
  const basis = path.join(path.dirname(path.join(WURZEL, von)), spez.split("?")[0]);
  for (const e of ENDUNGEN) {
    const p = basis + e;
    if (fs.existsSync(p) && fs.statSync(p).isFile()) return path.relative(WURZEL, p).split(path.sep).join("/");
  }
  return path.relative(WURZEL, basis).split(path.sep).join("/");
}

/** Les textes d'une source : littéraux, morceaux de gabarit, texte JSX, avec leur ligne et leur contexte. */
export function texte(baum) {
  const out = [];
  laufe(baum, (n) => {   // chaque nœud sous un attribut JSX porte le nom de l'attribut (className, data-*, style …)
    if (n.type !== "JSXAttribute" || !n.value) return;
    const name = n.name.type === "JSXNamespacedName" ? `${n.name.namespace.name}:${n.name.name.name}` : n.name.name;
    laufe(n.value, (k) => { k.__attr = name; });
  });
  laufe(baum, (n) => {   // « {n} h » : le texte JSX qui suit une expression
    if (n.type !== "JSXElement" && n.type !== "JSXFragment") return;
    n.children.forEach((c, i) => { if (c.type === "JSXText" && i > 0 && n.children[i - 1].type === "JSXExpressionContainer") c.__nachAusdruck = true; });
  });
  laufe(baum, (n, eltern, schl) => {
    const attr = n.__attr || null;
    if (n.type === "StringLiteral") {
      if (eltern && (eltern.type === "ImportDeclaration" || eltern.type === "ExportNamedDeclaration" || eltern.type === "ExportAllDeclaration")) return;
      if (eltern && (eltern.type === "ObjectProperty" || eltern.type === "ClassProperty") && schl === "key") return;
      out.push({ art: "string", wert: n.value, zeile: n.loc.start.line, attr });
    } else if (n.type === "TemplateLiteral") {
      n.quasis.forEach((q, i) => out.push({ art: "template", wert: q.value.cooked ?? q.value.raw, zeile: q.loc.start.line, nachAusdruck: i > 0, attr }));
    } else if (n.type === "JSXText") {
      out.push({ art: "jsx", wert: n.value, zeile: n.loc.start.line, nachAusdruck: !!n.__nachAusdruck, attr: null });
    }
  });
  return out;
}

/** Marque d'exception sur la ligne : `garde:<nom> <raison>` (commentaire), pour un cas justifié et relu. */
export const ausnahme = (quelle, zeile, name) => new RegExp(`garde:${name}\\s+\\S`).test((quelle.split("\n")[zeile - 1] || ""));

/** Les fonctions serveur créées par les migrations (schéma public ou sans schéma), noms en minuscules. */
export function serverFunktionen(sqlTexte) {
  const s = new Set();
  const re = /create\s+(?:or\s+replace\s+)?function\s+(?:"?public"?\s*\.\s*)?"?([a-z_][a-z0-9_]*)"?\s*\(/gi;
  for (const t of sqlTexte) {
    let m;
    while ((m = re.exec(t))) s.add(m[1].toLowerCase());   // `autre_schema.f(` ne correspond pas : le nom capturé doit être suivi de « ( »
  }
  return s;
}

/** Applique une règle à chaque fichier du Planspiel ; une source illisible est elle-même un befund qui nomme le fichier. */
export function pruefeAlle(regel, filter = () => true) {
  const out = [];
  for (const d of planspielDateien().filter(filter)) {
    try { out.push(...regel(d, lies(d))); } catch (e) { out.push(befund(d, e && e.loc ? e.loc.line : null, "syntaxe", `illisible pour la garde : ${String((e && e.message) || e).slice(0, 120)}`)); }
  }
  return out;
}
