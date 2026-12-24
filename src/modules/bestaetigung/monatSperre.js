// AUDIT2-1113 · A2-gestes-03 — LE BOARD NE CHANGE PAS UN MOIS CLÔTURÉ.
// `ablehnungKorrigieren` (befehle.js) et `abwesenheitAbgleichen` (PS-05) refusaient déjà ; « Rückmeldung
// validieren » et son « Rückgängig » écrivaient conf2 — que la paie relit — sur un mois déjà payé.
// Même garde, même phrase que `ablehnungKorrigieren`, lue par le DÉPÔT du verrou. Rien n'est écrit quand elle lève.
import { dayDate, monthKey } from "../../lib/dates.js"; import { zuFehler } from "../../lib/monatUngelesen1224.js";
import { tt } from "../../i18n.js";

export async function monatGeschlossenSperre(week, schichtKeys) {
  if (!week || !week.monday || !Array.isArray(schichtKeys) || !schichtKeys.length) return;
  const monate = new Set();
  for (const sk of schichtKeys) {
    const m = String(sk || "").match(/^b\d+:t(\d+)/);
    if (m) monate.add(monthKey(dayDate(week.monday, Number(m[1]))));
  }
  if (!monate.size) return;
  const { abschlussRepository } = await import("../abschluss/repository.js");
  for (const mon of monate)
    if (mon && await abschlussRepository.istGeschlossen(mon))
      throw zuFehler(tt("Monat abgeschlossen: keine Änderung mehr möglich."));
}
