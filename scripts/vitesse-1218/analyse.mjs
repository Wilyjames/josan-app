#!/usr/bin/env node
// VITESSE 1218 — analyse du build : quels modules sont dans le JS chargé AVANT le premier écran.
// Build réel (adresses Supabase factices), puis lecture de index.html (script d'entrée + modulepreload)
// et de chaque morceau (modules + taille rendue). Rien n'est servi, rien ne part sur le réseau.
//   node scripts/vitesse-1218/analyse.mjs --out <dir> [--json <fichier>]
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const OUT = path.resolve(arg("out", "/tmp/vitesse-dist"));
const F = "https://faux.supabase.co";
Object.assign(process.env, { NODE_ENV: "production", VITE_SUPABASE_URL: F, VITE_SUPABASE_ANON_KEY: "faux", VITE_SUPABASE_URL_PRODUKTION: F,
  VITE_SUPABASE_ANON_KEY_PRODUKTION: "faux", VITE_SUPABASE_URL_STAGING: F, VITE_SUPABASE_ANON_KEY_STAGING: "faux" });
  // comme `npm run build` : les interrupteurs de build de build-schalter.json (une variable déjà posée garde la main)
  try { for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync("build-schalter.json", "utf8")))) if (k.startsWith("VITE_") && process.env[k] === undefined) process.env[k] = String(v); } catch { /* absent */ }
const { build } = await import("vite");
const chunks = {};
await build({ logLevel: "error", build: { outDir: OUT, emptyOutDir: true },
  plugins: [{ name: "vitesse-analyse", generateBundle(_o, bundle) {
    for (const [f, c] of Object.entries(bundle)) if (c.type === "chunk") chunks[f] = { imports: c.imports, dyn: c.dynamicImports,
      mods: Object.entries(c.modules).map(([id, m]) => [path.relative(process.cwd(), id.replace(/\?.*$/, "")), m.renderedLength]).filter((x) => x[1] > 0) };
  } }] });
const html = fs.readFileSync(path.join(OUT, "index.html"), "utf8");
const start = [...html.matchAll(/(?:src|href)="\/?(assets\/[^"]+\.js)"/g)].map((m) => m[1]);
const gz = (f) => zlib.gzipSync(fs.readFileSync(path.join(OUT, f)), { level: 9 }).length;
const roh = (f) => fs.statSync(path.join(OUT, f)).size;
// fermeture statique des morceaux de départ
const zu = new Set(); const st = [...start];
while (st.length) { const f = st.pop(); if (zu.has(f) || !chunks[f]) continue; zu.add(f); for (const i of chunks[f].imports) st.push(i); }
const mods = []; for (const f of zu) for (const [id, n] of chunks[f].mods) mods.push({ id, n, f });
mods.sort((a, b) => b.n - a.n);
const res = { start_html: start.length, start_chunks: zu.size, start_kb_roh: Math.round([...zu].reduce((a, f) => a + roh(f), 0) / 1024),
  start_kb_gz: Math.round([...zu].reduce((a, f) => a + gz(f), 0) / 1024), assets: fs.readdirSync(path.join(OUT, "assets")).length,
  chunks_start: [...zu].map((f) => ({ f, kb: Math.round(roh(f) / 1024), gz: Math.round(gz(f) / 1024) })).sort((a, b) => b.kb - a.kb),
  modules_top: mods.slice(0, Number(arg("top", 80))).map((m) => `${Math.round(m.n / 1024)}k ${m.id}`) };
// par dossier
const dos = {}; for (const m of mods) { const d = m.id.split("/").slice(0, m.id.startsWith("src/modules/") ? 3 : 2).join("/"); dos[d] = (dos[d] || 0) + m.n; }
res.dossiers = Object.entries(dos).sort((a, b) => b[1] - a[1]).slice(0, 40).map(([d, n]) => `${Math.round(n / 1024)}k ${d}`);
// fermeture APRÈS connexion : le morceau App (src/legacy/App.jsx) et ses imports statiques
const appF = Object.keys(chunks).filter((f) => /^assets\/App-/.test(f));
const zuA = new Set(); const stA = [...appF]; while (stA.length) { const f = stA.pop(); if (zuA.has(f) || !chunks[f]) continue; zuA.add(f); for (const i of chunks[f].imports) stA.push(i); }
const nachMods = []; for (const f of zuA) if (!zu.has(f)) for (const [id, n] of chunks[f].mods) nachMods.push({ id, n, f });
const FAM = { jumeau: /zwilling|Zwilling/, v2: /src\/modules\/v2\//, vernetzung: /vernetzung|Vernetzung/i, autopilot: /autopilot|Autopilot/i, planspiel: /planspiel|Planspiel/i, netz: /src\/(modules|lib)\/netz|Netz[A-Z]/ };
const fam = {}; for (const m of nachMods) for (const [k, re] of Object.entries(FAM)) if (re.test(m.id)) fam[k] = (fam[k] || 0) + m.n;
const dosN = {}; for (const m of nachMods) { const d = m.id.split("/").slice(0, m.id.startsWith("src/modules/") ? 3 : 2).join("/"); dosN[d] = (dosN[d] || 0) + m.n; }
res.nach_login = { chunks: [...zuA].filter((f) => !zu.has(f)).map((f) => ({ f, kb: Math.round(roh(f) / 1024), gz: Math.round(gz(f) / 1024) })).sort((a, b) => b.kb - a.kb),
  kb_roh: Math.round([...zuA].filter((f) => !zu.has(f)).reduce((a, f) => a + roh(f), 0) / 1024), kb_gz: Math.round([...zuA].filter((f) => !zu.has(f)).reduce((a, f) => a + gz(f), 0) / 1024),
  familles_kb: Object.fromEntries(Object.entries(fam).map(([k, n]) => [k, Math.round(n / 1024)])),
  dossiers: Object.entries(dosN).sort((a, b) => b[1] - a[1]).slice(0, 45).map(([d, n]) => `${Math.round(n / 1024)}k ${d}`),
  modules_top: nachMods.sort((a, b) => b.n - a.n).slice(0, 60).map((m) => `${Math.round(m.n / 1024)}k ${m.id}`) };
if (arg("json")) fs.writeFileSync(arg("json") + ".nach.json", JSON.stringify(nachMods.map((m) => [m.id, m.n, m.f])));
if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify({ ...res, alle: mods.map((m) => [m.id, m.n, m.f]) }, null, 1));
console.log(JSON.stringify(res, null, 1));
