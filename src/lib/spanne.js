// ============================================================
//  TEST 13 · DÉFAUT n°173 — « DURCHGEHEND » SE DISAIT AVEC UN TROU DEDANS.
//
//  Mesuré en production le 16.08, sur une Baustelle dont les jours de
//  chantier étaient lundi et mercredi — mardi VIDE :
//
//      la carte du plan affichait   « ⇥ Mo–Mi · durchgehend »
//
//  et elle affichait EXACTEMENT la même chose une fois mardi ajouté. Le mot
//  « durchgehend » — sans interruption — ne distinguait donc pas les deux
//  situations : sur le plan, on lit que l'équipe est là lundi, mardi et
//  mercredi alors qu'elle ne vient pas le mardi.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit : la liste des jours
//  actifs existe, complète, et l'étiquette n'en consultait que le PREMIER et
//  le DERNIER (`multi: sp.length>=2, from: sp[0], to: sp[sp.length-1]`).
//  Le nombre de jours, lui, ne sortait jamais du calcul.
//
//  La règle vit ici, sans import et sans DOM : deux écrans l'utilisent (la
//  carte du Wochenplan et l'en-tête du PDF), et un test doit pouvoir la lire
//  sans monter React.
// ============================================================

/** Ce que dit vraiment une plage de jours de chantier.
 *  @param {number[]} tage indices des jours actifs (0 = lundi)
 *  @returns {{mehrtaegig:boolean, von:number|null, bis:number|null,
 *             anzahl:number, durchgehend:boolean}} */
export function tagesSpanne(tage) {
  const a = [...new Set((tage || []).filter((n) => Number.isInteger(n) && n >= 0))]
    .sort((x, y) => x - y);
  if (!a.length) return { mehrtaegig: false, von: null, bis: null, anzahl: 0, durchgehend: false };
  const von = a[0], bis = a[a.length - 1];
  // Sans trou, le nombre de jours vaut exactement l'étendue de la plage.
  const durchgehend = a.length === (bis - von + 1);
  return { mehrtaegig: a.length >= 2, von, bis, anzahl: a.length, durchgehend };
}
