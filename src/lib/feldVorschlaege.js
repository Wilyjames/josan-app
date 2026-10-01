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

/** Le texte tapé EST-il l'une des propositions, mot pour mot ? Alors la frappe
 *  est finie : c'est le choix dans la liste, et la porte peut juger. */
export function istVollstaendigeWahl(alle, text) {
  const t = txt(text);
  if (!t) return false;
  return (alle || []).some((v) => txt(v).toLowerCase() === t.toLowerCase());
}
