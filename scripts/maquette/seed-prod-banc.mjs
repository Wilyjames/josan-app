#!/usr/bin/env node
// Banc : le monde de démo « palette » (src/modules/**/seedPalette*.js) est ABSENT du bundle de production.
// Construit l'app (vite build, mode production) puis cherche ses marques dans dist/assets/*.js.
// Usage : node scripts/maquette/seed-prod-banc.mjs   → code 0 si absent, 1 sinon.
import { execSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
execSync("npx vite build --logLevel error", { stdio: "inherit" });
const MARKEN = ["BS-014 · Nordring", "seedPalette.", "paletteWelt", "Südkreuz", "paletteVersen", "palette-fg-mi", "g-unt-gleisbereich", "unt-gleisbereich-ma13", "team-unterweisungen"];   // + B1-r5 : seed Team (C.rel-cets 4k9e) ; les textes « Arbeiten im Gleisbereich » vivent aussi dans src/lib/demo/maquetteB1.demodata.js (démo de prod, pas mon seed) : marques UNIQUES au seed B1   // + 08.11 MA-DESIGN-2b (A) : paletteVersen.js
const dir = "dist/assets";
const treffer = [];
for (const f of readdirSync(dir).filter((x) => x.endsWith(".js"))) {
  const t = readFileSync(join(dir, f), "utf8");
  for (const m of MARKEN) if (t.includes(m)) treffer.push(`${f} : « ${m} »`);
}
if (treffer.length) { console.log("SEED EN PROD :\n" + treffer.join("\n")); process.exit(1); }
console.log("SEED ABSENT DU BUNDLE DE PROD (" + MARKEN.length + " marques cherchées)");
