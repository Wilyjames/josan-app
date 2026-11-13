import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process";
const files = execFileSync("git", ["ls-files", "src", "scripts"], { encoding: "utf8", maxBuffer: 1 << 28 }).split("\n").filter((f) => /\.test\.(m?js|jsx|tsx?)$/.test(f));
const memo = new Map();
const re = /(?:import\s[^'"]*?from\s*|import\s*\(\s*|require\s*\(\s*|^\s*import\s*)["'](\.{1,2}\/[^"']+)["']/gm;
function nav(f, seen = new Set()) {
  if (memo.has(f)) return memo.get(f); if (seen.has(f)) return false; seen.add(f);
  let t; try { t = fs.readFileSync(f, "utf8"); } catch { return false; }
  let r = /["']playwright(-core)?["']|@playwright\/test/.test(t);
  if (!r) for (const m of t.matchAll(re)) {
    let p = path.normalize(path.join(path.dirname(f), m[1]));
    const c = [p, p + ".js", p + ".mjs", p + ".jsx", path.join(p, "index.js")].find((x) => fs.existsSync(x) && fs.statSync(x).isFile());
    if (c && !c.includes("node_modules") && !/^src\/(?!__tests__)/.test(c) && nav(c, seen)) { r = true; break; }
  }
  memo.set(f, r); return r;
}
const out = files.filter((f) => nav(f));
fs.writeFileSync(process.argv[2], out.join("\n") + "\n");
console.log(out.length + " bancs navigateur / " + files.length);
