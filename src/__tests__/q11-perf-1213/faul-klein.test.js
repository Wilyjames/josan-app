// ============================================================
//  Q11 PERF (13.12.2026) — le groupe « faul-klein » de scripts/lib/chunk-plan.mjs.
//  La borne MAX_ASSETS (public/sw.js) était atteinte : 140 fichiers sous assets/, marge nulle.
//  14 petits morceaux à la demande vont en UN fichier. Ce banc tient les trois conditions qui rendent
//  le regroupement sans effet sur le comportement :
//   ① chaque module de la liste existe, n'est ni sous lohn ni dans les listes de démarrage (HUELLE_DAZU,
//     MA_DAZU, MA_EIGEN, START_DAZU), et n'est importé STATIQUEMENT par aucun module de l'app : il ne
//     se charge que par import() ;
//   ② son niveau supérieur est PUR (imports nommés, déclarations, valeurs littérales) et n'importe aucun
//     CSS : le charger en même temps qu'un voisin n'exécute rien et ne pose aucune règle de style ;
//   ③ le groupe vient en DERNIER, sous demodata : il ne prend que des modules que les autres groupes laissent.
//  Les mutants : un import à effet, un appel au niveau supérieur, une feuille importée → refusés.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs"; import path from "node:path";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import { parse } from "@babel/parser";
import { FAUL_KLEIN, HUELLE_DAZU, MA_DAZU, MA_EIGEN, START_DAZU, chunkPlan } from "../../../scripts/lib/chunk-plan.mjs";

const RACINE = path.resolve(__dirname, "../../..");
const lies = (r) => fs.readFileSync(path.join(RACINE, r), "utf8");

const pur = (n) => { if (!n) return true; switch (n.type) {
  case "StringLiteral": case "NumericLiteral": case "BooleanLiteral": case "NullLiteral": case "Identifier":
  case "ArrowFunctionExpression": case "FunctionExpression": case "ClassExpression": case "RegExpLiteral": return true;
  case "TemplateLiteral": return n.expressions.every(pur);
  case "ObjectExpression": return n.properties.every((p) => p.type === "SpreadElement" ? pur(p.argument) : p.type === "ObjectMethod" || ((!p.computed || pur(p.key)) && pur(p.value)));
  case "ArrayExpression": return n.elements.every((e) => !e || pur(e.type === "SpreadElement" ? e.argument : e));
  case "UnaryExpression": return pur(n.argument);
  case "BinaryExpression": case "LogicalExpression": return pur(n.left) && pur(n.right);
  case "ConditionalExpression": return pur(n.test) && pur(n.consequent) && pur(n.alternate);
  case "MemberExpression": return pur(n.object) && (!n.computed || pur(n.property));
  case "NewExpression": case "CallExpression": { const c = n.callee; const name = c.type === "MemberExpression" ? `${c.object.name}.${c.property.name}` : c.name;
    return ["Object.freeze", "Set", "Map", "RegExp", "Object.keys", "Object.entries", "Object.fromEntries", "WeakMap", "WeakSet", "Array.from", "String"].includes(name) && n.arguments.every(pur); }
  default: return false; } };

/** Ce qui s'exécuterait au chargement : liste vide = module pur. */
export function effekte(src) {
  const ast = parse(src, { sourceType: "module", plugins: ["jsx"] }).program; const aus = [];
  for (let s of ast.body) {
    if (s.type === "ImportDeclaration") { if (/\.css$/.test(s.source.value)) aus.push("css " + s.source.value); else if (!s.specifiers.length) aus.push("import à effet " + s.source.value); continue; }
    if (s.type === "ExportAllDeclaration" || s.type === "FunctionDeclaration" || s.type === "ClassDeclaration" || s.type === "EmptyStatement") continue;
    if (s.type === "ExportNamedDeclaration" || s.type === "ExportDefaultDeclaration") { if (!s.declaration) continue; s = s.declaration;
      if (s.type === "FunctionDeclaration" || s.type === "ClassDeclaration") continue;
      if (s.type !== "VariableDeclaration") { if (!pur(s)) aus.push("export default impur"); continue; } }
    if (s.type === "VariableDeclaration") { for (const d of s.declarations) if (!pur(d.init)) aus.push("init " + (d.id.name || "?")); continue; }
    aus.push(s.type);
  }
  return aus;
}

function alleQuellen(d = path.join(RACINE, "src"), aus = []) {
  for (const n of fs.readdirSync(d)) { const p = path.join(d, n); const st = fs.statSync(p);
    if (st.isDirectory()) { if (n !== "__tests__" && n !== "node_modules") alleQuellen(p, aus); } else if (/\.(js|jsx|mjs)$/.test(n) && !/\.test\./.test(n)) aus.push(p); }
  return aus;
}

