// ============================================================
//  l-revue-b (11.11.2026) · A.chef-lib, décision du 11.11 — L'INTERRUPTEUR
//  `schon_unterwegs_streng`, UN SEUL POUR DEUX PORTES.
//
//  CE QU'IL TIENT. Deux corrections de cette fenêtre lisent « la pièce a
//  quitté la maison » plus largement qu'avant :
//
//   · n°39 — `ablage.js#korrigieren` ne regardait que la marque de
//     distribution. Or « Als gesendet markieren » passe par
//     `zustand(id, Z_GESENDET)` et ne pose AUCUNE marque `verteilt` : une
//     correction réécrivait EN PLACE une pièce que le manager venait de
//     déclarer partie (§6.1 : « un PDF déjà transmis reste retrouvable tel
//     qu'il est parti »). ÉTEINT, le critère reste `istVerteilt` ; ALLUMÉ,
//     c'est `istUnterwegs`, et la correction fait la version SUIVANTE — elle
//     n'est pas refusée.
//
//   · n°41 — `kontrolleErfassenTuer` refusait le Bogen SIGNÉ et le Bogen CLOS,
//     et son en-tête promet « es braucht eine neue Version » ; elle ne
//     regardait pas le Bogen PARTI, et la saisie se réécrivait en place sous
//     le même numéro de version. ÉTEINT, elle ne le regarde pas, comme
//     aujourd'hui ; ALLUMÉ, elle refuse, NOMMÉE (`schon_unterwegs`), et
//     l'écran doit envoyer vers une version neuve.
//
//  POURQUOI UN INTERRUPTEUR, ET POURQUOI ÉTEINT PAR DÉFAUT. « Rien ne se
//  retire sans interrupteur » : le second cas RETIRE un geste que des écrans
//  empruntent aujourd'hui. Éteint, la maison se comporte exactement comme
//  avant ces deux corrections ; allumé, elle tient §3.3 et §6.1 aux deux
//  portes. Un seul interrupteur parce que c'est UNE question — la pièce
//  est-elle partie ? — et que deux interrupteurs pour une question
//  finiraient par ne pas dire la même chose.
//
//  ÉTEINT AU MOINDRE DOUTE : valeur illisible, carte absente, import en
//  échec — jamais un jet. C'est le Standard et l'état de Prod.
//
//  Les BANCS passent l'interrupteur à la main (`schalter`) plutôt que de
//  bricoler un global : une porte qui lit un global ne se mesure pas deux
//  fois de suite dans le même processus (la règle que `versionenArchiv.js`
//  s'est déjà donnée). Asynchrone parce que `backendFlag` est chargé
//  PARESSEUSEMENT — les bancs purs de la règle se rendent sans lui, et les
//  deux portes sont asynchrones de toute façon.
//
//  Fiche : docs/schalter/dokumente-schon-unterwegs-streng.md. A seul l'allume.
// ============================================================

/** La clé de la carte `read_from` (app_config). */
export const STRENG_DOMAENE = "dokumente:schon_unterwegs_streng";

/** `true` quand la lecture stricte s'applique. `schalter` (booléen) l'emporte :
 *  c'est la main des bancs. Sans lui, la carte décide ; au moindre doute, AUS. */
export async function strengAktiv({ schalter = null } = {}) {
  if (typeof schalter === "boolean") return schalter;
  try {
    const { schalterAn } = await import("../../data/backendFlag.js");
    return schalterAn(STRENG_DOMAENE) === true;
  } catch { return false; }
}
