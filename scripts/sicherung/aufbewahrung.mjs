// =============================================================================
// T18 · rétention : 30 quotidiennes + la PREMIÈRE de chacun des 12 derniers mois
// (mois courant compris). Miroir exact de public.sicherung_aufbewahrung_markieren
// (supabase/migrations/20261113432690_*) ; un banc compare les deux.
// On ARCHIVE (déplacer sous archiv/ dans le compartiment), on n'efface jamais.
//
//   node scripts/sicherung/aufbewahrung.mjs 2026-11-12 < liste-des-jours.txt
//   → deux listes : BEHALTEN / ARCHIVIEREN (une date AAAA-MM-JJ par ligne)
// =============================================================================
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";

const tagNr = (s) => Math.round(Date.parse(`${s}T00:00:00Z`) / 86400000);
const monatNr = (s) => Number(s.slice(0, 4)) * 12 + Number(s.slice(5, 7)) - 1;

export function aufbewahrung(tage, heute) {
  const h = tagNr(heute), hm = monatNr(heute);
  const gueltig = [...new Set(tage)].filter((t) => /^\d{4}-\d{2}-\d{2}$/.test(t) && tagNr(t) <= h).sort();
  const behalten = new Set(gueltig.filter((t) => tagNr(t) > h - 30));
  const ersterJeMonat = new Map();
  for (const t of gueltig) {
    const m = monatNr(t);
    if (m >= hm - 11 && !ersterJeMonat.has(m)) ersterJeMonat.set(m, t);
  }
  for (const t of ersterJeMonat.values()) behalten.add(t);
  return { behalten: gueltig.filter((t) => behalten.has(t)), archivieren: gueltig.filter((t) => !behalten.has(t)) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const heute = process.argv[2];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(heute || "")) { console.error("Aufruf: aufbewahrung.mjs AAAA-MM-JJ < liste"); process.exit(2); }
  const tage = readFileSync(0, "utf8").match(/\d{4}-\d{2}-\d{2}/g) || [];
  const r = aufbewahrung(tage, heute);
  console.log("BEHALTEN\n" + r.behalten.join("\n") + "\nARCHIVIEREN\n" + r.archivieren.join("\n"));
}
