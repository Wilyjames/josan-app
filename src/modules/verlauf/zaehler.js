// ============================================================
//  06.09.2026 · DÉCISION 42 (S18) — LA TUILE « EINTRÄGE (AKTUELL) » DISAIT
//  500 POUR TOUJOURS.
//
//  « Compteur "Einträge (aktuell)" plafonné à 500 : affiche "500+" au
//    plafond ; la valeur exacte reste lisible dans le journal complet. »
//
//  CE QUE LA TUILE COMPTAIT. `lib/verlauf.js` tient une FENÊTRE VIVE de 500
//  entrées (`EVENTLOG_MAX`) : au-delà, ce qui sort part aux archives — rien
//  n'est jeté, mais `state:eventlog` ne rend plus jamais que 500 lignes. La
//  tuile affichait `alle.length`. Une maison qui écrit son 501e événement
//  voyait donc son journal se figer sur « 500 », et y rester le mois suivant,
//  et l'année d'après. Un chiffre qui ne bouge plus n'est pas un compteur :
//  c'est un plafond déguisé en mesure, et il ment d'autant plus qu'il est
//  précis — trois chiffres ronds qu'on lit comme un total.
//
//  LE « + » NE DIT PAS COMBIEN, IL DIT QU'IL Y EN A PLUS. C'est exactement ce
//  que la fenêtre sait : elle est pleine, donc le nombre affiché est un
//  PLANCHER. La valeur exacte, elle, n'est pas perdue d'un octet — la tuile
//  voisine « im Archiv » la porte, et le bouton « mit Archiv » rend le
//  journal complet, comme la décision le demande.
//
//  POURQUOI LE DRAPEAU SE PREND SUR LA LISTE BRUTE. Un journal de domaine
//  (`nurDomaenen`) ne montre qu'une part de la fenêtre : 320 lignes de
//  `lohn` dans une fenêtre PLEINE de 500 restent un plancher — les plus
//  vieilles `lohn` sont déjà parties aux archives. Le « + » suit donc l'état
//  de la FENÊTRE, jamais la longueur de ce qu'on affiche : « 320+ » est vrai,
//  « 320 » serait le même mensonge en plus petit.
//
//  ET LE PLAFOND N'EST PAS RECOPIÉ EN L'AIR : `agenten-e42-…` recompte la
//  valeur sur le TEXTE de `lib/verlauf.js`. Le jour où la fenêtre change de
//  taille, c'est le banc qui le dit, pas la production.
// ============================================================

/** La fenêtre vive du journal — `EVENTLOG_MAX` de `lib/verlauf.js`. */
export const VERLAUF_FENSTER_MAX = 500;

/** La fenêtre est-elle PLEINE ? Alors tout ce qu'on en tire est un plancher :
 *  les entrées les plus anciennes sont déjà passées aux archives. */
export function fensterVoll(liste, max = VERLAUF_FENSTER_MAX) {
  return Array.isArray(liste) && liste.length >= max;
}

/**
 * Le grand chiffre de la tuile. Fenêtre pleine : « 500+ » — jamais un nombre
 * figé qui se lit comme un total. Fenêtre à l'aise : le compte exact, tel
 * qu'il était.
 */
export function eintraegeAnzeige(anzahl, voll) {
  const n = Number(anzahl);
  const sauber = Number.isFinite(n) ? Math.max(0, Math.trunc(n)) : 0;
  return voll ? `${sauber}+` : String(sauber);
}
