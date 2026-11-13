#!/usr/bin/env node
// Banc (A, inventaire MA M21, 08.11.2026) : AUCUN sélecteur .md- (CSS de la maquette convertie, ma-maquette.css) dans le
// CSS de production. Construit l'app (vite build) puis compte les sélecteurs `.md-…` de dist/assets/*.css.
// Usage : node scripts/maquette/md-css-banc.mjs [--ohne-build]   → code 0 si aucun, 1 sinon.
import { execSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
if (!process.argv.includes("--ohne-build")) execSync("node node_modules/vite/bin/vite.js build --logLevel error", { stdio: "inherit" });
const dir = "dist/assets";
let n = 0; const wo = [];
for (const f of readdirSync(dir).filter((x) => x.endsWith(".css"))) {
  const t = readFileSync(join(dir, f), "utf8");
  // un sélecteur : ce qui précède une accolade ouvrante ; on y cherche la classe .md-xxx
  for (const m of t.matchAll(/([^{}]+)\{/g)) if (/\.md-[a-z0-9]/i.test(m[1])) { n++; if (wo.length < 5) wo.push(`${f} : ${m[1].trim().slice(0, 80)}`); }
}
if (n) { console.log(`SÉLECTEURS .md- EN PROD : ${n}\n` + wo.join("\n")); process.exit(1); }
console.log("AUCUN SÉLECTEUR .md- DANS LE CSS DE PROD");
