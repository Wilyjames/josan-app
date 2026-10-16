// ============================================================
//  BUGS-947 · L01 — UN NOMBRE ALLEMAND LU COMME UN NOMBRE ALLEMAND.
//
//  CE QUI ETAIT FAUX (S011-3). La Menge du materiel du plan etait lue par
//  `+(String(m.menge||"").replace(",","."))` : la virgule decimale etait
//  comprise, le POINT DES MILLIERS non. « 1.000 » donnait 1 (parce que
//  `+"1.000"` vaut 1) et « 1.000,5 » donnait NaN (« 1.000.5 » n'est pas un
//  nombre). Le controle de manque (`mg>st.imLager`) etait donc faux, dans
//  les deux sens, des qu'une quantite etait tapee a l'allemande.
//
//  POURQUOI PAS « on enleve tous les points ». C'est ce que proposait le
//  rapport, et cela casse l'autre moitie des saisies : « 1.5 » devient 15
//  alors qu'aujourd'hui il vaut 1,5. Les deux ecritures circulent dans
//  cette maison. La regle ne devine donc pas, elle LIT :
//
//    · une virgule presente ⇒ la virgule est la decimale, tous les points
//      sont des milliers (« 1.000,5 » = 1000,5) ;
//    · pas de virgule, et chaque point groupe EXACTEMENT trois chiffres
//      ⇒ ce sont des milliers (« 1.000 » = 1000, « 1.000.000 » = 1000000) ;
//    · pas de virgule, et un point qui ne groupe pas trois chiffres
//      ⇒ c'est une decimale anglaise (« 1.5 » = 1,5), comme avant.
//
//  Une saisie vide vaut 0, comme avant (un champ vide n'est pas un manque).
//  Une saisie illisible vaut NaN, qui est faux dans toutes les comparaisons
//  du controle de manque — elle ne declenche donc aucune alerte inventee.
// ============================================================

const NUR_TAUSENDER=/^\d{1,3}(\.\d{3})+$/;

/** Lit une quantite ecrite a l'allemande ou a l'anglaise. Rend un nombre,
 *  0 pour une saisie vide, NaN pour une saisie illisible.
 */
export function deMenge(v){
  if(typeof v==="number")return v;
  const s=String(v==null?"":v).trim();
  if(!s)return 0;
  const neg=/^-/.test(s);
  const roh=s.replace(/^[+-]/,"").replace(/\s/g,"");
  let zahl;
  if(roh.includes(",")){
    // La virgule decide : elle est la decimale, les points sont des milliers.
    zahl=roh.replace(/\./g,"").replace(",",".");
  }else if(NUR_TAUSENDER.test(roh)){
    // Des groupes de trois, et rien d'autre : des milliers.
    zahl=roh.replace(/\./g,"");
  }else{
    // Un point seul qui ne groupe pas trois chiffres reste une decimale.
    zahl=roh;
  }
  if(!/^\d*(\.\d+)?$/.test(zahl)||zahl===""||zahl===".")return NaN;
  const n=Number(zahl);
  if(!Number.isFinite(n))return NaN;
  return neg?-n:n;
}
