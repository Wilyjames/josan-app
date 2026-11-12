// ============================================================
//  rueckzug.js — LA CONFIRMATION DÉFAITE, TELLE QUE LE MITARBEITER LA LIT.
//
//  TRAIN 9 · lot rueckzug-sagt-sich-dem-ma (24.10.2026). Plainte d'un
//  Mitarbeiter, relayée par le propriétaire : « Quand je confirme le Schicht sa prend
//  Apres sa remet Non confirmer ».
//
//  La ré-conciliation d'absence (`abwesenheitAbgleichen`, repository.js)
//  réécrit une confirmation en un pendeln qui porte son motif (le `grund`
//  d'`abwesenheitPendelnGrund`, absenz.js). `statusFuer` (logic.js) rend l'entrée
//  telle quelle, grund compris — mais la carte du Mitarbeiter n'affichait que
//  « ⏳ unsicher », comme s'il l'avait dit lui-même. Ce juge-ci dit, pour UN
//  statut résolu, s'il s'agit d'une confirmation ZURÜCKGESTELLT, et rend son
//  motif à afficher (ou `null`).
//
//  Pure, sans effet : elle ne touche ni la ré-conciliation, ni la file, ni le
//  statut. Fichier neuf plutôt qu'un ajout à logic.js : logic.js est cité par
//  numéro de ligne dans docs/.
//
//  Ce qui N'EST PAS un retour :
//   · un pendeln SANS motif — c'est le « Noch unsicher » du Mitarbeiter
//     lui-même (SchichtBestaetigung l'envoie sans grund) ;
//   · une procuration §3.4 (`stellvertretend`) — la carte la nomme déjà, avec
//     son motif, par la pastille « 🖊 … in Vertretung » ;
//   · tout autre état (abgelehnt affiche déjà son motif ; geaendert a son
//     propre bandeau).
// ============================================================

/** Motif du retour à afficher au Mitarbeiter, ou `null`.
 *  @param {{st?:string, grund?:unknown, stellvertretend?:boolean}|null|undefined} status
 *  @returns {string|null} */
export function rueckzugGrund(status) {
  if (!status || status.st !== "pendeln" || status.stellvertretend) return null;
  if (typeof status.grund !== "string") return null;
  const g = status.grund.trim();
  return g || null;
}
