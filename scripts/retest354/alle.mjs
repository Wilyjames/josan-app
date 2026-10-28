#!/usr/bin/env node
// RETEST 3.5.4 · Sammel-Runner.
//   node scripts/retest354/alle.mjs            → Umfang des Leitstands (18:05Z) : Name + Büro löschen/wiederherstellen,
//                                                 Rollen master, chefin, lohn
//   node scripts/retest354/alle.mjs --alles    → zusätzlich Büro-Urlaub 800 € (legt Test-Antrag an), Listen-Wache, Papierkorb Stufe 2
//   RETEST354_ZIEL=lokal …                      → Trockenlauf gegen vite + PGlite-Double
// Ausgabe : eine Zeile je Prüfpunkt (OK / NICHT OK / NICHT GEPRÜFT / INFO), dazu <BELEG>/ergebnis.jsonl.
// Scrollen (EXT-24) und LN-Rücknahme liegen bei RETEST-354b/354c (Leitstand 18:05Z).
import { ende, ERGEBNIS, ZIEL } from "./tuer.mjs";
import * as name from "./02-name.mjs";
import * as loeschen from "./01-buero-loeschen.mjs";

const alles = process.argv.includes("--alles");
console.log(`RETEST 3.5.4 · Ziel ${ZIEL} · Start ${new Date().toISOString()}`);
try {
  for (const r of ["master", "chefin", "lohn"]) await name.lauf(r);
  for (const r of ["master", "chefin"]) await loeschen.lauf(r);
  if (alles) {
    await (await import("./07-buero-urlaub.mjs")).lauf("chefin");
    await (await import("./06-listen-wache.mjs")).lauf("chefin");
    await (await import("./05-papierkorb.mjs")).lauf();
  }
} finally { await ende(); }
const n = (s) => ERGEBNIS.filter((z) => z.status === s).length;
console.log(`ENDE ${new Date().toISOString()} · OK ${n("OK")} · NICHT OK ${n("NICHT OK")} · NICHT GEPRÜFT ${n("NICHT GEPRÜFT")}`);
process.exitCode = n("NICHT OK") ? 1 : 0;
