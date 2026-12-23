// A1 (23.12.2026, décision de COORD4) — LE MATÉRIEL DANS LE PDF ET L'EXCEL DE LA SEMAINE.
// Les mots et le statut du jour sont ceux du message envoyé au Mitarbeiter (planNachricht.js) : une seule écriture.
import { materialStatusDesTages, materialText } from "./planNachricht.js";
import { dayDate, isoDay } from "./dates.js";
import { clean } from "./format.js";

/** Le matériel d'un jour d'un Kasten, une ligne de texte par article. */
export function materialDesTages(week, blk, d, wochen = null, T = (s) => s) {
  const am = isoDay(dayDate(week && week.monday, d));
  return ((blk && blk.mat) || []).filter((m) => m && +m.tag === d && clean(m.name))
    .map((m) => materialText({ ...m, tagesStatus: materialStatusDesTages(blk, m, am, wochen) }, T));
}
