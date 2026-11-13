// Liste BLANCHE : un banc est sûr si ni lui ni sa fermeture d'imports relatifs ne nomme un navigateur ou ne lance un processus.
import { readFileSync, existsSync, statSync } from "node:fs";
import path from "node:path";
const [liste, sortieSure, sortieAutre] = process.argv.slice(2);
const MOTIF = /playwright|puppeteer|chromium|google-chrome|chrome-headless|CHROME_PATH|CHROME_BIN|pw-browsers|\bpage\.(goto|waitFor|click|evaluate)|child_process|spawn\(|spawnSync|execSync|execFile|\bexeca\b|launch\(/;
const IMP = /(?:import\s[^'"]*?from\s*|import\s*\(\s*|require\s*\(\s*|new URL\(\s*)['"](\.{1,2}\/[^'"]+)['"]/g;
const cache = new Map();
const resol = (base, s) => { const p = path.resolve(path.dirname(base), s); for (const c of [p, p + ".js", p + ".mjs", p + ".jsx", p + ".cjs", p + "/index.js"]) if (existsSync(c) && statSync(c).isFile()) return c; return null; };
function sale(f, vus = new Set()) {
  if (vus.has(f)) return null; vus.add(f);
  if (!/\.(m|c)?jsx?$/.test(f)) return null;
  const t = readFileSync(f, "utf8");
  const m = t.match(MOTIF); if (m) return `${f}: ${m[0]}`;
  for (const x of t.matchAll(IMP)) { const r = resol(f, x[1]); if (r && !r.includes("/node_modules/") && !(r.includes("/src/") && !r.includes("__tests__") && !/\.(mjs|cjs)$/.test(r))) { const s = sale(r, vus); if (s) return s; } }
  return null;
}
const sur = [], autre = [];
for (const f of readFileSync(liste, "utf8").split("\n").filter(Boolean)) { const s = sale(path.resolve(f)); (s ? autre : sur).push(s ? `${f}\t${path.relative(process.cwd(), s.split(": ")[0])}: ${s.split(": ").pop()}` : f); }
import("node:fs").then(({ writeFileSync }) => { writeFileSync(sortieSure, sur.join("\n") + "\n"); writeFileSync(sortieAutre, autre.join("\n") + "\n"); console.log(`sûrs ${sur.length}, hors liste blanche ${autre.length}`); });
