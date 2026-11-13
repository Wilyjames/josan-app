// usage: node transitifs.mjs <racine> < liste  → imprime "EXCLU <f> <chaîne> <via>" ou "PROPRE <f>"
import fs from "node:fs"; import path from "node:path";
const R = path.resolve(process.argv[2] || ".");
const MOTS = ["child_process","spawnSync","spawn","execFile","exec(","fork(","CHROME_PATH","pw-browsers","chromium","playwright","puppeteer"];
const cache = new Map();
const IMP = /(?:import\s[^'"]*?from\s*|import\s*\(\s*|import\s+|require\s*\(\s*|export\s[^'"]*?from\s*)["'`]([^"'`]+)["'`]/g;
function resol(de, s) {
  if (!s.startsWith(".") && !s.startsWith("/")) return null;
  const b = path.resolve(path.dirname(de), s);
  for (const c of [b, b+".js", b+".mjs", b+".cjs", b+".jsx", b+".ts", b+".tsx", path.join(b,"index.js"), path.join(b,"index.jsx"), path.join(b,"index.mjs")])
    if (fs.existsSync(c) && fs.statSync(c).isFile()) return c;
  return null;
}
function scan(f, vus) {
  if (cache.has(f)) return cache.get(f);
  if (vus.has(f)) return null; vus.add(f);
  const rel = path.relative(R, f);
  if (!(rel.startsWith("src/") || rel.startsWith("scripts/"))) { cache.set(f, null); return null; }
  let t; try { t = fs.readFileSync(f, "utf8"); } catch { cache.set(f, null); return null; }
  const m = MOTS.find((w) => (w === "exec(" || w === "fork(") ? new RegExp("(^|[^.\\w$])" + w.replace("(", "\\(")).test(t) : t.includes(w));
  if (m) { const r = { mot: m, via: rel }; cache.set(f, r); return r; }
  let res = null;
  for (const x of t.matchAll(IMP)) { const c = resol(f, x[1]); if (c) { res = scan(c, vus); if (res) break; } }
  cache.set(f, res); return res;
}
const liste = fs.readFileSync(0, "utf8").trim().split("\n").filter(Boolean);
for (const l of liste) { const r = scan(path.join(R, l), new Set()); console.log(r ? `EXCLU ${l} ${r.mot} ${r.via}` : `PROPRE ${l}`); }
