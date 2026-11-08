#!/usr/bin/env node
// Banc : le monde de démo « palette » (src/modules/**/seedPalette*.js) est ABSENT du bundle de production.
// Construit l'app (vite build, mode production) puis cherche ses marques dans dist/assets/*.js.
// Usage : node scripts/maquette/seed-prod-banc.mjs   → code 0 si absent, 1 sinon.
import { execSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
execSync("npx vite build --logLevel error", { stdio: "inherit" });
const MARKEN = ["BS-014 · Nordring", "seedPalette.", "paletteWelt", "Südkreuz", "paletteVersen", "palette-fg-mi",   // + 08.11 MA-DESIGN-2b (A) : paletteVersen.js
  "SEED_PALETTE_NAV", "rolle:\"Sakra\"",
  "pal-chat-014"];   // + 08.11 C.rel-cets (fusion B1) : le seed des fils Team   // + 08.11 A (C.rel-cets bobe) : le fragment maTabbar sortait par le glob eager
const dir = "dist/assets";
MARKEN.push("Musterweg 1, 00000 Musterstadt", "Lohn_2026-10.pdf", "Sicherungsposten-Schein (SiPo)", "dokument-angefordert:ma-13");   // + 08.11 C.rel-cets (MA-C1) : les marques du seed du Profil (seedPalette.profil.js) — ajoutées à part, pour la fusion avec B1/B3
const treffer = [];
for (const f of readdirSync(dir).filter((x) => x.endsWith(".js"))) {
  // Le minifieur écrit les chaînes en `…` ou '…' : on ramène toute citation à "…" avant de chercher (A, 08.11).
  const t = readFileSync(join(dir, f), "utf8").replace(/[`']/g, '"').replace(/\\(?:xB7|u00B7)/gi, "·");
  for (const m of MARKEN) if (t.includes(m)) treffer.push(`${f} : « ${m} »`);
}
if (treffer.length) { console.log("SEED EN PROD :\n" + treffer.join("\n")); process.exit(1); }
console.log("SEED ABSENT DU BUNDLE DE PROD (" + MARKEN.length + " marques cherchées)");
