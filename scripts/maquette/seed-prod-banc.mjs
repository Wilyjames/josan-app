#!/usr/bin/env node
// Banc : le monde de démo « palette » (src/modules/**/seedPalette*.js) est ABSENT du bundle de production.
// Construit l'app (vite build, mode production) puis cherche ses marques dans dist/assets/*.js.
// Usage : node scripts/maquette/seed-prod-banc.mjs   → code 0 si absent, 1 sinon.
import { execSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
execSync("node node_modules/vite/bin/vite.js build --logLevel error", { stdio: "inherit" });
const MARKEN = ["BS-014 · Nordring", "seedPalette.", "paletteWelt", "Südkreuz", "paletteVersen", "palette-fg-mi",   // + 08.11 MA-DESIGN-2b (A) : paletteVersen.js
  "SEED_PALETTE_NAV", "rolle:\"Sakra\"",   // + 08.11 A (C.rel-cets bobe) : le fragment maTabbar sortait par le glob eager
  "g-unt-gleisbereich", "unt-gleisbereich-ma13", "team-unterweisungen",   // + B1-r5 : seed Team (C.rel-cets 4k9e) ; « Arbeiten im Gleisbereich » vit aussi dans src/lib/demo/maquetteB1.demodata.js (démo de prod) : marques UNIQUES au seed B1
  "pal-chat-014",   // + 08.11 C.rel-cets (fusion B1) : le seed des fils Team
  "XX-JB 107", "DEMO-0001", "foto-ablage-lkw7", "maB3Palette"];   // + B3 : le semis modules/demo/maB3Palette.js (véhicule, fiche de démo, photo) — UNION des marques, aucune retirée
const dir = "dist/assets";
MARKEN.push("Musterweg 1, 00000 Musterstadt", "Depot Nord, Halle 2", "Lohn_2026-10.pdf", "Sicherungsposten-Schein (SiPo)", "dokument-angefordert:ma-13");   // + 08.11 C.rel-cets (MA-C1) : les marques du seed du Profil (seedPalette.profil.js) — ajoutées à part, pour la fusion avec B1/B3
const treffer = [];
for (const f of readdirSync(dir).filter((x) => x.endsWith(".js"))) {
  // Le minifieur écrit les chaînes en `…` ou '…' : on ramène toute citation à "…" avant de chercher (A, 08.11).
  const t = readFileSync(join(dir, f), "utf8").replace(/[`']/g, '"').replace(/\\(?:xB7|u00B7)/gi, "·");
  for (const m of MARKEN) if (t.includes(m)) treffer.push(`${f} : « ${m} »`);
}
if (treffer.length) { console.log("SEED EN PROD :\n" + treffer.join("\n")); process.exit(1); }
console.log("SEED ABSENT DU BUNDLE DE PROD (" + MARKEN.length + " marques cherchées)");
