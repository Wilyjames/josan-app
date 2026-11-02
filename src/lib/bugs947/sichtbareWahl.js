// ============================================================
//  BUGS-947 · L01 — UNE SELECTION QUI A QUITTE LA LISTE N'EST PLUS UNE
//  SELECTION.
//
//  CE QUI ETAIT FAUX (S014-6, le seul HIGH du lot). L'ecran des
//  Lohnabrechnungen a un champ de recherche et une liste deroulante. La
//  recherche RETRECIT la liste (`mas.filter(m=>passt(m.name))`) ; elle ne
//  touchait pas a `sel`. Et c'est `sel` que `up()` lit pour ranger le
//  fichier et pour envoyer la cloche.
//
//  Le geste qui le declenche est ordinaire : on cherche « Ali », la liste
//  n'affiche plus que lui, on choisit le fichier, on envoie. `sel` valait
//  encore `mas[0].id` — le PREMIER salarie de la maison, celui que la
//  liste ne montre meme plus. Un bulletin de paie, document prive, etait
//  range pour lui et une cloche lui etait envoyee.
//
//  LA REGLE. Une selection n'est valable que tant qu'elle est VISIBLE.
//  Des que le filtre la chasse, elle devient la premiere ligne visible,
//  ou rien du tout quand le filtre ne laisse personne — et rien du tout
//  ne s'envoie nulle part.
// ============================================================

/** Le MEME filtre que l'ecran : insensible a la casse, sous-chaine, et une
 *  recherche vide laisse tout passer. Mot pour mot la regle de `passt`.
 */
export function passtZurSuche(name,q){
  if(!q)return true;
  return String(name||"").toLowerCase().includes(String(q).toLowerCase());
}

/** L'id qui doit etre selectionne, compte tenu du filtre :
 *   - `sel` lui-meme s'il est encore visible ;
 *   - sinon le premier visible ;
 *   - sinon "" (le filtre ne laisse personne, donc aucune cible).
 *  `liste` est une liste d'objets {id,name}. Elle sert aussi quand la liste
 *  elle-meme change (un salarie retire) : un `sel` qui n'y est plus tombe.
 */
export function sichtbareWahl(liste,q,sel){
  const l=Array.isArray(liste)?liste:[];
  const sichtbar=l.filter(m=>m&&passtZurSuche(m.name,q));
  if(sel&&sichtbar.some(m=>m.id===sel))return sel;
  return (sichtbar[0]&&sichtbar[0].id)||"";
}

/** La question que le geste pose juste avant d'ecrire : « ma cible est-elle
 *  encore celle que l'ecran montre ? ». Faux => on n'ecrit pas.
 */
export function wahlIstSichtbar(liste,q,sel){
  return !!sel&&sichtbareWahl(liste,q,sel)===sel;
}
