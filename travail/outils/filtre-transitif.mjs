// ============================================================
//  M1.ba-02 · 12.11.2026 — FILTRE TRANSITIF DES BANCS NAVIGATEUR.
//  Règle (M1, 09:32Z) : l'exclusion « playwright, chromium, puppeteer,
//  executablePath, CHROME_PATH » suit aussi les imports relatifs TRANSITIFS
//  (un banc peut passer par un aide, par exemple _welt.mjs).
//  Usage : depuis la racine de l'arbre, une liste de fichiers sur stdin :
//    git ls-files 'src/**/*.test.*' | node travail/outils/filtre-transitif.mjs
//  Sortie : une ligne « NAV: <banc> → <chaîne d'imports> » par banc touché,
//  puis le total. Options :
//    --propres  n'écrit QUE les fichiers non touchés (à passer à vitest run).
//  Suit : import … from "./x", import("./x"), require("./x"), import "./x" ;
//  résout .js, .mjs, .jsx, /index.js ; ignore node_modules (le motif est
//  cherché dans NOS fichiers). Faux positifs possibles (le mot seul, par
//  exemple un nom de champ) : on les lit, on ne les court pas sans le piège.
//  Toujours lancer la suite elle-même sous le lanceur-piège de M2 (N=0).
// ============================================================
import fs from "node:fs"; import path from "node:path";
// 13.11 08:28Z M1 : + sous-processus (spawn/exec/fork/child_process, pw-browsers) — bancs qui lancent une sonde navigateur sans import (p033).
const RE = /playwright|chromium|puppeteer|executablePath|CHROME_PATH|pw-browsers|child_process|\bexeca\b/;
const IMP = /(?:import\s[^'"]*?from\s*|import\s*\(\s*|require\s*\(\s*|^\s*import\s*)["'`](\.{1,2}\/[^"'`]+)["'`]/gm;
const memo = new Map();
function res(von, spec) { const b = path.resolve(path.dirname(von), spec); for (const c of [b, b + ".js", b + ".mjs", b + ".jsx", b + "/index.js"]) if (fs.existsSync(c) && fs.statSync(c).isFile()) return c; return null; }
function touche(f, weg = new Set()) {
  if (memo.has(f)) return memo.get(f); if (weg.has(f)) return null; weg.add(f);
  let src = ""; try { src = fs.readFileSync(f, "utf8"); } catch { return null; }
  if (RE.test(src)) { memo.set(f, [f]); return [f]; }
  for (const m of src.matchAll(IMP)) { const z = res(f, m[1]); if (!z || /node_modules/.test(z)) continue; const t = touche(z, weg); if (t) { memo.set(f, [f, ...t]); return memo.get(f); } }
  memo.set(f, null); return null;
}
const propres = process.argv.includes("--propres");
const files = fs.readFileSync(0, "utf8").split(/\s+/).filter(Boolean);
let n = 0; for (const f of files) { const t = touche(path.resolve(f)); if (propres) { if (!t) console.log(f); continue; } if (t) { n++; console.log("NAV:", f, "→", t.map((x) => path.relative(process.cwd(), x)).join(" → ")); } }
if (!propres) console.log(`${files.length} fichiers, ${n} touchent un navigateur`);
