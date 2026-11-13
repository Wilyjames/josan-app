// ============================================================
//  feldVorschlaege — CE QUE LA LISTE DÉROULANTE PROPOSE PENDANT LA FRAPPE.
//
//  Wortlaut 249 (29.09.2026) : « … et que ca propose le dit nom sur sa liste
//  deroulante ». C'est la moitié de la phrase qu'on oublie quand on ne lit
//  que « ca met directement l erreur » : le champ ne doit pas seulement se
//  taire, il doit AIDER. Un nom trouvé pendant la frappe est un refus qui
//  n'aura jamais lieu.
//
//  Logique pure, sans DOM : le composant et le banc lisent la même règle.
// ============================================================

const txt = (v) => String(v == null ? "" : v).trim();

/** Les propositions qui collent au texte tapé.
 *
 *  Ce qui COMMENCE par ce qu'on tape d'abord, ce qui le CONTIENT ensuite :
 *  taper « mann » doit encore trouver « Hoffmann », mais « Mannheim » passe
 *  devant. Un champ vide montre la liste entière — c'est ce qu'une liste
 *  déroulante fait quand on l'ouvre.
 *
 *  La coupe à cinquante est une coupe d'AFFICHAGE, pas un filtre : personne
 *  ne lit un menu de six cents lignes, et un `<datalist>` de six cents entrées
 *  bloque le champ sur un téléphone.
 */
export function vorschlaegeFiltern(alle, text, grenze = 50) {
  const liste = (alle || []).map(txt).filter(Boolean);
  const t = txt(text).toLowerCase();
  if (!t) return liste.slice(0, grenze);
  const beginnt = liste.filter((v) => v.toLowerCase().startsWith(t));
  const enthaelt = liste.filter((v) => !v.toLowerCase().startsWith(t) && v.toLowerCase().includes(t));
  return [...beginnt, ...enthaelt].slice(0, grenze);
}

/** Le texte tapé EST-il l'une des propositions, mot pour mot, ET AUCUNE AUTRE NE LE CONTINUE ?
 *  Alors la frappe est finie : c'est le choix dans la liste, et la porte peut juger (n°53, fin de fichier). */
export function istVollstaendigeWahl(alle, text) {
  const t = txt(text);
  if (!t) return false;
  return wahlOhneFortsetzung(alle, t);
}

/** n°53 (l-revue-b, repliée en fin de fichier, règle de forme s-lib37) — note sur `istVollstaendigeWahl` :
 *
 *
 *  ------------------------------------------------------------
 *  l-revue-b (11.11.2026) · n°53 — « MOT POUR MOT » NE VOULAIT PAS DIRE
 *  « LA FRAPPE EST FINIE ».
 *
 *  Cette fonction est le SEUL endroit qui autorise `geduldigesFeld` à juger
 *  PENDANT la frappe (l.135) — tout le reste de la mécanique existe pour que
 *  la porte ne soit appelée qu'au choix dans la liste, à la sortie du champ ou
 *  à Entrée. Elle rendait `true` dès que le texte tapé égalait une
 *  proposition, même quand une AUTRE proposition la continuait.
 *
 *  Donc, avec la liste `["Ost", "Ost 2"]` (ou `["Beispiel", "Beispielmann"]`,
 *  ou n'importe quel nom dont un autre est le début), celui qui tape
 *  « Ost 2 » lettre à lettre était jugé — et ÉCRIT — à « Ost » : une valeur
 *  qu'il n'a pas choisie partait au magasin, avec sa collision possible chez
 *  le collègue et son refus affiché en pleine frappe, exactement ce que
 *  l'en-tête de `geduldigesFeld.js` promet qui n'arrive jamais. Puis la vraie
 *  valeur partait à la sortie du champ : DEUX écritures pour une saisie, et
 *  la première fausse. (La famille de S065-5, par l'autre bout.)
 *
 *  Une proposition qui CONTINUE le texte tapé veut dire que la frappe peut
 *  n'être pas finie. On attend alors la sortie du champ ou Entrée — rien
 *  n'est perdu, la valeur s'écrit là, et le vrai choix dans la liste
 *  (`<datalist>`) n'est pas concerné : il arrive par `inputType`
 *  (`insertReplacementText`), donc en « einsetzen », qui juge tout de suite.
 */
function wahlOhneFortsetzung(alle, t) {
  const k = t.toLowerCase();
  const liste = (alle || []).map((v) => txt(v).toLowerCase());
  if (!liste.includes(k)) return false;
  return !liste.some((v) => v.length > k.length && v.startsWith(k));
}
