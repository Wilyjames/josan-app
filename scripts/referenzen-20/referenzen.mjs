#!/usr/bin/env node
// Génère docs/v2-1216/architektur/REFERENZEN-20.md (concept 20.1–20.7, lot C2-REFERENZEN). --check : compare sans écrire.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseReferenzen, pruefeReferenzen, renderReferenzen, zaehle } from "../../src/modules/v2/referenzen/referenzen20.js";
import { knotenIo } from "../../src/modules/v2/referenzen/knotenIo.js";

const R = join(dirname(fileURLToPath(import.meta.url)), "../..");
const ZIEL = join(R, "docs/v2-1216/architektur/REFERENZEN-20.md");
const io = knotenIo(R);
if (io.flach) { console.error("Klon ohne Geschichte : git fetch --unshallow, sonst bleiben die Auszüge ungelesen."); process.exit(2); }
const result = pruefeReferenzen(parseReferenzen(readFileSync(join(R, "docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md"), "utf8")), io);
const text = renderReferenzen(result) + "\n";
if (process.argv.includes("--check")) {
  let alt = ""; try { alt = readFileSync(ZIEL, "utf8"); } catch {}
  if (alt !== text) { console.error("REFERENZEN-20.md veraltet : node scripts/referenzen-20/referenzen.mjs"); process.exit(1); }
} else { mkdirSync(dirname(ZIEL), { recursive: true }); writeFileSync(ZIEL, text); }
console.log(JSON.stringify(zaehle(result)));
