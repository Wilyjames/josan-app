// I110 : atteignabilité depuis src/main.jsx par le graphe d'imports (statiques, dynamiques, réexports).
// Paie : un chemin de paie n'est jamais ouvert (feuille). Usage : node erreichbar.mjs <arbre> <fichier>... → JSON
import fs from "node:fs"; import path from "node:path";
const W = path.resolve(process.argv[2]);
const LOHN_PFAD = /(^|\/)(lohn[^/]*|AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js)$|(^|\/)src\/modules\/lohn(\/|$)|gehalt/i;
const EXT = ["", ".js", ".jsx", ".mjs", "/index.js", "/index.jsx", "/index.mjs"];
function aufloesen(von, spec) {
  if (!spec.startsWith(".") && !spec.startsWith("/src/")) return null;
  const basis = spec.startsWith("/src/") ? path.join(W, spec) : path.resolve(path.dirname(path.join(W, von)), spec);
  for (const e of EXT) { const p = basis + e; if (fs.existsSync(p) && fs.statSync(p).isFile()) return path.relative(W, p); }
  return null;
}
const RE = /(?:import|export)\s[^'"`;]*?from\s*["']([^"']+)["']|import\s*\(\s*["']([^"']+)["']\s*\)|import\s+["']([^"']+)["']/g;
const vorgaenger = new Map(); const kanten = new Map();
const start = "src/main.jsx"; vorgaenger.set(start, null);
const q = [start];
while (q.length) {
  const f = q.shift(); if (LOHN_PFAD.test(f) || !/\.(js|jsx|mjs)$/.test(f)) continue;
  const src = fs.readFileSync(path.join(W, f), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  const out = [];
  for (const m of src.matchAll(RE)) { const r = aufloesen(f, m[1] || m[2] || m[3]); if (r) { out.push(r); if (!vorgaenger.has(r)) { vorgaenger.set(r, f); q.push(r); } } }
  kanten.set(f, out);
}
const kette = (f) => { const k = []; let x = f; while (x && k.length < 12) { k.push(x); x = vorgaenger.get(x); } return k.reverse(); };
const res = {};
for (const f of process.argv.slice(3)) res[f] = vorgaenger.has(f) ? { erreichbar: true, kette: kette(f) } : { erreichbar: false, importeure: [...kanten].filter(([, o]) => o.includes(f)).map(([g]) => g) };
if (process.env.ALLE) fs.writeFileSync(process.env.ALLE, JSON.stringify([...vorgaenger.keys()].filter((f) => !LOHN_PFAD.test(f))));
console.log(JSON.stringify({ dateien: vorgaenger.size, res }, null, 1));
