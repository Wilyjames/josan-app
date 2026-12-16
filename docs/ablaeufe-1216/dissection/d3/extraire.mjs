// Extracteur AST — D3 (kraftstoff, material, unterkunft, fuhrpark, fahrgemeinschaft, autopilotRessourcen, geraet)
import { parse } from "@babel/parser";
import traverseMod from "@babel/traverse";
import { execSync } from "node:child_process";
import fs from "node:fs";
const traverse = traverseMod.default || traverseMod;
const ROOT = process.cwd();
// Paie intouchable (règle de la Chefin) : aucun fichier dont le nom porte « lohn » n'est lu.
export const PAIE = /lohn|AbwesenheitenView/i;
export const MODULES = ["kraftstoff", "material", "unterkunft", "fuhrpark", "fahrgemeinschaft", "autopilotRessourcen", "geraet"];
export const files = execSync(`git ls-files ${MODULES.map((m) => `src/modules/${m}`).join(" ")}`, { encoding: "utf8" })
  .split("\n").filter((f) => /\.(m?js|jsx)$/.test(f) && !/\.test\.|__tests__|\.bank\.|\/bank\//.test(f) && !PAIE.test(f));

export const PRIM = new Set(["sSet", "saveFile", "zeileSchreiben", "zeileSchreibenAn", "dateiEntfernen", "unterkunftZuordnen",
  "fahrgemeinschaftBestaetigen", "fahrgemeinschaftAblehnen", "aufSchreiben", "d5EinSchreiber", "zeilenTuerSetzen", "logEreignis", "sDel", "sSetRoh", "kvSetzen", "setKv"]);
const SUPA_WRITE = new Set(["insert", "update", "upsert", "delete", "rpc"]);
const SIGNAL = /^(sende|sendeAlle|zurueckziehen|zurueckziehenAlle|raeumeAuf|erledigt|alsErledigt|quittieren|push)$/;

function parseFile(f) {
  const code = fs.readFileSync(f, "utf8");
  return parse(code, { sourceType: "module", plugins: ["jsx", "importAttributes", "topLevelAwait"], errorRecovery: true });
}
function lit(n) { if (!n) return null; if (n.type === "StringLiteral") return n.value; if (n.type === "Identifier") return "$" + n.name; if (n.type === "TemplateLiteral") return n.quasis.map((q) => q.value.cooked).join("${}"); return null; }
function arr(n) { return n && n.type === "ArrayExpression" ? n.elements.map(lit).filter(Boolean) : []; }
function objGet(o, k) { if (!o || o.type !== "ObjectExpression") return null; const p = o.properties.find((p) => p.key && (p.key.name === k || p.key.value === k)); return p ? p.value : null; }
function keyName(k) { return k ? (k.name || k.value || null) : null; }

const out = { repos: [], calls: [], imports: {}, graph: {}, defs: {} };
const localObjs = {};

for (const f of files) {
  let ast; try { ast = parseFile(f); } catch (e) { console.error("PARSE", f, e.message); continue; }
  const imports = {};
  const objDecl = {};   // nom de variable -> ObjectExpression (même fichier)
  traverse(ast, {
    ImportDeclaration(p) { for (const s of p.node.specifiers) imports[s.local.name] = { src: p.node.source.value, name: s.imported ? (s.imported.name || s.imported.value) : "default" }; },
    VariableDeclarator(p) { if (p.node.id.type === "Identifier" && p.node.init && p.node.init.type === "ObjectExpression") objDecl[p.node.id.name] = p.node.init; },
  });
  out.imports[f] = imports;
  // unité englobante
  function unit(p) {
    const chain = [];
    let c = p.parentPath;
    while (c) {
      const n = c.node;
      if (n.type === "ObjectMethod" || (n.type === "ObjectProperty" && c.parentPath && /Function/.test(n.value?.type || ""))) chain.push(keyName(n.key));
      else if (n.type === "FunctionDeclaration" && n.id) chain.push(n.id.name);
      else if (n.type === "VariableDeclarator" && n.id.type === "Identifier" && /Function|Call/.test(n.init?.type || "")) chain.push(n.id.name);
      else if (n.type === "ClassMethod") chain.push(keyName(n.key));
      c = c.parentPath;
    }
    return chain.filter(Boolean);
  }
  const g = out.graph[f] = {}; const defs = out.defs[f] = {};
  traverse(ast, {
    "FunctionDeclaration|VariableDeclarator|ObjectMethod|ObjectProperty|ClassMethod"(p) {
      const n = p.node; let nm = null;
      if (n.type === "FunctionDeclaration" && n.id) nm = n.id.name;
      else if (n.type === "VariableDeclarator" && n.id.type === "Identifier" && /Function|Call/.test(n.init?.type || "")) nm = n.id.name;
      else if (n.type === "ObjectMethod" || n.type === "ClassMethod" || (n.type === "ObjectProperty" && /Function/.test(n.value?.type || ""))) nm = keyName(n.key);
      if (nm && !defs[nm]) defs[nm] = n.loc.start.line;
    },
    CallExpression(p) {
      const n = p.node; const cal = n.callee; const line = n.loc.start.line;
      { const u = unit(p)[0]; let callee = null;
        if (cal.type === "Identifier") callee = cal.name;
        else if (cal.type === "MemberExpression" && !cal.computed && cal.object.type === "Identifier") callee = cal.object.name + "." + cal.property.name;
        else if (cal.type === "MemberExpression" && !cal.computed && cal.object.type === "ThisExpression") callee = "this." + cal.property.name;
        if (callee) { const k = u || "<top>"; (g[k] = g[k] || new Set()).add(callee); } }
      // définition de repository sérialisé
      if (cal.type === "Identifier" && cal.name === "seriellesRepository") {
        const decl = p.findParent((q) => q.isVariableDeclarator());
        let body = n.arguments[1];
        let via = null;
        if (body && body.type === "Identifier") { via = body.name; body = objDecl[body.name]; }
        if (body && body.type === "CallExpression") {
          // porte bâtie par une FABRIQUE : les portes sont les méthodes de l'objet que la fabrique RENVOIE
          via = lit(body.callee) || "call";
          const imp = body.callee.type === "Identifier" && imports[body.callee.name];
          body = null;
          if (imp && imp.src.startsWith(".")) {
            let q = new URL(imp.src, "file:///" + f).pathname.slice(1); if (!/\.(js|jsx|mjs)$/.test(q)) q += ".js";
            traverse(parseFile(q), { FunctionDeclaration(fp) {
              if (fp.node.id && fp.node.id.name === imp.name) for (const st of fp.node.body.body) if (st.type === "ReturnStatement" && st.argument && st.argument.type === "ObjectExpression") body = st.argument;
            } });
          }
        }
        const opts = n.arguments[2];
        const nurLesen = arr(objGet(opts, "nurLesen")); const still = arr(objGet(opts, "still"));
        const w = objGet(opts, "wache");
        let bereich = null, je = {}, ohneWache = [];
        if (w && w.type === "CallExpression" && w.callee.name === "torWache") {
          bereich = lit(w.arguments[0]);
          const o2 = w.arguments[1]; const jeO = objGet(o2, "je");
          if (jeO && jeO.type === "ObjectExpression") for (const pp of jeO.properties) if (pp.key) je[keyName(pp.key)] = lit(pp.value);
          ohneWache = arr(objGet(o2, "ohneWache"));
        }
        const methods = [];
        if (body && body.type === "ObjectExpression") for (const pp of body.properties) {
          if (pp.type === "SpreadElement") { methods.push({ name: "..." + (lit(pp.argument) || "spread"), line: pp.loc.start.line, spread: true }); continue; }
          const k = keyName(pp.key); if (!k) continue;
          const isFn = pp.type === "ObjectMethod" || /Function/.test(pp.value?.type || "") || (pp.value?.type === "Identifier") || pp.value?.type === "CallExpression";
          if (!isFn) continue;
          let defLine = pp.loc.start.line;
          methods.push({ name: k, line: defLine, ref: pp.value?.type === "Identifier" ? pp.value.name : null });
        }
        out.repos.push({ file: f, line, name: decl ? decl.node.id.name : null, key: lit(n.arguments[0]), via, bereich, je, ohneWache, nurLesen, still, methods });
        return;
      }
      let kind = null, what = null;
      if (cal.type === "Identifier" && PRIM.has(cal.name)) { kind = "prim"; what = cal.name; }
      if (cal.type === "MemberExpression" && !cal.computed) {
        const prop = cal.property.name; let obj = cal.object;
        const objName = obj.type === "Identifier" ? obj.name : null;
        if (SUPA_WRITE.has(prop)) {
          // chaîne supabase ? (.from(...).insert / supabase.rpc)
          let s = fs.readFileSync(f, "utf8").split("\n")[line - 1];
          if (/supabase|\.from\(|sb\.|client\./.test(s) || prop === "rpc") { kind = "supa"; what = prop + ":" + (s.match(/\.from\(["'`]([^"'`]+)/)?.[1] || s.match(/rpc\(["'`]([^"'`]+)/)?.[1] || "?"); }
        }
        if (!kind && objName) {
          const imp = imports[objName];
          if (objName === "notificationsRepository" || (imp && /notifications\//.test(imp.src))) { if (SIGNAL.test(prop)) { kind = "signal"; what = objName + "." + prop; } }
          else if (/(Repository|Tor|Tuer|Korrektur|Ausnahme|Stellvertretend)$/.test(objName)) { kind = "repo"; what = objName + "." + prop; }
        }
        if (!kind && objName && imports[objName] && /repository/i.test(imports[objName].src)) { kind = "xrepo"; what = objName + "." + prop; }
      }
      if (!kind && cal.type === "Identifier" && imports[cal.name]) {
        const imp = imports[cal.name];
        if (/notifications\//.test(imp.src)) { kind = "signalfn"; what = imp.name; }
        else if (/befehle\.metier/.test(imp.src)) { kind = "befehl"; what = imp.name; }
        else if (/(repository|Tuer|Tor)\.js$|\/(repository|abzugTuer)$/.test(imp.src) && !/^(use|seede)/.test(cal.name)) { kind = "xfn"; what = imp.src.replace(/^(\.\.\/)+/, "") + "#" + imp.name; }
      }
      if (kind) out.calls.push({ file: f, line, kind, what, unit: unit(p) });
    },
  });
}
for (const f in out.graph) for (const k in out.graph[f]) out.graph[f][k] = [...out.graph[f][k]];
export const EXTRAKT = out;
if (process.argv[1] && process.argv[1].endsWith("extraire.mjs")) {
fs.writeFileSync(process.argv[2] || "/tmp/claude-0/s/178862691593/scratchpad/extract.json", JSON.stringify(out, null, 1));
console.log("files", files.length, "repos", out.repos.length, "methods", out.repos.reduce((a, r) => a + r.methods.length, 0), "calls", out.calls.length);
const by = {}; for (const c of out.calls) by[c.kind] = (by[c.kind] || 0) + 1; console.log(by);
}
