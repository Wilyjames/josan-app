// ============================================================
//  25.12.2026 (ordre du Chef : « changer les dates pour voir les changements dans chaque module ») — LA SEMAINE DE L'EN-TÊTE, DANS CHAQUE ONGLET DE KRAFTSTOFF.
//  La semaine en cours : tout comme avant, rien n'est filtré (une demande ouverte d'une autre semaine reste en vue). Une AUTRE semaine choisie en haut :
//  l'onglet montre cette semaine, une ligne le dit, « Alle Wochen zeigen » rend le reste. Les soldes et les sommes ne sont jamais filtrés.
//  Le jour d'une demande : `anfrageZeitpunkt`, le même que les groupes Tag / KW / Monat et le Bericht.
// ============================================================
import { useState } from "react";
import { anfrageZeitpunkt, periodenKey } from "./logic.js";
import { dayDate, isoDay, berlinTag } from "../../lib/dates.js";

/** La semaine de l'en-tête → { tag, montag, key } ; rien : null. `andere` : ce n'est pas la semaine d'aujourd'hui. PUR. */
export function kopfWocheVon(week, jetzt = new Date()) {
  const montag = week && week.monday ? isoDay(dayDate(week.monday, 0)) : ""; if (!montag) return null;
  const key = periodenKey(montag, "woche"); return { tag: week.tag, montag, key, andere: key !== periodenKey(berlinTag(jetzt), "woche") };
}
/** Une valeur vient de changer : `tun` règle l'état propre du composant pendant le rendu (jamais au montage). */
export function useWechsel(wert, tun) { const [alt, setAlt] = useState(wert); if (alt !== wert) { setAlt(wert); tun(wert); } }

const inWoche = (datum, key) => !!datum && periodenKey(datum, "woche") === key;
/** Le filtre d'un onglet : `an` quand une autre semaine est choisie et que la personne n'a pas demandé toutes les semaines. Un kopf avec `gehoert` (un mois, un Quartal : statistik/kopfZeit1225.js) décide lui-même pour chaque ligne. */
export function useWochenFilter(kopf) {
  const [alle, setAlle] = useState(false); const key = kopf ? kopf.key : null; useWechsel(key, () => setAlle(false));
  const an = !!(kopf && kopf.andere && !alle), passt = (x, datum) => (kopf.gehoert ? kopf.gehoert(x) : inWoche(datum(x), key));
  return { an, kopf, setAlle, alle, nur: (liste, datum = anfrageZeitpunkt) => (an ? (liste || []).filter((x) => passt(x, datum)) : liste || []) };
}
