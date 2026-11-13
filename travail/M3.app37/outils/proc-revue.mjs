// Bancs qui lancent un processus : on lit les scripts qu'ils nomment (et leurs imports) ; aucun nom de navigateur → revu sûr.
import { readFileSync, existsSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
const [liste, sortSur, sortNav] = process.argv.slice(2);
const NAV = /playwright|puppeteer|chromium|google-chrome|chrome-headless|CHROME_PATH|CHROME_BIN|pw-browsers|\bpage\.(goto|waitFor|click|evaluate)|\.launch\(/;
const IMP = /(?:import\s[^'"]*?from\s*|import\s*\(\s*|require\s*\(\s*|new URL\(\s*)['"](\.{1,2}\/[^'"]+)['"]/g;
const LIT = /['"`]((?:\.{0,2}\/)?[\w@./-]+\.(?:mjs|cjs|js|sh))['"`]/g;
const ROOT = process.cwd();
const resol = (base, s) => { for (const p of [path.resolve(path.dirname(base), s), path.resolve(ROOT, s)]) for (const c of [p, p + ".js", p + ".mjs"]) if (existsSync(c) && statSync(c).isFile()) return c; return null; };
function nav(f, vus) {
  if (vus.has(f)) return null; vus.add(f);
  const t = readFileSync(f, "utf8"); const m = t.match(NAV); if (m) return path.relative(ROOT, f) + ": " + m[0];
  for (const re of [IMP, LIT]) for (const x of t.matchAll(re)) { const r = resol(f, x[1]); if (r && !r.includes("node_modules") && !(r.includes("/src/") && !r.includes("__tests__") && /\.jsx?$/.test(r) && re === IMP)) { const s = nav(r, vus); if (s) return s; } }
  return null;
}
const sur = [], navl = [];
for (const f of readFileSync(liste, "utf8").split("\n").filter(Boolean)) { const s = nav(path.resolve(f), new Set()); (s ? navl : sur).push(s ? f + "\t" + s : f); }
writeFileSync(sortSur, sur.join("\n") + "\n"); writeFileSync(sortNav, navl.join("\n") + "\n");
console.log(`revus sûrs ${sur.length}, navigateur possible ${navl.length}`);
