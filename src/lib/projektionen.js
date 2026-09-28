// ============================================================
//  projektionen.js — LES DEUX CLEFS QUI NE PORTENT AUCUNE SAISIE.
//
//  28.09.2026 · UPDATE 14 (relevé `docs/UPDATES-13/U14-blobs-contre-tables.md`,
//  sections 2, 4 et 5) · DÉFAUT n°461.
//
//  LE FAIT. Sur vingt cinq clefs écrites en bloc par `spiegelSchreiben`
//  (App.jsx l. 1229), vingt et une portent une saisie — ce que quelqu'un a
//  tapé — et deux n'en portent aucune :
//
//    · `state:conf`   — « la semaine est entièrement confirmée ». Elle est
//                       RECALCULÉE par App.jsx (l. 14358 à 14369) à partir de
//                       `state:conf2` : l'entrée existe si et seulement si
//                       toutes les Schichten de la semaine sont vertes.
//    · `state:fuelwk` — le calcul carburant d'une semaine. Il est RECALCULÉ
//                       par `calcFuelWeek` (lib/geld.js l. 429) à partir des
//                       relevés.
//
//  Ces deux-là partent SANS GESTE : la première s'écrit au seul affichage de
//  la semaine, la seconde à la fin d'un calcul. Quand le compare-and-swap les
//  refuse, l'écran disait pourtant « deine Änderung wurde NICHT gespeichert ».
//  C'est faux deux fois : personne n'a rien changé, et rien n'est perdu
//  puisque la valeur se redéduit. Le relevé U14 (section 5, rang 13) le dit
//  en toutes lettres : « le message est fréquent et il est faux ».
//
//  CE QUE CE MODULE FAIT, et rien d'autre. Il est PUR — aucun accès au
//  magasin, aucun effet, aucun React — pour que le banc le joue sans
//  navigateur. Il sait deux choses : QUELLES clefs sont des projections, et
//  COMMENT reposer la projection sur la vérité fraîche après un refus.
//
//  CE QU'IL NE FAIT PAS, et il ne fait pas semblant. Il ne redéduit PAS la
//  projection depuis sa source (`state:conf2`, les relevés de carburant) :
//  cela demande le plan de la semaine, que la couche du miroir n'a pas. Il
//  fait la seule chose honnête à ce niveau — il RÉAPPLIQUE sur la valeur
//  fraîche du magasin les seules entrées que CE navigateur vient de changer,
//  et laisse intactes celles que l'autre a posées. La différence avec un
//  `{...frisch, ...unser}` naïf est tout le sujet : ce dernier ressusciterait
//  chaque entrée périmée de notre copie, c'est-à-dire l'écrasement silencieux
//  que le compare-and-swap du 06.08 est là pour empêcher.
// ============================================================

/** Les deux clefs de `spiegelSchreiben` qui ne portent aucune saisie. Toute
 *  autre clef est une source de vérité : son refus se DIT (toast), et il se
 *  dit en nommant la donnée (`kollisionsText.js#kollisionsMeldung`). */
export const PROJEKTIONEN = ["state:conf", "state:fuelwk"];

/** Vrai si un refus sur cette clef ne peut faire perdre aucune saisie. */
export function istProjektion(key) {
  return PROJEKTIONEN.indexOf(String(key == null ? "" : key)) >= 0;
}

/** Comparaison par CONTENU, clefs triées : deux objets égaux écrits dans un
 *  ordre différent ne sont pas un changement. Même règle que `stableJson`
 *  (App.jsx l. 602), reprise ici pour que ce module reste sans dépendance. */
function gleich(a, b) {
  if (a === b) return true;
  try { return fest(a) === fest(b); } catch { return false; }
}
function fest(v) {
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map(fest).join(",") + "]";
  return "{" + Object.keys(v).sort().map((k) => JSON.stringify(k) + ":" + fest(v[k])).join(",") + "}";
}

/** La projection reposée sur la vérité fraîche.
 *
 *  `vorher` est la valeur sur laquelle CE navigateur a bâti la sienne (l'état
 *  React du rendu qui a déclenché l'écriture), `unser` la valeur refusée par
 *  le serveur, `frisch` ce que le magasin porte maintenant.
 *
 *  Trois règles, et elles se mesurent une par une dans le banc n°461 :
 *    ① une entrée que nous avons posée ou changée est réappliquée ;
 *    ② une entrée que nous avons retirée est retirée ;
 *    ③ tout le reste appartient au magasin — y compris une entrée que
 *       l'autre appareil vient de changer sous la même clef.
 */
export function projektionAufFrisch(vorher, unser, frisch) {
  const basis = vorher && typeof vorher === "object" && !Array.isArray(vorher) ? vorher : {};
  const ziel = unser && typeof unser === "object" && !Array.isArray(unser) ? unser : {};
  const neu = { ...(frisch && typeof frisch === "object" && !Array.isArray(frisch) ? frisch : {}) };
  for (const k of Object.keys(ziel)) {
    if (!gleich(basis[k], ziel[k])) neu[k] = ziel[k];          // ①
  }
  for (const k of Object.keys(basis)) {
    if (!Object.prototype.hasOwnProperty.call(ziel, k)) delete neu[k];   // ②
  }
  return neu;                                                   // ③ par construction
}
