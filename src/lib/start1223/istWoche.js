// VITESSE 23.12.2026 (Z4) — « CETTE SEMAINE A-T-ELLE UNE HEURE RÉELLE CONFIRMÉE ? » SANS DÉPLIER LA SEMAINE.
//  App.jsx dépliait toutes les semaines du plan pour n'en garder que celles qui ont une heure réelle « ok ». Or l'id d'un
//  Einsatz est « <tag de la semaine>_<Kasten>_<jour>_<rang> » (schichtKern.js) et la carte `ist` est rangée sous cet id : si
//  aucune entrée « ok » ne commence par « <tag>_ », la semaine ne peut rien rendre. false = sûrement rien ; true = la question
//  exacte reste à poser (l'entrée peut viser une Schicht disparue). Banc : __tests__/istWoche.test.js.
import { clean } from "../format.js"; import { dayDate, isoDay } from "../dates.js";

const OK = new WeakMap();   // carte `ist` (un instantané d'état React, jamais changé en place) → ses clés « ok »
export function istOkInWoche(ist, woche) {
  if (!ist || typeof ist !== "object" || !woche) return true;
  let l = OK.get(ist);
  if (!l) { l = Object.keys(ist).filter((k) => ist[k] && clean(ist[k].st) === "ok"); OK.set(ist, l); }
  const praefix = `${woche.tag}_`;
  return l.some((k) => k.startsWith(praefix));
}

/** « Cette semaine touche-t-elle la fenêtre [von, bis] (jours ISO) ? » false = aucun de ses sept jours n'y tombe : la déplier
 *  ne rendrait rien au lecteur qui filtre par jour. Un lundi illisible rend true : le lecteur garde sa propre règle. */
export function wocheBeruehrt(woche, von, bis) {
  if (!woche || typeof woche !== "object") return true;
  for (let d = 0; d < 7; d++) {
    const t = dayDate(woche.monday, d), iso = t ? isoDay(t) : "";
    if (!iso || !(iso < von || iso > bis)) return true;
  }
  return false;
}
