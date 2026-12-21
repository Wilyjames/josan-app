#!/usr/bin/env node
// Z1 · étape 5 (13.12.2026) — engendre src/modules/zwillingRegler/etape5/regelAusloeser.js : pour chaque règle de la file,
// SA ligne du catalogue (libellé, déclencheur, module, écran), recopiée telle quelle (aucune ligne n'est modifiée).
// Le « Warum? » de la bande Zwilling la cite ; le catalogue entier (1535 lignes) n'entre pas dans le paquet servi.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { REGEL_ANKER } from "../../src/modules/zwillingRegler/anker.js";

const wurzel = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const K = new Map(JSON.parse(readFileSync(join(wurzel, "docs/ZWILLING-1213/KATALOG-1213.json"), "utf8")).map((z) => [z.id, z]));
const aus = {};
for (const [regel, a] of Object.entries(REGEL_ANKER).sort(([x], [y]) => x.localeCompare(y))) {
  const z = K.get(a.id);
  if (!z) { console.error("STOP : ligne inconnue " + a.id); process.exit(1); }
  aus[regel] = { id: z.id, eintrag: z.e, ausloeser: z.a, modul: z.m, bildschirm: z.b, eig: !!z.eig };
}
const ziel = join(wurzel, "src/modules/zwillingRegler/etape5/regelAusloeser.js");
writeFileSync(ziel, `// FICHIER ENGENDRÉ par scripts/zwilling/regel-ausloeser.mjs depuis docs/ZWILLING-1213/KATALOG-1213.json — ne pas éditer.
// Pour chaque règle de la file : sa ligne du catalogue (libellé « eintrag », déclencheur « ausloeser », module, écran).
export const REGEL_AUSLOESER = Object.freeze(${JSON.stringify(aus, null, 1)});
`);
console.log(`écrit : ${Object.keys(aus).length} règles`);
