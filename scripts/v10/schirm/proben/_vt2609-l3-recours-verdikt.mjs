// ============================================================
//  LAUF 3 · 08.10.2026 — LES DEUX REFUS D'UN AIGUILLAGE PAR SOUS-FAIT.
//
//  Un recours aiguillé sur le sous-fait du geste (`g.params.was`,
//  _vt2609-l3-recours.mjs) a deux façons de ne pas jouer, et elles ne disent
//  PAS la même chose :
//
//    ① LE SOUS-FAIT N'A PAS DE NOM — aucun motif de la table ne reconnaît la
//      phrase, ou deux la reconnaissent. Le refus nomme la phrase et les
//      sous-faits connus : c'est la TABLE qui manque, pas la recette.
//
//    ② LE SOUS-FAIT A UN NOM ET PAS DE CORPS — une phrase née avec le
//      Drehbuch v3 que personne n'a encore écrite. Le refus nomme le
//      sous-fait : c'est un fait qui attend sa main, et le pupitre peut le
//      compter.
//
//  L'ancien refus (« jour 2026-11-26 non couvert par cette sonde manuelle »)
//  les confondait tous les deux avec un troisième qui n'existe plus : la
//  recette ne savait pas dans quelle fenêtre elle tournait. Un refus exige son
//  motif, et le motif doit nommer la bonne chose ([[refus-motif-obligatoire]],
//  [[cause-de-l-inconnu-se-distingue]]).
//
//  Ce module n'ouvre aucune page : il ne fait que rendre un verdict.
// ============================================================
import { gesteErgebnis } from "./_vt2609-kampagne.mjs";

/** ① Le sous-fait n'a pas de nom (aucun motif, ou deux). Le motif vient du
 *  câblage (`g.params.grund`), qui l'a écrit en nommant les candidats. */
export function sousFaitInconnu(o, g, rezept) {
  const p = g.params || {};
  return gesteErgebnis(o, g, "BLOCKED", { was: null, code: p.code || "sous_fait_inconnu", kandidaten: p.kandidaten || [] },
    p.grund || `${rezept} n'a pas de sous-fait pour cette phrase, et le câblage n'a pas écrit son motif — à reprendre dans SOUS_FAITS (_vt2609-l3-recours.mjs)`);
}

/** ② Le sous-fait a un nom et pas de corps dans cette recette. */
export function sansCorps(o, g, rezept, quoi) {
  const p = g.params || {};
  const was = quoi || p.was;
  return gesteErgebnis(o, g, "BLOCKED", { was, corps: false, phase: p.phase || null, abschnitt: p.abschnitt || null },
    `le sous-fait « ${was} » de ${rezept} est NOMMÉ et son corps n'est pas écrit : cette phrase est née avec le Drehbuch v3 et aucune main ne l'a encore jouée à l'écran. Ce n'est pas un jour non couvert — la recette sait exactement quel fait lui manque (concept §9 phase 0 point 5).`);
}