describe("Q11 · faul-klein — 13 petits morceaux à la demande en un fichier, sans effet", () => {
  it("① chaque module existe, hors lohn, hors listes de démarrage, jamais importé statiquement", () => {
    expect(FAUL_KLEIN.length).toBe(11); expect(FAUL_KLEIN).not.toContain("/src/modules/assistent/components/AssistentFrageSpaet.jsx");   /* 26.12.2026 : il lit l'assistant (2,1 Mo gz) ; gardé sur un vrai build par ma-leicht.test.js */ expect(FAUL_KLEIN).not.toContain("/src/modules/kennzahlenSchirm/KennzahlenSchirm.jsx");   // 24.12.2026 : il tire geteilt-spaet (gardé sur un vrai build par start-ma-leicht.test.js)
    expect(FAUL_KLEIN).not.toContain("/src/lib/faulVorladen.js");   // chargé par AuthGate après la connexion : il tirerait le groupe à chaque démarrage
    expect(FAUL_KLEIN).not.toContain("/src/lib/dokument/maKatalog.js");   // chargé au démarrage de l'app MA (mesuré) : même raison
    const boot = [...HUELLE_DAZU, ...MA_DAZU, ...MA_EIGEN, ...START_DAZU];
    for (const m of FAUL_KLEIN) {
      expect(fs.existsSync(path.join(RACINE, m)), m).toBe(true);
      expect(m, m).not.toMatch(/\/lohn/i);
      expect(boot, m).not.toContain(m);
    }
    const statisch = []; let dynamisch = 0;
    for (const f of alleQuellen()) {
      const s = fs.readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, " ").replace(/(^|[^:\\])\/\/.*$/gm, "$1");
      for (const m of FAUL_KLEIN) {
        const name = path.basename(m).replace(/\.(jsx?|mjs)$/, "");
        const re = new RegExp(`import\\s+[^;'"]*?from\\s*["'][^"']*/${name}(?:\\.jsx?)?["']`, "g");
        for (const t of s.matchAll(re)) { const ziel = path.resolve(path.dirname(f), t[0].match(/["']([^"']+)["']/)[1]).replace(/\.(jsx?|mjs)$/, "");
          if ((ziel + path.extname(m)).endsWith(m) || ziel.endsWith(m.replace(/\.(jsx?|mjs)$/, ""))) statisch.push(path.relative(RACINE, f) + " → " + m); }
        if (new RegExp(`import\\(\\s*["'][^"']*/${name}(?:\\.jsx?)?["']`).test(s)) dynamisch++;
      }
    }
    expect(statisch).toEqual([]);
    expect(dynamisch).toBeGreaterThanOrEqual(FAUL_KLEIN.length);
  });

  it("② niveau supérieur pur, aucun CSS — pour chacun des 13", () => {
    const schlecht = FAUL_KLEIN.map((m) => [m, effekte(lies(m.slice(1)))]).filter(([, e]) => e.length);
    expect(schlecht).toEqual([]);
  });

  it("② mutants : import à effet, appel au niveau supérieur, feuille de style, export d'un appel → refusés", () => {
    expect(effekte('import "./x.js";\nexport const a = 1;')).toEqual(["import à effet ./x.js"]);
    expect(effekte('import { f } from "./x.js";\nf();')).toEqual(["ExpressionStatement"]);
    expect(effekte('import "./a.css";')).toEqual(["css ./a.css"]);
    expect(effekte('import { f } from "./x.js";\nexport const a = f();')).toEqual(["init a"]);
    expect(effekte('export default function X() { return <div/>; }\nexport const K = Object.freeze({ a: [1, "b"] });')).toEqual([]);
  });

  it("③ le groupe vient en dernier, sous demodata, et ne prend que la liste", () => {
    const g = chunkPlan().gruppen;
    expect(g.map((x) => x.name).slice(-2)).toEqual(["demodata", "faul-klein"]);
    expect(g[g.length - 2].priority).toBeGreaterThan(g[g.length - 1].priority);
    const fk = g[g.length - 1];
    for (const m of FAUL_KLEIN) expect(fk.test("/home/u/josan-app" + m), m).toBe(true);
    expect(fk.test("/home/u/josan-app/src/lib/rechte.js")).toBe(false);
    expect(fk.test("/home/u/josan-app/src/modules/lohn/bueroEinsaetze.js")).toBe(false);
  });
});
