// M1.ba-01 · 12.11 : l'empreinte d'une fonction edge = sha256 de son index.ts SANS la ligne FUNKTION_VERSION.
// Usage : node scripts/funktion-version-empreinte.mjs [<rev git>]  → { fonction: { version, sha256 } } pour chaque fonction qui déclare FUNKTION_VERSION (ou qui est suivie).
import crypto from "node:crypto"; import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process";
export const VERSION_RE = /^.*\bFUNKTION_VERSION\s*=\s*"([^"]*)".*$/m;
export const empreinte = (src) => crypto.createHash("sha256").update(src.replace(VERSION_RE, "")).digest("hex");
export const version = (src) => { const m = VERSION_RE.exec(src); return m ? m[1] : null; };
export function lire(fn, rev) {
  const rel = `supabase/functions/${fn}/index.ts`;
  return rev ? execFileSync("git", ["show", `${rev}:${rel}`], { encoding: "utf8" }) : fs.readFileSync(path.resolve(rel), "utf8");
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const rev = process.argv[2]; const out = {};
  for (const fn of ["admin-accounts", "notify", "backfill", "konfig", "push-dispatch", "assistent-ki"]) { const s = lire(fn, rev); out[fn] = { version: version(s), sha256: empreinte(s) }; }
  console.log(JSON.stringify(out, null, 1));
}
