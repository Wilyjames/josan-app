import fs from "node:fs"; import path from "node:path";
const [liste, sortieNav, sortieRest] = process.argv.slice(2);
const items = fs.readFileSync(liste, "utf8").trim().split("\n");
const files = [];
const expand = (p) => { if (!fs.existsSync(p)) return; const st = fs.statSync(p); if (st.isDirectory()) { for (const e of fs.readdirSync(p)) expand(path.join(p, e)); } else if (/\.test\.(js|jsx|mjs|ts|tsx)$/.test(p)) files.push(p); };
const memo = new Map(); const RE = /\b(chromium|playwright|puppeteer)\b/;
function browser(f, seen = new Set()) {
  if (memo.has(f)) return memo.get(f); if (seen.has(f)) return false; seen.add(f);
  let s; try { s = fs.readFileSync(f, "utf8"); } catch { return false; }
  if (RE.test(s.replace(/\/\/[^\n]*/g, "").replace(/\/\*[\s\S]*?\*\//g, ""))) { memo.set(f, true); return true; }
  for (const m of s.matchAll(/(?:from\s*|import\s*\(\s*|require\s*\(\s*)["'](\.[^"']+)["']/g)) {
    let t = path.join(path.dirname(f), m[1]); for (const e of ["", ".js", ".mjs", ".jsx", "/index.js"]) if (fs.existsSync(t + e) && fs.statSync(t + e).isFile()) { t = t + e; break; }
    if (fs.existsSync(t) && fs.statSync(t).isFile() && browser(t, seen)) { memo.set(f, true); return true; }
  }
  memo.set(f, false); return false;
}
for (const it of items) expand(it);
const nav = [], rest = [];
for (const f of [...new Set(files)].sort()) (browser(f) ? nav : rest).push(f);
fs.writeFileSync(sortieNav, nav.join("\n") + "\n"); fs.writeFileSync(sortieRest, rest.join("\n") + "\n");
console.log("fichiers", nav.length + rest.length, "navigateur", nav.length, "reste", rest.length);
