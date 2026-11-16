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

/** Ce qu'on en tire est-il un PLANCHER ? Autrement dit : y a-t-il, derrière la
 *  fenêtre, des entrées plus anciennes déjà passées aux archives ?
 *
 *  12.10.2026 · n°484 — LE DRAPEAU SUIT LE FAIT, PLUS UN NOMBRE ROND. La
 *  fenêtre vive s'écrit depuis ce soir par tranches de jour et se vide par
 *  PAQUETS de cinquante, pour cesser de réécrire cinq cents entrées à chaque
 *  acte : sa longueur flotte donc entre 450 et 500, et « pleine » cessait
 *  d'être vrai une fois sur dix alors que l'archive, elle, portait déjà des
 *  entrées. Le « + » se lit « il y en a davantage derrière », ce qui est
 *  exactement ce que la décision 42 demande (« la valeur exacte reste lisible
 *  dans le journal complet ») ; une fenêtre pleine le dit toujours, et une
 *  archive non vide le dit aussi. */
export function fensterVoll(liste, max = VERLAUF_FENSTER_MAX, archivNichtLeer = false) {
  return (Array.isArray(liste) && liste.length >= max) || !!archivNichtLeer;
}

/**
 * Le grand chiffre de la tuile. Fenêtre pleine : « 500+ » — jamais un nombre
 * figé qui se lit comme un total. Fenêtre à l'aise : le compte exact, tel
 * qu'il était.
 */
export function eintraegeAnzeige(anzahl, voll) {
  const n = Number(anzahl);
  const sauber = Number.isFinite(n) ? Math.max(0, Math.trunc(n)) : 0;
  if (voll && sauber === 0) return `0 · ${NULL_VERMERK}`;   // P070-11 : « 0+ » ne se lit pas — zéro est exact, la réserve se dit en mots
  return voll ? `${sauber}+` : String(sauber);
}

// ============================================================
//  11.11.2026 · P070-11 (parcours 070) — « 0+ Einträge » NE SE LIT PAS.
//
//  Derrière ZÉRO résultat, le « + » de la décision 42 se lisait « zéro ou
//  plus » : ni un nombre, ni une phrase. Ce que l'écran sait, c'est « rien
//  dans ce qui a été lu ; l'archive n'est pas cherchée ». Le chiffre reste
//  « 0 » (il est vrai), la réserve se dit en mots. Tout nombre > 0 garde son
//  « + » (décision 42 inchangée). L'écran pose le chiffre en gras et la
//  réserve APRÈS le mot « Einträge » : les deux morceaux sortent d'ici.
// ============================================================
export const NULL_VERMERK = "Archiv nicht durchsucht";

/** Le chiffre seul (en gras à l'écran) : « 0 » derrière zéro, sinon `eintraegeAnzeige`. */
export function eintraegeZahl(anzahl, voll) {
  const t = eintraegeAnzeige(anzahl, voll);
  return t.startsWith("0 · ") ? "0" : t;
}

/** La réserve en mots — non vide seulement pour zéro dans une fenêtre qui a un « derrière ». */
export function nullVermerk(anzahl, voll) {
  return eintraegeAnzeige(anzahl, voll).startsWith("0 · ") ? NULL_VERMERK : "";
}
