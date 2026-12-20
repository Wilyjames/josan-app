// Brouillon D3 : de l'extraction AST aux gestes candidats (portes, appels, signaux, appelants).
// node docs/ablaeufe-1216/dissection/d3/brouillon.mjs <extract.json> <sortie.json>
import fs from "node:fs";
import { execSync } from "node:child_process";
const X = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const PAIE = /lohn|Lohn|AbwesenheitenView/;
const mod = (f) => f.split("/")[2];
const src = {}; const lines = (f) => (src[f] = src[f] || fs.readFileSync(f, "utf8").split("\n"));

// appels par fichier+unité
const callsBy = {};
for (const c of X.calls) { const k = c.file + "#" + (c.unit[0] || "<top>"); (callsBy[k] = callsBy[k] || []).push(c); }
// fichiers du périmètre par nom exporté (pour suivre les imports internes)
function resolveImport(f, name) {
  const imp = X.imports[f] && X.imports[f][name]; if (!imp || !imp.src.startsWith(".")) return null;
  let p = new URL(imp.src, "file:///" + f).pathname.slice(1); if (!/\.(js|jsx|mjs)$/.test(p)) p += ".js";
  return X.graph[p] ? { file: p, name: imp.name } : null;
}
function reach(file, start) {
  const seen = new Set(); const todo = [[file, start]]; const hits = [];
  while (todo.length) {
    const [f, u] = todo.pop(); const k = f + "#" + u; if (seen.has(k)) continue; seen.add(k);
    for (const c of callsBy[k] || []) hits.push(c);
    for (const cal of (X.graph[f] && X.graph[f][u]) || []) {
      let nm = cal.startsWith("this.") ? cal.slice(5) : cal;
      if (nm.includes(".")) { const [o, m] = nm.split("."); const r = resolveImport(f, o); if (r && X.graph[r.file]) todo.push([r.file, m]); if (o.startsWith("_")) todo.push([f, m]); continue; }
      if (X.graph[f] && X.graph[f][nm]) todo.push([f, nm]);
      const r = resolveImport(f, nm); if (r) todo.push([r.file, r.name]);
    }
  }
  return { hits, seen: [...seen] };
}
function enclosing(f, ln) {
  const L = lines(f);
  for (let i = ln - 1; i >= 0; i--) {
    const m = L[i].match(/^\s*(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s+([A-Za-z0-9_$]+)/) || L[i].match(/^(?:export\s+)?const\s+([A-Z][A-Za-z0-9_$]*)\s*=/);
    if (m) return m[1];
  }
  return null;
}
function callers(sym) {
  let out = "";
  try { out = execSync(`git grep -nE "\\b${sym.replace(/\./g, "\\.").replace(/\$/g, "\\$")}\\(" -- src ':!*.test.*' ':!**/__tests__/**'`, { encoding: "utf8", maxBuffer: 1 << 26 }); } catch { return []; }
  return out.split("\n").filter(Boolean).map((l) => { const [f, n] = l.split(":"); return { f, n: +n }; })
    .filter((c) => !PAIE.test(c.f)).map((c) => ({ ort: `${c.f}:${c.n}`, einheit: enclosing(c.f, c.n) }));
}
const gestes = [];
for (const r of X.repos) {
  for (const m of r.methods) {
    if (m.spread) { gestes.push({ quelle: "repo", repo: r.name, methode: m.name, datei: `${r.file}:${m.line}`, spread: true }); continue; }
    if (r.nurLesen.includes(m.name)) continue;
    const start = m.ref || m.name;
    const { hits } = reach(r.file, start);
    gestes.push({ quelle: "repo", modul: mod(r.file), repo: r.name, methode: m.name, datei: `${r.file}:${m.line}`, key: r.key, bereich: (r.je && r.je[m.name]) || r.bereich,
      ohneWache: r.ohneWache.includes(m.name), still: r.still.includes(m.name),
      schreibt: [...new Set(hits.filter((h) => /prim|supa|befehl|xfn|xrepo/.test(h.kind)).map((h) => `${h.what} @${h.file}:${h.line}`))],
      signale: [...new Set(hits.filter((h) => /signal/.test(h.kind)).map((h) => `${h.what} @${h.file}:${h.line}`))],
      appelants: r.name ? callers(`${r.name}.${m.name}`) : [] });
  }
}
// appels d'écriture hors des portes sérialisées : unité la plus extérieure
const inRepo = new Set();
for (const g of gestes) for (const s of [...(g.schreibt || []), ...(g.signale || [])]) inRepo.add(s.split(" @")[1]);
const lose = {};
for (const c of X.calls) {
  if (!/prim|supa|befehl|xfn|xrepo|signal|repo/.test(c.kind)) continue;
  const ort = `${c.file}:${c.line}`; if (inRepo.has(ort) && c.kind !== "repo") continue;
  const u = c.unit[c.unit.length - 1] || "<top>";
  const k = c.file + "#" + u; (lose[k] = lose[k] || { datei: c.file, einheit: u, kette: c.unit, aufrufe: [] }).aufrufe.push(`${c.kind}:${c.what} @${ort}`);
}
fs.writeFileSync(process.argv[3], JSON.stringify({ gestes, lose: Object.values(lose) }, null, 1));
console.log("gestes repo", gestes.length, "unités hors porte", Object.keys(lose).length);
