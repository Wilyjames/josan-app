// T36 (12.11.2026, A.u-app1) — l'analyse partagée des bancs d'équivalence : où vit un écran sorti d'App.jsx
// (App.jsx tant qu'il y est, son module ensuite), son texte exact, et vers QUOI chacun de ses noms libres se résout.
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { parse } from "@babel/parser";
import traverseModule from "@babel/traverse";
const traverse = traverseModule.default || traverseModule;

const WURZEL = path.resolve(new URL("../../..", import.meta.url).pathname);
const rel = (p) => path.relative(WURZEL, p).split(path.sep).join("/");
export const APP_DATEI = path.join(WURZEL, "src/legacy/App.jsx");

/** Le fichier qui DÉCLARE `name` au niveau du programme : App.jsx d'abord, sinon le module donné. */
export function wo(name, modul) {
  for (const f of [APP_DATEI, path.join(WURZEL, modul)]) {
    if (!existsSync(f)) continue;
    const t = readFileSync(f, "utf8");
    if (new RegExp(`^(export )?function ${name}\\(`, "m").test(t)) return f;
  }
  throw new Error(`${name} : déclaré nulle part`);
}

/** { datei, text, sha, aufloesung } — aufloesung : nom libre → "fichier#export" (ou "global").
 *  `ersatz` : des lignes RESTÉES dans App.jsx par décision (T36 : rechtUmschalten/rechteStandard, le drehbuch les
 *  cite). Le module les reçoit par UNE ligne d'appel ; l'analyse remet les lignes d'App.jsx (lues par leur NUMÉRO)
 *  à la place de cette ligne : le texte remonté doit être celui d'avant, octet pour octet. */
export function analyse(name, modul, ersatz = [], rueck = []) {   // design-stamm-5 : `rueck` = corrections déclarées APRÈS le déplacement, ramenées au texte d'avant (nombre exact exigé)
  const datei = wo(name, modul);
  let src = readFileSync(datei, "utf8");
  if (datei !== APP_DATEI) {
    const app = readFileSync(APP_DATEI, "utf8").split("\n");
    for (const e of ersatz) {
      const zeilen = src.split("\n");
      const i = zeilen.findIndex((l) => l.startsWith(e.aufruf));
      if (i < 0) throw new Error(`ersatz : ligne d'appel « ${e.aufruf} » absente de ${rel(datei)}`);
      zeilen.splice(i, e.bis - e.von + 1, ...app.slice(e.von - 1, e.bis));   // la ligne d’appel et ses lignes vides : même numérotation que le texte d’avant
      src = zeilen.join("\n");
    }
    for (const r of rueck) {
      const n = src.split(r.neu).length - 1;
      if (n !== r.anzahl) throw new Error(`rueck : « ${r.neu} » trouvé ${n} fois dans ${rel(datei)}, ${r.anzahl} attendu(s)`);
      src = src.split(r.neu).join(r.alt);
    }
  }
  const ast = parse(src, { sourceType: "module", plugins: ["jsx"] });
  let fn = null; const importe = {}; const reactDestr = new Set();
  traverse(ast, {
    ImportDeclaration(p) {
      const ziel = p.node.source.value;
      const abs = ziel.startsWith(".") ? rel(path.resolve(path.dirname(datei), ziel)) : ziel;
      for (const s of p.node.specifiers) importe[s.local.name] = abs + "#" + (s.type === "ImportDefaultSpecifier" ? "default" : s.type === "ImportNamespaceSpecifier" ? "*" : (s.imported.name || s.imported.value));
    },
    VariableDeclarator(p) {
      if (p.parentPath.parentPath.isProgram() && p.node.id.type === "ObjectPattern" && p.node.init && p.node.init.type === "Identifier" && p.node.init.name === "React")
        for (const pr of p.node.id.properties) reactDestr.add(pr.value.name);
    },
    FunctionDeclaration(p) { if (p.node.id && p.node.id.name === name && (p.parentPath.isProgram() || p.parentPath.isExportNamedDeclaration())) fn = p; },
  });
  if (!fn) throw new Error(`${name} : fonction introuvable dans ${rel(datei)}`);
  const text = src.slice(fn.node.start, fn.node.end);
  const aufloesung = {};
  fn.traverse({ ReferencedIdentifier(q) {
    const n = q.node.name;
    if (q.isJSXIdentifier() && (/^[a-z]/.test(n) || (q.parentPath.isJSXMemberExpression() && q.parentPath.node.property === q.node))) return;
    const b = q.scope.getBinding(n);
    if (b && b.scope.block.type !== "Program") return;
    let ziel;
    if (!b) ziel = "global";
    else if (b.kind === "module") ziel = importe[n];
    else if (reactDestr.has(n)) ziel = "react#" + n;
    else ziel = "src/legacy/App.jsx#" + n;   // déclaration de haut niveau : elle doit vivre dans App.jsx (avant) ou y être importée (après)
    aufloesung[n] = ziel;
  } });
  // après le déplacement, un nom importé d'App.jsx doit y être EXPORTÉ
  return { datei: rel(datei), text, sha: createHash("sha256").update(text).digest("hex"), aufloesung: Object.fromEntries(Object.entries(aufloesung).sort()) };
}
