// =============================================================================
// T18 · rétention : N quotidiennes + la PREMIÈRE de chacun des 12 derniers mois
// (mois courant compris).
//  · Par défaut (30 + 12) : la règle du COMPARTIMENT R2 (hochladen.mjs), inchangée.
//  · DB_REGEL (7 + 12) : miroir exact de public.sicherung_aufbewahrung_markieren
//    depuis 20261113433830 (hotfix 15.11, décision M4 255g ; avant : 30 + 12,
//    20261113432690). Un banc compare SQL et JS.
// On ARCHIVE (déplacer sous archiv/ dans le compartiment), on n'efface jamais.
//
//   node scripts/sicherung/aufbewahrung.mjs 2026-11-12 < liste-des-jours.txt
//   → deux listes : BEHALTEN / ARCHIVIEREN (une date AAAA-MM-JJ par ligne)
// =============================================================================
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";

const tagNr = (s) => Math.round(Date.parse(`${s}T00:00:00Z`) / 86400000);
const monatNr = (s) => Number(s.slice(0, 4)) * 12 + Number(s.slice(5, 7)) - 1;

/** Règle de la BASE depuis 20261113433830 (7 quotidiennes + 12 mensuelles). */
export const DB_REGEL = Object.freeze({ taeglich: 7, monate: 12 });

export function aufbewahrung(tage, heute, { taeglich = 30, monate = 12 } = {}) {
  const h = tagNr(heute), hm = monatNr(heute);
  const gueltig = [...new Set(tage)].filter((t) => /^\d{4}-\d{2}-\d{2}$/.test(t) && tagNr(t) <= h).sort();
  const behalten = new Set(gueltig.filter((t) => tagNr(t) > h - taeglich));
  const ersterJeMonat = new Map();
  for (const t of gueltig) {
    const m = monatNr(t);
    if (m >= hm - (monate - 1) && !ersterJeMonat.has(m)) ersterJeMonat.set(m, t);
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
