#!/usr/bin/env node
// C2-EINMAL-PUR (I56) · inventaire : quels bancs chargent la paie à l'exécution (imports STATIQUES suivis, `vi.mock` du banc
// respectés, import() dynamiques ignorés). Un fichier dont le chemin contient « lohn » est un ARRÊT : jamais ouvert.
// Usage : node scripts/c2-mutation/paie-bancs-scan.mjs [<banc> …] [--auteur COMPTE2] → une ligne « PAIE chaîne » par banc
//   touché, puis « TOTAL n ». Sans banc : tous les bancs de src/modules/v2/**/__tests__ et scripts/c2-*. `--auteur` : ne garde
//   que les bancs dont l'ajout (git) est de cet auteur. I63 : COMPTE2 = 39 (groupe « droits » et « styles », non coupés).
import { readFileSync, existsSync, statSync } from "node:fs";
import { dirname, resolve, relative, join } from "node:path";
import { readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { istPaie } from "../lib/paie-pfad.mjs";   // I173 : liste complète, insensible à la casse, testée AVANT lecture
const IMPORT = /(?:import|export)\s[^'"]*?from\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)|^\s*import\s*["']([^"']+)["']/gm;
const E = ["", ".js", ".jsx", ".mjs", "/index.js", "/index.jsx", "/index.mjs"];
const auf = (v, s) => { const b = resolve(dirname(v), s); for (const e of E) { const k = b + e; if (existsSync(k) && statSync(k).isFile()) return k; } return null; };
const R = process.cwd();
// I154j : la liste COMPLÈTE de la paie (woche.js, AbwesenheitenView.jsx, vertretungQuelle.js, maLohnSicht.js… ne contiennent pas « lohn » en minuscule).
const PAIE = (rel) => /lohn/i.test(rel) || /(^|\/)(AbwesenheitenView\.jsx|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$|(^|\/)src\/lib\/woche\.js$/.test(rel) || istPaie(rel);   // I173 : + liste complète /i de scripts/lib/paie-pfad.mjs
const argv = process.argv.slice(2);
const ai = argv.indexOf("--auteur"); const auteur = ai >= 0 ? argv[ai + 1] : null;
let bancs = argv.filter((a, i) => !a.startsWith("--") && i !== ai + 1 || (ai < 0 && !a.startsWith("--")));
if (!bancs.length) {
  const tous = []; const geh = (d, garder) => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) { if (e.name !== "node_modules") geh(p, garder); } else if (/\.test\.m?jsx?$/.test(e.name) && garder(p)) tous.push(p); } };
  geh("src/modules/v2", (p) => p.includes("/__tests__/"));
  for (const e of readdirSync("scripts", { withFileTypes: true })) if (e.isDirectory() && e.name.startsWith("c2-")) geh(join("scripts", e.name), () => true);
  bancs = tous.sort();
}
if (auteur) bancs = bancs.filter((b) => execFileSync("git", ["log", "--diff-filter=A", "--format=%an", "--", b], { encoding: "utf8" }).trim().split("\n").pop() === auteur);
let total = 0;
for (const ein of bancs) {
  const start = resolve(ein);
  if (PAIE(relative(R, start))) { total += 1; console.log("PAIE  " + relative(R, start)); continue; }   // I154j : un banc de paie n'est pas ouvert
  const src0 = readFileSync(start, "utf8");
  const mocks = new Set([...src0.matchAll(/vi\.mock\(\s*["']([^"']+)["']/g)].map((m) => auf(start, m[1])).filter(Boolean));
  const pere = new Map([[start, null]]); const q = [start]; let trouve = null;
  while (q.length && !trouve) { const f = q.shift(); if (PAIE(relative(R, f))) { trouve = f; break; } if (mocks.has(f)) continue;
    // ne pas suivre les import() dynamiques (exécution non garantie) : statiques seulement
    const src = readFileSync(f, "utf8").replace(/import\(\s*["'][^"']+["']\s*\)/g, "");
    for (const m of src.matchAll(IMPORT)) { const s = m[1] || m[2] || m[3]; if (!s || !s.startsWith(".")) continue; const z = auf(f, s); if (z && !pere.has(z)) { pere.set(z, f); q.push(z); } } }
  if (trouve) { const ch = []; let x = trouve; while (x) { ch.unshift(relative(R, x)); x = pere.get(x); } total += 1; console.log("PAIE  " + ch.join(" → ")); }
}
console.log(`TOTAL ${total} / ${bancs.length}`);
