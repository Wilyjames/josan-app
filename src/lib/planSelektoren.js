// ============================================================
//  26.10.2026 · W2 P21 — UN CALCUL GLOBAL PAR VERSION DES DONNÉES.
//
//  PlanEdit refaisait, à CHAQUE rendu local (une frappe, un Kasten ouvert,
//  un survol), deux balayages de TOUT l'historique : les heures du mois par
//  personne (`allEinsaetze(data)`) et les repos trop courts
//  (`ruheVerstoesse(data)`). Ces deux valeurs ne dépendent que de `data` (et
//  du lundi affiché) ; or `data` est un objet IMMUABLE de la maison — chaque
//  `setData` en pose un neuf. On les garde donc PAR OBJET `data` (WeakMap :
//  l'ancienne version part avec son objet), et un rendu local les relit.
//  Pas un hook : le calcul vit après un `return` anticipé de l'écran, là où
//  React n'admet pas de `useMemo`.
// ============================================================
const proVersion = new WeakMap();

/** `fn()` une fois par (objet `basis`, `schluessel`). Sans objet : calcule. */
export function gemerkt(basis, schluessel, fn) {
  if (!basis || typeof basis !== "object") return fn();
  let c = proVersion.get(basis);
  if (!c) { c = new Map(); proVersion.set(basis, c); }
  if (!c.has(schluessel)) c.set(schluessel, fn());
  return c.get(schluessel);
}

// ============================================================
//  27.10.2026 — CE QUE L'ÉCRAN DE LA SEMAINE LIT VRAIMENT.
//
//  Mesuré (audit Wochenplan, 94 semaines chargées × 25 Kästen) : chaque
//  édition posait un `data` neuf, donc `gemerkt` relisait TOUT l'historique
//  pour les heures du mois (~400 ms) et les repos (~600 ms) — une seconde
//  par frappe validée. Or l'écran n'en lit qu'un bout :
//   · les heures du mois ne comptent que les jours des mois de la semaine
//     affichée → seules les semaines qui touchent ces mois y contribuent ;
//   · une pastille de repos ne se pose que sur la semaine affichée, et un
//     repos de moins de onze heures ne relie que deux Schichten distantes de
//     moins d'un jour → la semaine d'avant et celle d'après suffisent : entre
//     deux Schichten consécutives dont l'une est dans la semaine affichée,
//     toutes les autres tombent dans ces trois semaines.
//  Les semaines se choisissent par leur DATE (`dayDate`), jamais par leur
//  position.
// ============================================================
import { dayDate, monthKey } from "./dates.js";

/** Les semaines dont au moins un jour tombe dans l'un des `monate`. */
export function wochenFuerMonate(weeks, monate) {
  const m = new Set(monate || []);
  return (weeks || []).filter((w) => w && [0, 1, 2, 3, 4, 5, 6].some((t) => {
    const d = dayDate(w.monday, t);
    return d && m.has(monthKey(d));
  }));
}

/** La semaine du lundi `monday`, celle d'avant et celle d'après. */
export function wochenUm(weeks, monday) {
  const m0 = dayDate(monday, 0);
  if (!m0) return weeks || [];
  return (weeks || []).filter((w) => {
    const v = w && dayDate(w.monday, 0);
    return v && Math.abs(Math.round((v - m0) / 86400000)) <= 7;
  });
}
