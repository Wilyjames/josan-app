// LISTE BLANCHE (règle M3 13.11) : un banc n'est gardé que si ni lui ni AUCUN de ses imports locaux (transitif,
// relatifs + import()/require/vi.mock/new URL) ne contient spawn, spawnSync, exec, child_process, chromium,
// playwright, puppeteer ou CHROME_PATH. Lit seulement des fichiers ; ne lance rien.
// Usage : node liste-blanche.mjs <liste> <sortie-blanche> <sortie-exclus>
import fs from "node:fs"; import path from "node:path";
const MOT = /\b(spawn|spawnSync|child_process|chromium|playwright|puppeteer|CHROME_PATH)\b|(?<![.\w])exec(?:Sync|File|FileSync|a)?\s*\(/;
const IMP = /(?:from\s*|import\s*\(\s*|require\s*\(\s*|vi\.mock\s*\(\s*|new URL\s*\(\s*|^\s*import\s*)["'`](\.{1,2}\/[^"'`]+)["'`]/gm;
const memo = new Map();
function sale(f, vu) {
  if (memo.has(f)) return memo.get(f); if (vu.has(f)) return null; vu.add(f);
  let t; try { t = fs.readFileSync(f, "utf8"); } catch { return null; }
  let r = MOT.test(t) ? f : null;
  if (!r) for (const m of t.matchAll(IMP)) {
    const p = path.normalize(path.join(path.dirname(f), m[1]));
    const c = [p, p + ".js", p + ".mjs", p + ".jsx", p + ".cjs", path.join(p, "index.js")].find((x) => fs.existsSync(x) && fs.statSync(x).isFile());
    if (c) { const s = sale(c, vu); if (s) { r = s; break; } }
  }
  memo.set(f, r); return r;
}
const liste = fs.readFileSync(process.argv[2], "utf8").split("\n").filter(Boolean);
const blanc = [], exclus = [];
for (const f of liste) { const s = sale(f, new Set()); if (s) exclus.push(f + "\t" + s); else blanc.push(f); }
fs.writeFileSync(process.argv[3], blanc.join("\n") + "\n"); fs.writeFileSync(process.argv[4], exclus.join("\n") + "\n");
console.log(`blanc ${blanc.length} / exclus ${exclus.length} / total ${liste.length}`);
