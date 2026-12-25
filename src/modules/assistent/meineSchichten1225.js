// WILY · DIE SCHICHTEN EINER PERSON (aus maHeute.js, unverändert, A5, 25.12.2026). Eine eigene Datei : maFrage1225.js braucht sie, ohne alle Karten der Mitarbeiter zu laden. PUR.
import { weekEinsaetze } from "../../lib/woche.js"; import { dayDate, revDate } from "../../lib/dates.js";

/** Les Schichten de CETTE personne dans les semaines lues, datées, triées.
 *  `null` = plan non transmis (trois états : jamais un « rien » inventé). */
export function meineSchichten(wochen, person) {
  if (!Array.isArray(wochen)) return null;
  const name = String((person && person.name) || "").trim();
  const maId = String((person && person.maId) || "").trim();
  if (!name && !maId) return null;
  const out = [];
  for (const w of wochen) {
    if (!w || !revDate(w.monday)) continue;
    for (const e of weekEinsaetze(w)) {
      const meins = (maId && e.maId && e.maId === maId) || (!(maId && e.maId) && name && e.name === name);
      if (!meins) continue;
      const datum = dayDate(w.monday, e.tag);
      if (!datum) continue;
      out.push({ datum, baustelle: e.baustelle || "—", uhrzeit: e.uhrzeit || "", funktion: e.funktion || "" });
    }
  }
  return out.sort((a, b) => a.datum - b.datum);
}
