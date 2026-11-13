// Filtre navigateur LARGE (M1.ba-22, 13.11) : nav-tous.mjs + puppeteer/chromium/CHROME_PATH/pw-browsers/google-chrome,
// en suivant les imports relatifs ET les fichiers .mjs/.js/.cjs nommés en chaîne (spawn d'une sonde). cwd = arbre.
import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process";
const files = execFileSync("git", ["ls-files"], { encoding: "utf8", maxBuffer: 1 << 28 }).split("\n").filter((f) => /\.(test|spec)\.(c|m)?[jt]sx?$/.test(f));
const PAT = /["']playwright(-core)?["']|@playwright\/test|puppeteer|chromium|CHROME_PATH|pw-browsers|google-chrome|headless_shell/i;
const REL = /(?:from\s*|import\s*\(\s*|require\s*\(\s*|^\s*import\s*)["'](\.{1,2}\/[^"']+)["']/gm;
const STR = /["'`]([^"'`\s]+\.(?:mjs|cjs|js))["'`]/g;
const memo = new Map();
function cand(base, p) { const out = []; for (const b of [path.dirname(base), "."]) { const q = path.normalize(path.join(b, p)); for (const x of [q, q + ".js", q + ".mjs", path.join(q, "index.js")]) out.push(x); } return out; }
function nav(f, seen) {
  if (memo.has(f)) return memo.get(f); if (seen.has(f)) return false; seen.add(f);
  let t; try { t = fs.readFileSync(f, "utf8"); } catch { return false; }
  let r = PAT.test(t);
  if (!r) for (const re of [REL, STR]) { for (const m of t.matchAll(re)) {
    if (/node_modules/.test(m[1])) continue;
    const c = cand(f, m[1]).find((x) => fs.existsSync(x) && fs.statSync(x).isFile());
    if (c && !/^src\/(?!__tests__)/.test(c) && nav(c, seen)) { r = true; break; } } if (r) break; }
  memo.set(f, r); return r;
}
const out = files.filter((f) => nav(f, new Set()));
fs.writeFileSync(process.argv[2], out.join("\n") + "\n"); console.log(out.length + " bancs navigateur (large) / " + files.length);
