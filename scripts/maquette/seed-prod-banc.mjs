#!/usr/bin/env node
// Banc : le monde de démo « palette » (src/modules/**/seedPalette*.js) est ABSENT du bundle de production.
// Construit l'app (vite build, mode production) puis cherche ses marques dans dist/assets/*.js.
// Usage : node scripts/maquette/seed-prod-banc.mjs   → code 0 si absent, 1 sinon.
import { execSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
execSync("npx vite build --logLevel error", { stdio: "inherit" });
const MARKEN = ["BS-014 · Nordring", "seedPalette.", "paletteWelt", "Südkreuz", "paletteVersen", "palette-fg-mi", "XX-JB 107", "DEMO-0001", "foto-ablage-lkw7", "maB3Palette"];   // + 08.11 MA-DESIGN-2b (A) : paletteVersen.js ; + B3 : le semis modules/demo/maB3Palette.js (véhicule, fiche de démo, photo)
const dir = "dist/assets";
const treffer = [];
for (const f of readdirSync(dir).filter((x) => x.endsWith(".js"))) {
  const t = readFileSync(join(dir, f), "utf8");
  for (const m of MARKEN) if (t.includes(m)) treffer.push(`${f} : « ${m} »`);
}
if (treffer.length) { console.log("SEED EN PROD :\n" + treffer.join("\n")); process.exit(1); }
console.log("SEED ABSENT DU BUNDLE DE PROD (" + MARKEN.length + " marques cherchées)");
