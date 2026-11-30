// ============================================================
//  NUIT 30.11 · LOT L3 (C10-LN, étape 6) — LA DÉCISION REVIENT À CELUI QUI A ENVOYÉ.
//
//  Le circuit voulu par la propriétaire : « en cas de refus, la correction
//  revient chez l'émetteur ». Les cloches de décision du LN-Management
//  (`ln_abgelehnt`, `ln_akzeptiert`, `ln_akzeptanz_zurueck`, `ln_entkoppelt`,
//  hooks.js) cherchaient leur destinataire dans cet ordre :
//      e.sakra  ||  e.rec.wer  ||  e.team[0]
//  `e.sakra` est le PREMIER porteur du LN du Kasten (`traegerVor`), pas la
//  personne qui a déposé. Quand le dépôt vient d'une autre personne de
//  l'équipe (deux Sakras sur le Kasten, Sakra remplacé après le dépôt, dépôt
//  du Mitarbeiter par l'app MA), le refus partait chez un autre : celui qui
//  devait corriger n'en savait rien.
//
//  LA RÈGLE : quand le rec dit qu'il a été DÉPOSÉ par le terrain
//  (`quelle` = "sakra" ou "mitarbeiter") et nomme son auteur (`wer`), c'est
//  lui l'émetteur. Sinon (dépôt du LN-Management lui-même, papier reçu,
//  rec ancien sans `quelle`) : l'ordre d'hier, mot pour mot.
//  Pure : aucune lecture, aucune écriture.
// ============================================================

/** Les sources d'un dépôt fait par le terrain (repository.js, MaPlan.upLn). */
export const LN_TERRAIN_QUELLEN = Object.freeze(["sakra", "mitarbeiter"]);

const txt = (v) => String(v == null ? "" : v).trim();

/** Le nom de l'émetteur du Nachweis d'une entrée de la liste LN-Management.
 *  v3 (relecture M3) : `kennt(name)` — vrai quand le nom est résolu dans les
 *  Stammdaten (hooks.js : `sakraId`). L'auteur nommé par `wer` qui n'y est
 *  plus (sorti, renommé) ne prend pas la cloche : on retombe sur l'ordre
 *  d'hier (`e.sakra`…), au lieu de n'envoyer aucune cloche. Sans `kennt`,
 *  la règle de la vague 1, mot pour mot. */
export function lnEinreicherName(e, kennt = null) {
  const rec = (e && e.rec) || null;
  const wer = txt(rec && rec.wer);
  if (wer && LN_TERRAIN_QUELLEN.includes(txt(rec.quelle)) && (typeof kennt !== "function" || kennt(wer))) return wer;
  const team = (e && Array.isArray(e.team)) ? e.team : [];
  return (e && e.sakra) || (rec && rec.wer) || team[0];
}
