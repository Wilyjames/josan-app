// ============================================================
//  MA-1 · 23.12.2026 — LES SEMAINES SUIVANTES QUI ATTENDENT UNE RÉPONSE.
//  La pastille rouge du Plan et « Schichten bestätigen » de Heute comptent aussi les semaines d'après ; le Plan, lui,
//  ne montrait que la semaine ouverte : un chiffre rouge, et rien à l'écran qui l'explique. Ici : KW et nombre, pour y aller.
//  Même liste que Heute (naechsteSchichtenVon), mêmes exclusions (refusé, absent). Pur. Banc : __tests__/ma1-andere-wochen-1223.test.js
// ============================================================
import { naechsteSchichtenVon } from "../../../lib/homonymRestMaId.js";
import { abgelehnteSchichten } from "../../../lib/smart/lageMitarbeiter.js";
import { isAbsent } from "../../../lib/woche.js";
import { dayDate, isoWeek, revDate } from "../../../lib/dates.js";

/** → [{ wi, kw, n, schichten: [{ tag, uhrzeit }] }], de la plus proche à la plus lointaine ; [] quand rien n'attend ailleurs. */
export function offeneAndereWochen({ data = null, name = "", maId = "", wi = 0, abs = null, ausser = null, freigegeben = null, jetzt = new Date() } = {}) {
  if (!data || !Array.isArray(data.weeks) || !name) return [];
  const alle = naechsteSchichtenVon(data, name, maId, jetzt), nein = abgelehnteSchichten(data, alle), je = new Map();
  for (const e of alle) {
    if (!e || e.wi == null || e.wi === wi || !e.unbestaetigt || nein.has(e)) continue;
    const w = data.weeks[e.wi];
    if (!w || (abs && isAbsent(abs, name, dayDate(w.monday, e.tag)))
      || (ausser && ausser({ ...e, weekTag: w.tag })) || (freigegeben && !freigegeben(w))) continue;
    je.set(e.wi, [...(je.get(e.wi) || []), { tag: e.start || dayDate(w.monday, e.tag), uhrzeit: e.uhrzeit }]);
  }
  return [...je].sort((a, b) => a[0] - b[0]).map(([i, l]) => ({ wi: i, kw: isoWeek(revDate(data.weeks[i].monday)), n: l.length, schichten: l }));
}
