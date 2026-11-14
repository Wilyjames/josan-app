// lecteurs transitifs : tous les bancs qui importent (directement ou non) l'un des fichiers cibles, ou lisent leur texte
import fs from "node:fs"; import path from "node:path";
const cibles = process.argv.slice(2).map((f) => path.resolve(f));
const IMP = /(?:import\s[^'"]*?from\s*|import\s*\(\s*|require\s*\(\s*|^\s*import\s*|export\s[^'"]*?from\s*)["'`](\.{1,2}\/[^"'`]+)["'`]/gm;
const res = (von, s) => { const b = path.resolve(path.dirname(von), s); for (const c of [b, b + ".js", b + ".mjs", b + ".jsx", b + "/index.js"]) if (fs.existsSync(c) && fs.statSync(c).isFile()) return c; return null; };
const alle = []; (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.name === "node_modules" || e.name.startsWith(".")) continue; const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(m?js|jsx)$/.test(e.name)) alle.push(p); } })(path.resolve("src"));
const deps = new Map(); for (const f of alle) { const s = fs.readFileSync(f, "utf8"); const o = new Set(); for (const m of s.matchAll(IMP)) { const z = res(f, m[1]); if (z) o.add(z); } deps.set(f, o); }
const memo = new Map(); const noms = cibles.map((c) => path.basename(c));
function lit(f, weg = new Set()) { if (memo.has(f)) return memo.get(f); if (cibles.includes(f)) return true; if (weg.has(f)) return false; weg.add(f); let r = false; for (const z of deps.get(f) || []) if (lit(z, weg)) { r = true; break; } memo.set(f, r); return r; }
for (const f of alle) if (/\.test\.(m?js|jsx)$/.test(f)) { const t = fs.readFileSync(f, "utf8"); if (lit(f) || noms.some((n) => t.includes(n))) console.log(path.relative(process.cwd(), f)); }
