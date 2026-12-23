// S5-LAGE · 23.12.2026 — les mots de lnZahlen1223.js pour la Wochenbilanz (fichier à part : dossier.js et management.js se lisent déjà l'un l'autre).
import { dayDate } from "../../lib/dates.js";
import { dossierStatusVonRec } from "./dossier.js";
import { lnStandVon, lnZahlenSatz } from "./lnZahlen1223.js";
import { lnKey } from "./logic.js";

/** Les jours sans LN d'une semaine (lignes de blockDays, déjà choisies par la Wochenbilanz) → la même phrase ; sa somme = leur nombre. */
export function lnTageSatz(tage, week, lnState, jetzt = new Date()) {
  const b = { fehlt: 0, kommt: 0, pruefen: 0 }; let abgelehnt = 0;
  for (const x of tage) {
    const st = dossierStatusVonRec((lnState || {})[lnKey(week.tag, x.block, x.tag)]), da = st === "eingereicht" || st === "rueckgabe_erhalten";
    const wo = lnStandVon({ needsLn: true, lnStatus: da ? "eingereicht" : st, uhrzeit: x.uhrzeit, dd: dayDate(week.monday, x.tag) }, jetzt); b[wo] += 1; if (wo === "fehlt" && (st === "abgelehnt" || st === "in_korrektur")) abgelehnt += 1;
  }
  return lnZahlenSatz({ fehlen: b.fehlt, kommen: b.kommt, pruefen: b.pruefen, abgelehnt });
}
