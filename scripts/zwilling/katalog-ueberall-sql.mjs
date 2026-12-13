#!/usr/bin/env node
// Z1 · correctif après l'audit (13.12.2026, ch. 10) — recopie dans la migration 20261213110000 les rattachements des cloches
// et des événements (src/modules/zwillingRegler/anker.js : GLOCKE_ANKER, GLOCKE_ANKER_UNSICHER, EREIGNIS_ANKER).
// Usage : node scripts/zwilling/katalog-ueberall-sql.mjs   (réécrit SEULEMENT le bloc $ueberall$…$ueberall$ de la migration)
// Contrôles : chaque rattachement pointe vers une ligne existante du catalogue ; aucun type en double.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ueberallAnker } from "../../src/modules/zwillingRegler/anker.js";

const wurzel = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const ziel = join(wurzel, "supabase/migrations/20261213110000_zwilling_katalog_ueberall.sql");
const katalog = JSON.parse(readFileSync(join(wurzel, "docs/ZWILLING-1213/KATALOG-1213.json"), "utf8"));
const stop = (m) => { console.error("STOP : " + m); process.exit(1); };
const ids = new Set(katalog.map((z) => z.id));
const anker = ueberallAnker();
const schon = new Set();
for (const a of anker) {
  if (!ids.has(a.id)) stop(`rattachement ${a.art}/${a.element} → ligne inconnue ${a.id}`);
  if (schon.has(a.art + "/" + a.element)) stop("en double : " + a.art + "/" + a.element);
  schon.add(a.art + "/" + a.element);
}
const json = JSON.stringify(anker);
if (json.includes("$ueberall$")) stop("délimiteur présent dans les données");
const alt = readFileSync(ziel, "utf8");
const teile = alt.split("$ueberall$");
if (teile.length !== 3) stop("la migration doit porter exactement un bloc $ueberall$…$ueberall$");
writeFileSync(ziel, teile[0] + "$ueberall$" + json + "$ueberall$" + teile[2]);
console.log(`écrit : ${ziel} — ${anker.length} rattachements`);
