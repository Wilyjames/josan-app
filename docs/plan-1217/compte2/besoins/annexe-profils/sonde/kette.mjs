// I110 : chaîne d'usage d'un lecteur, symbole par symbole, sur les fichiers atteignables depuis main.jsx.
// Niveau 0 : le symbole de haut niveau qui contient la ligne lue. Niveau n+1 : les symboles de haut niveau
// qui le nomment (même fichier, ou fichier qui importe le module qui le définit). Paie : jamais ouverte.
// Usage : node kette.mjs <arbre> <fichier:ligne>...   → une ligne JSON par lecture
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
const W = path.resolve(process.argv[2]); const HIER = path.dirname(new URL(import.meta.url).pathname);
const require = createRequire(path.join(W, "package.json")); const { parse } = require("@babel/parser");
const LOHN_PFAD = /(^|\/)(lohn[^/]*|AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js)$|(^|\/)src\/modules\/lohn(\/|$)|gehalt/i;
const ERREICH = JSON.parse(fs.readFileSync(path.join(HIER, "alle-erreichbar.json"), "utf8")).filter((f) => !LOHN_PFAD.test(f));
const INFO = new Map();
function info(f) {
  if (INFO.has(f)) return INFO.get(f);
  const src = fs.readFileSync(path.join(W, f), "utf8"); let ast;
  try { ast = parse(src, { sourceType: "module", plugins: ["jsx"], errorRecovery: true }); } catch { INFO.set(f, null); return null; }
  const a = src.split(""); for (const c of ast.comments || []) for (let k = c.start; k < c.end; k++) if (a[k] !== "\n") a[k] = " ";
  const code = a.join("").replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g, (m) => m[0] + " ".repeat(m.length - 2) + m[0]);   // même longueur : les positions de l'AST restent justes
  const tops = [];   // {name, s, e, a, b}
  for (const st of ast.program.body) {
    let d = st; if (/^Export/.test(st.type) && st.declaration) d = st.declaration;
    if ((d.type === "FunctionDeclaration" || d.type === "ClassDeclaration") && d.id) tops.push({ name: d.id.name, s: st.start, e: st.end, a: st.loc.start.line, b: st.loc.end.line });
    else if (d.type === "VariableDeclaration") { for (const v of d.declarations) if (v.id && v.id.name) tops.push({ name: v.id.name, s: v.start, e: v.end, a: v.loc.start.line, b: v.loc.end.line }); }
    else if (st.type === "ExportDefaultDeclaration") tops.push({ name: "default", s: st.start, e: st.end, a: st.loc.start.line, b: st.loc.end.line });
    else tops.push({ name: "<oben:" + st.type + ">", s: st.start, e: st.end, a: st.loc.start.line, b: st.loc.end.line });
  }
  const r = { code, tops, roh: a.join("") }; INFO.set(f, r); return r;   // roh : commentaires blanchis, chaînes gardées (chemins d'import)
}
const basis = (f) => { const b = path.basename(f).replace(/\.(jsx?|mjs)$/, ""); return b === "index" ? path.basename(path.dirname(f)) : b; };
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function nutzer(f, name) {   // symboles de haut niveau qui nomment f#name
  const out = []; const re = new RegExp(`(?<![\\w$.])${esc(name)}(?![\\w$])`, "g");
  const imp = new RegExp(`(from|import\\()\\s*["'][^"']*/${esc(basis(f))}(/index)?(\\.jsx?|\\.mjs)?["']`);
  for (const g of ERREICH) {
    const I = info(g); if (!I) continue;
    if (g !== f && !imp.test(I.roh)) continue;
    for (const m of I.code.matchAll(re)) {
      const t = I.tops.find((t) => m.index >= t.s && m.index < t.e);
      if (!t) continue; if (g === f && t.name === name) continue;
      if (/^import/.test(I.code.slice(t.s, t.s + 6))) continue;
      out.push({ f: g, name: t.name, z: I.code.slice(0, m.index).split("\n").length });
    }
  }
  const seen = new Set(); return out.filter((x) => { const k = x.f + "#" + x.name; if (seen.has(k)) return false; seen.add(k); return true; });
}
for (const arg of process.argv.slice(3)) {
  const [ort, schluessel] = arg.split("@"); const k = ort.lastIndexOf(":"); const f = ort.slice(0, k); const z = Number(ort.slice(k + 1));
  if (LOHN_PFAD.test(f)) { console.log(JSON.stringify({ arg, paie: true })); continue; }
  // le bloc de haut niveau qui contient la chaîne de la clé sur cette ligne (une ligne peut porter plusieurs instructions)
  const I = info(f); const roh = fs.readFileSync(path.join(W, f), "utf8"); const zs = roh.split("\n").slice(0, z - 1).join("\n").length + (z > 1 ? 1 : 0);
  const pos = schluessel ? roh.indexOf(schluessel, zs) : -1;
  const t0 = (pos >= 0 && I.tops.find((t) => pos >= t.s && pos < t.e)) || I.tops.find((t) => t.a <= z && t.b >= z);
  const stufen = [[{ f, name: t0 ? t0.name : "?", z }]]; const besucht = new Set([f + "#" + (t0 && t0.name)]);
  let jsx = null;
  for (let n = 0; n < 6 && !jsx; n++) {
    const next = [];
    for (const s of stufen[n]) { if (s.name.startsWith("<oben")) continue; for (const u of nutzer(s.f, s.name)) { const key = u.f + "#" + u.name; if (besucht.has(key)) continue; besucht.add(key); next.push(u); if (!jsx && (/\.jsx$/.test(u.f) || u.name.startsWith("<oben"))) jsx = u; } }
    if (!next.length) break; stufen.push(next.slice(0, 40));
  }
  console.log(JSON.stringify({ arg, stufen: stufen.map((s) => s.slice(0, 5).map((x) => `${x.f.replace(/^src\//, "")}:${x.z}#${x.name}`)), n: stufen.map((s) => s.length), erstes_jsx_oder_oben: jsx && `${jsx.f}:${jsx.z}#${jsx.name}` }));
}
