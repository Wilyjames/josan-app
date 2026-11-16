#!/usr/bin/env node
// R3.4 · Lohn-Perf — DIE ERGEBNISSE BLEIBEN GLEICH. Vergleicht zwei Texte-Läufe
// der Lohn-Bank (bank.mjs --texte, VORHER-Build gegen NACHHER-Build, gleiche
// VT2609-Welt, gleiche Uhr): je Rolle × Ansicht der ganze Text der Ansicht,
// alle Zeilen gesetzt (beforeprint). Gleich = jede Zahl, jeder Name, jede Zeile.
//   node scripts/r34/lohn-bank/texte-vergleich.mjs <vorher.json> <nachher.json>
// Exit 0 nur, wenn jede in beiden gemessene Ansicht gleich ist; eine Ansicht,
// die VORHER abstürzte (« konnte nicht geladen werden »), wird genannt, nicht gezählt.
import fs from "node:fs";
const [a, b] = process.argv.slice(2).map((f) => JSON.parse(fs.readFileSync(f, "utf8")));
const ABSTURZ = /konnte nicht geladen werden/;
let gleich = 0; let anders = 0; const notizen = [];
for (const k of Object.keys(a).sort()) {
  if (!(k in b)) { notizen.push(`fehlt NACHHER: ${k}`); anders++; continue; }
  if (a[k] === b[k]) { gleich++; continue; }
  if (ABSTURZ.test(a[k]) && !ABSTURZ.test(b[k])) { notizen.push(`VORHER abgestürzt, NACHHER geladen: ${k}`); continue; }
  anders++;
  const za = a[k].split("\n"); const zb = b[k].split("\n");
  const i = za.findIndex((z, j) => z !== zb[j]);
  notizen.push(`ANDERS ${k} — Zeile ${i + 1}: « ${String(za[i]).slice(0, 120)} » ≠ « ${String(zb[i]).slice(0, 120)} »`);
}
for (const k of Object.keys(b)) if (!(k in a)) notizen.push(`nur NACHHER: ${k}`);
console.log(notizen.join("\n"));
console.log(`\n${gleich} Ansichten gleich, ${anders} anders`);
process.exit(anders ? 1 : 0);
