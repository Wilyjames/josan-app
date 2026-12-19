#!/usr/bin/env node
// C2-EINMAL-PUR (I56) · inventaire : quels bancs chargent la paie à l'exécution (imports STATIQUES suivis, `vi.mock` du banc
// respectés, import() dynamiques ignorés). Un fichier dont le chemin contient « lohn » est un ARRÊT : jamais ouvert.
// Usage : node scripts/c2-mutation/paie-bancs-scan.mjs <banc> [<banc> …] → une ligne « PAIE chaîne » par banc touché.
import { readFileSync, existsSync, statSync } from "node:fs";
import { dirname, resolve, relative } from "node:path";
const IMPORT = /(?:import|export)\s[^'"]*?from\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)|^\s*import\s*["']([^"']+)["']/gm;
const E = ["", ".js", ".jsx", ".mjs", "/index.js", "/index.jsx", "/index.mjs"];
const auf = (v, s) => { const b = resolve(dirname(v), s); for (const e of E) { const k = b + e; if (existsSync(k) && statSync(k).isFile()) return k; } return null; };
const R = process.cwd();
for (const ein of process.argv.slice(2)) {
  const start = resolve(ein); const src0 = readFileSync(start, "utf8");
  const mocks = new Set([...src0.matchAll(/vi\.mock\(\s*["']([^"']+)["']/g)].map((m) => auf(start, m[1])).filter(Boolean));
  const pere = new Map([[start, null]]); const q = [start]; let trouve = null;
  while (q.length && !trouve) { const f = q.shift(); if (/lohn/i.test(relative(R, f))) { trouve = f; break; } if (mocks.has(f)) continue;
    // ne pas suivre les import() dynamiques (exécution non garantie) : statiques seulement
    const src = readFileSync(f, "utf8").replace(/import\(\s*["'][^"']+["']\s*\)/g, "");
    for (const m of src.matchAll(IMPORT)) { const s = m[1] || m[2] || m[3]; if (!s || !s.startsWith(".")) continue; const z = auf(f, s); if (z && !pere.has(z)) { pere.set(z, f); q.push(z); } } }
  if (trouve) { const ch = []; let x = trouve; while (x) { ch.unshift(relative(R, x)); x = pere.get(x); } console.log("PAIE  " + ch.join(" → ")); }
}
