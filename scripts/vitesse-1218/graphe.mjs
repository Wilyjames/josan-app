#!/usr/bin/env node
// VITESSE 1218 — le graphe des modules du build (importedIds / dynamicallyImportedIds), et les plus courts
// chemins STATIQUES depuis le démarrage (« Hülle » de scripts/lib/chunk-plan.mjs) jusqu'aux modules visés.
//   node scripts/vitesse-1218/graphe.mjs --out <dir> --graph <fichier.json>     (build + écriture du graphe)
//   node scripts/vitesse-1218/graphe.mjs --graph <fichier.json> --ziel <regex>   (lecture seule : chemins)
import fs from "node:fs";
import path from "node:path";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const G = arg("graph");
if (arg("out")) {
  const F = "https://faux.supabase.co";
  Object.assign(process.env, { NODE_ENV: "production", VITE_SUPABASE_URL: F, VITE_SUPABASE_ANON_KEY: "faux", VITE_SUPABASE_URL_PRODUKTION: F,
    VITE_SUPABASE_ANON_KEY_PRODUKTION: "faux", VITE_SUPABASE_URL_STAGING: F, VITE_SUPABASE_ANON_KEY_STAGING: "faux" });
  // comme `npm run build` : les interrupteurs de build de build-schalter.json (une variable déjà posée garde la main)
  try { for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync("build-schalter.json", "utf8")))) if (k.startsWith("VITE_") && process.env[k] === undefined) process.env[k] = String(v); } catch { /* absent */ }
  const { build } = await import("vite");
  const rel = (id) => path.relative(process.cwd(), String(id).replace(/\?.*$/, ""));
  await build({ logLevel: "error", build: { outDir: path.resolve(arg("out")), emptyOutDir: true }, plugins: [{ name: "vitesse-graphe", buildEnd() {
    const g = {}; for (const id of this.getModuleIds()) { const i = this.getModuleInfo(id); if (!i) continue;
      g[rel(id)] = { e: !!i.isEntry, s: i.importedIds.map(rel), d: i.dynamicallyImportedIds.map(rel) }; }
    fs.writeFileSync(G, JSON.stringify(g)); } }] });
}
const g = JSON.parse(fs.readFileSync(G, "utf8"));
if (arg("ziel")) {
  const re = new RegExp(arg("ziel"));
  // BFS : depuis les entrées, arêtes statiques ; une arête dynamique ouvre un nouveau « saut » (marqué ~>)
  const prev = new Map(); const q = [];
  for (const [id, x] of Object.entries(g)) if (x.e || id === "src/main.jsx") { prev.set(id, null); q.push(id); }
  const dynSeuls = arg("nur-statisch") === "ja";
  for (let i = 0; i < q.length; i++) { const id = q[i]; const x = g[id]; if (!x) continue;
    for (const s of x.s) if (!prev.has(s)) { prev.set(s, [id, "->"]); q.push(s); }
    if (!dynSeuls && !re.test(id)) for (const s of x.d) if (!prev.has(s)) { prev.set(s, [id, "~>"]); q.push(s); } }
  const ziele = Object.keys(g).filter((id) => re.test(id) && prev.has(id)).slice(0, Number(arg("max", 6)));
  for (const z of ziele) { const kette = [z]; let c = z; while (prev.get(c)) { const [p, a] = prev.get(c); kette.unshift(p + " " + a); c = p; } console.log(kette.join("\n  ") + "\n"); }
}
// --huelle <regex> : le chemin EXACT par lequel un module entre dans la Hülle du démarrage (scripts/lib/chunk-plan.mjs
// bootPlan : START = fermeture statique de l'entrée + rechte.js ; puis fermeture STATIQUE de chaque import() de START
// et de HUELLE_DAZU). Le chemin : racine de la Hülle (~> depuis START) puis arêtes statiques seules.
if (arg("huelle")) {
  const { HUELLE_DAZU, START_DAZU } = await import("../lib/chunk-plan.mjs");
  const re = new RegExp(arg("huelle"));
  const prev = new Map(); const q = [];
  const statisch = (wurzeln, markiere) => { for (const w of wurzeln) if (!prev.has(w)) { prev.set(w, markiere(w)); q.push(w); }
    for (let i = 0; i < q.length; i++) { const x = g[q[i]]; if (x) for (const s of x.s) if (!prev.has(s)) { prev.set(s, [q[i], "->"]); q.push(s); } } };
  const start = ["src/main.jsx", ...START_DAZU.map((s) => s.slice(1))];
  statisch(start, () => null);
  const startMenge = [...q];
  const dyn = []; for (const id of startMenge) for (const d of (g[id] && g[id].d) || []) dyn.push([d, id]);
  for (const [d, von] of dyn) statisch([d], () => [von, "~>"]);
  statisch(HUELLE_DAZU.map((s) => s.slice(1)), () => ["HUELLE_DAZU", "=>"]);
  const ziele = Object.keys(g).filter((id) => re.test(id) && prev.has(id)).slice(0, Number(arg("max", 6)));
  if (!ziele.length) console.log("hors de la Hülle : " + arg("huelle"));
  for (const z of ziele) { const kette = [z]; let c = z; while (prev.get(c)) { const [p, a] = prev.get(c); kette.unshift(p + " " + a); c = p; } console.log(kette.join("\n  ") + "\n"); }
  if (arg("summe")) { const n = Object.keys(g).filter((id) => prev.has(id)).length; console.log("modules dans la Hülle :", n); }
}
