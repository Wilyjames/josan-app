// Repère (sans rien lancer) les bancs qui atteignent un fichier .mjs/.js/.cjs important playwright/puppeteer,
// par import OU par simple mention de son nom de fichier (spawn, path.join) — transitif dans src/__tests__ et scripts/.
import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process";
const tous = execFileSync("git", ["ls-files", "src", "scripts"], { encoding: "utf8", maxBuffer: 1 << 28 }).split("\n").filter(Boolean);
const parNom = new Map(); for (const f of tous) { const b = path.basename(f); if (!parNom.has(b)) parNom.set(b, []); parNom.get(b).push(f); }
const nav = new Map();
function estNav(f, vu = new Set()) {
  if (nav.has(f)) return nav.get(f); if (vu.has(f)) return false; vu.add(f);
  let t; try { t = fs.readFileSync(f, "utf8"); } catch { return false; }
  let r = /["'`](playwright(-core)?|puppeteer(-core)?|@playwright\/test)["'`]/.test(t);
  if (!r) for (const m of t.matchAll(/["'`]([^"'`\s]*?([A-Za-z0-9_.-]+\.(?:mjs|cjs|js)))["'`]/g)) {
    const cands = (parNom.get(m[2]) || []).filter((c) => /^(src\/__tests__|scripts)\//.test(c) || c.startsWith(path.dirname(f)));
    if (cands.some((c) => estNav(c, vu))) { r = true; break; }
  }
  if (!r) for (const m of t.matchAll(/["'`]([^"'`]*?)["'`]\s*\+\s*([A-Za-z_]+)/g)) {} // préfixes construits : non jugés
  nav.set(f, r); return r;
}
const liste = fs.readFileSync(process.argv[2], "utf8").split("\n").filter(Boolean);
for (const f of liste) if (estNav(f)) console.log(f);
