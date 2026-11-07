#!/usr/bin/env node
// AUDIT Lohn (07.11.2026) — réserve 2 de L-B4. À BLANC SEULEMENT : lit deux exports JSON
// (la valeur de `app:stammdaten` et la liste des événements du journal de paie) et AFFICHE,
// par Mitarbeiter, le `vertragVerlauf` refait depuis `vertragsart_geaendert`. N'écrit rien :
// poser les patches dans les Stammdaten est un geste de A (staging avant prod).
// Usage : node scripts/lohn-vertrag-verlauf-nachtragen.mjs <stammdaten.json> <journal.json>
import fs from "node:fs";
import { vertragVerlaufAusJournal } from "../src/lib/vertragVerlaufNachtrag.js";

const [, , sdDatei, journalDatei] = process.argv;
if (!sdDatei || !journalDatei) { console.error("Usage : node scripts/lohn-vertrag-verlauf-nachtragen.mjs <stammdaten.json> <journal.json>"); process.exit(2); }
const sd = JSON.parse(fs.readFileSync(sdDatei, "utf8"));
const roh = JSON.parse(fs.readFileSync(journalDatei, "utf8"));
const ereignisse = Array.isArray(roh) ? roh : Array.isArray(roh.ereignisse) ? roh.ereignisse : Array.isArray(roh.events) ? roh.events : [];
const aus = { patches: {}, ohne: {} };
for (const ma of sd.mitarbeiter || []) {
  const r = vertragVerlaufAusJournal(ma, ereignisse);
  if (r.patch) aus.patches[ma.id] = r.patch; else if (r.ohne !== "keine Spur im Journal" && r.ohne !== "Verlauf schon da") aus.ohne[ma.id] = r.ohne;
}
console.log(JSON.stringify(aus, null, 2));
console.error(`à blanc : ${Object.keys(aus.patches).length} Verlauf(s) refait(s), ${Object.keys(aus.ohne).length} à voir à la main — rien n'a été écrit.`);
