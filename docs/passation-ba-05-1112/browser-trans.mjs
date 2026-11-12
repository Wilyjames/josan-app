// Liste les fichiers de test qui atteignent playwright/chromium/puppeteer par leurs imports RELATIFS (transitifs).
import fs from "node:fs"; import path from "node:path";
const [root, liste] = process.argv.slice(2);
const RE = /playwright|chromium|puppeteer/; const IMP = /(?:import\s[^'"]*?from\s*|import\s*\(\s*|import\s+)["'](\.{1,2}\/[^"']+)["']/g;
const memo = new Map();
function touche(f, vu = new Set()) {
  if (memo.has(f)) return memo.get(f); if (vu.has(f)) return false; vu.add(f);
  let t; try { t = fs.readFileSync(f, "utf8"); } catch { memo.set(f, false); return false; }
  if (RE.test(t)) { memo.set(f, true); return true; }
  let r = false;
  for (const m of t.matchAll(IMP)) { const p = path.resolve(path.dirname(f), m[1]); const c = [p, p + ".js", p + ".mjs", p + ".jsx"].find((x) => fs.existsSync(x) && fs.statSync(x).isFile()); if (c && touche(c, vu)) { r = true; break; } }
  memo.set(f, r); return r;
}
for (const l of fs.readFileSync(liste, "utf8").split(/\s+/).filter(Boolean)) if (touche(path.join(root, l))) console.log(l);
