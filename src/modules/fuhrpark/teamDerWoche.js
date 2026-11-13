// ============================================================
//  fzteam (hm72/bju8, option A, 12.11.2026) — L'ÉQUIPE D'UN TEAMLEITER CETTE
//  SEMAINE, LUE DANS LE PLAN.
//
//  Mesuré : ni le plan ni les stammdaten ne relient un Teamleiter à une
//  Baustelle ou à des Mitarbeiter (aucune Funktion « Teamleiter », aucun
//  champ baustelle.teamleiter) : l'option B n'a pas de source. L'équipe est
//  donc celle de l'option A : les personnes planifiées, dans la semaine qui
//  contient `jetzt`, sur les MÊMES Baustellen (blocs du plan) que le Teamleiter lui-même.
//  Mêmes juges que la Lage (heuteEinsaetze) : schicht qui a lieu
//  (geplanteSchicht), pas de nom-placeholder (istKeinName). Pur, lecture seule.
// ============================================================
import { clean, gleicherName } from "../../lib/format.js";
import { weekEinsaetze, weekIndexForDate, geplanteSchicht } from "../../lib/woche.js";
import { istKeinName } from "../../lib/dispo/wocheErsetzenPlan.js";

/** `[{ id, name, baustellen }]` : l'équipe de `ich` ({id?, name?}) dans la semaine de `jetzt`.
 *  Sans semaine, sans `ich`, ou si `ich` n'est pas planifié : `[]` (rien n'est inventé). */
export function teamDerWoche({ weeks = [], ich = null, jetzt = new Date() } = {}) {
  const meinId = clean(ich && ich.id); const meinName = clean(ich && ich.name);
  if (!Array.isArray(weeks) || (!meinId && !meinName)) return [];
  const wi = weekIndexForDate({ weeks }, jetzt);
  if (wi < 0) return [];
  const E = weekEinsaetze(weeks[wi]).filter((e) => e && clean(e.name) && !istKeinName(e.name) && geplanteSchicht(e));
  const binIch = (e) => (meinId && clean(e.maId) ? clean(e.maId) === meinId : !!meinName && gleicherName(e.name, meinName));
  // La ligne de la Baustelle dans la semaine (le bloc), pas son nom : un bloc sans titre s'appelle « — ».
  const meine = new Set(E.filter(binIch).map((e) => e.block));
  if (!meine.size) return [];
  const team = new Map();
  for (const e of E) {
    if (!meine.has(e.block) || binIch(e)) continue;
    const b = clean(e.baustelle);
    const k = clean(e.maId) || "name:" + clean(e.name).toLowerCase();
    const t = team.get(k) || { id: clean(e.maId) || null, name: clean(e.name), baustellen: [] };
    if (!t.baustellen.includes(b)) t.baustellen.push(b);
    team.set(k, t);
  }
  return [...team.values()].sort((a, b) => a.name.localeCompare(b.name, "de"));
}
