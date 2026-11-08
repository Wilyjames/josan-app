#!/usr/bin/env node
// ============================================================
//  LENTEUR 06.11 · point 1 — BANC DE GRAPHE : un vrai `vite build` dans un
//  dossier jetable, puis :
//   ① aucune des cibles (src/__tests__/lenteur-0611/l1-…) n'est dans la
//     fermeture STATIQUE d'App.jsx (sinon : code 1) ;
//   ② le chemin critique Dispo/MA (fermeture statique du chunk App dans dist),
//     en octets bruts et Brotli q9 — imprimé, comparé au plafond donné.
//  Usage : node scripts/lenteur/bundle-faul.mjs --out <dossier> [--plafond-br <octets>] [--json]
// ============================================================
import { build } from "vite";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const arg = (n, d = null) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg("--out") || path.join(ROOT, "node_modules/.lenteur-dist"));
const PLAFOND = arg("--plafond-br") ? Number(arg("--plafond-br")) : null;
const CIBLES = ["AssistentPanel", "DurchfuehrungBoard", "Zeiterfassung", "LageMitarbeiter", "KatalogSchirm", "DossierSchirm", "BueroPersonal", "ImportVorschau", "FahrzeugProtokollSheet", "SaatPanel", "GeoLauf", "AdressenErfassen", "VertragsWochenstunden", "LagerAbgleich"].map((n) => "/components/" + n + ".jsx");

let statisch = null;
const graphe = { name: "lenteur-graphe", buildEnd() {
  const ids = [...this.getModuleIds()]; const info = (i) => this.getModuleInfo(i);
  const app = ids.find((i) => i.endsWith("/src/legacy/App.jsx"));
  const s = new Set(); const st = [app];
  while (st.length) { const x = st.pop(); if (s.has(x)) continue; s.add(x); for (const y of info(x)?.importedIds || []) st.push(y); }
  statisch = [...s];
} };

const base = (await import(path.join(ROOT, "vite.config.js"))).default;
const cfg = typeof base === "function" ? base({ command: "build", mode: "production" }) : base;
await build({ ...cfg, configFile: false, root: ROOT, logLevel: "error", plugins: [...(cfg.plugins || []), graphe], build: { ...cfg.build, outDir: OUT, emptyOutDir: true } });

const encore = CIBLES.filter((c) => statisch.some((id) => id.endsWith(c)));
const A = path.join(OUT, "assets"); const files = fs.readdirSync(A).filter((f) => f.endsWith(".js"));
const imp = {}; const taille = {};
for (const f of files) { const b = fs.readFileSync(path.join(A, f)); const t = b.toString();
  taille[f] = [b.length, zlib.brotliCompressSync(b, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 } }).length];
  imp[f] = [...new Set([...t.matchAll(/(?:^|[;}\n])\s*import\s*(?:[^"'();]*?from\s*)?["']\.\/([^"']+\.js)["']/g)].map((m) => m[1]))]; }
const ferme = (r) => { const s = new Set(); const st = [r]; while (st.length) { const x = st.pop(); if (s.has(x) || !imp[x]) continue; s.add(x); st.push(...imp[x]); } return s; };
const appChunk = files.find((f) => f.startsWith("App-"));
const chemin = ferme(appChunk); let brut = 0, br = 0; for (const f of chemin) { brut += taille[f][0]; br += taille[f][1]; }
const r = { cibles_encore_statiques: encore.map((c) => c.slice(12)), chemin_critique_chunks: chemin.size, brut, br, plafond_br: PLAFOND };
if (process.argv.includes("--json")) console.log(JSON.stringify(r)); else console.log(r);
fs.rmSync(OUT, { recursive: true, force: true });
process.exit(encore.length || (PLAFOND != null && br > PLAFOND) ? 1 : 0);
