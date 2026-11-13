// Liste blanche transitive (règle M1 08:27Z) : exclut tout banc qui contient, LUI ou un module importé
// (récursif, sous src/ et scripts/), une des chaînes interdites. stdin : liste de bancs ; stdout : propres ; stderr : exclus.
import { readFileSync, existsSync, statSync } from "node:fs";
import { dirname, resolve, relative } from "node:path";
const MOTS = ["child_process", "spawn", "spawnSync", "execFile", "exec(", "fork(", "CHROME_PATH", "pw-browsers", "chromium", "playwright", "puppeteer"];
const RACINE = process.cwd();
const IMP = /(?:import\s[^'"`;]*?from\s*|import\s*\(\s*|require\s*\(\s*|import\s+|vi\.mock\s*\(\s*|new\s+URL\s*\(\s*)["'`]([^"'`]+)["'`]/g;
const EXT = ["", ".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx", "/index.js", "/index.mjs", "/index.jsx"];
const memo = new Map();
function aufloesen(von, spec) {
  if (!spec.startsWith(".") && !spec.startsWith("/")) return null;
  const basis = resolve(dirname(von), spec.split("?")[0]);
  for (const e of EXT) { const p = basis + e; if (existsSync(p) && statSync(p).isFile()) return p; }
  return null;
}
function innerhalb(p) { const r = relative(RACINE, p); return r.startsWith("src/") || r.startsWith("scripts/"); }
function schmutzig(datei, weg = new Set()) {
  if (memo.has(datei)) return memo.get(datei);
  if (weg.has(datei)) return null; weg.add(datei);
  let t; try { t = readFileSync(datei, "utf8"); } catch { memo.set(datei, null); return null; }
  const m = MOTS.find((w) => (w === "exec(" || w === "fork(") ? new RegExp("(?<![.\\w$])" + w.replace("(", "\\(")).test(t) : t.includes(w));
  if (m) { const r = `${relative(RACINE, datei)}:${m}`; memo.set(datei, r); return r; }
  for (const x of t.matchAll(IMP)) {
    const z = aufloesen(datei, x[1]);
    if (z && innerhalb(z)) { const r = schmutzig(z, weg); if (r) { memo.set(datei, r); return r; } }
  }
  memo.set(datei, null); return null;
}
const liste = readFileSync(0, "utf8").split("\n").filter(Boolean);
let n = 0;
for (const b of liste) { const r = schmutzig(resolve(RACINE, b)); if (r) { n++; process.stderr.write(`EXCLU ${b} ← ${r}\n`); } else process.stdout.write(b + "\n"); }
process.stderr.write(`exclus ${n} / ${liste.length}\n`);
