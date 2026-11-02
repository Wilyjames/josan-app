// ============================================================
//  BUGS-947 · L01 — LES MOIS D'UNE SEMAINE, ET LA PORTE DU MOIS CLOS.
//
//  Pourquoi ce fichier existe plutot que trois lignes dans App.jsx : les
//  registres de LAUF 4 portent 27 222 citations `App.jsx:<n>`. Une seule
//  ligne inseree au milieu du monolithe en deplace quatorze mille. La regle
//  neuve vit donc ici, ou un commentaire ne deplace rien de cite, et
//  App.jsx ne garde qu'une ligne d'appel.
//
//  CE QUI ETAIT FAUX. Plusieurs gestes de la semaine (reprendre la
//  confirmation d'un homme pour la semaine entiere, effacer une ligne de
//  personne, ecrire une adresse dans un Kasten) ne demandaient le mois clos
//  que pour UN jour, ou pas du tout. Une semaine a cheval sur deux mois a
//  deux mois : celui de son lundi et celui de son dimanche. Le geste qui
//  touche les sept jours doit demander les DEUX.
// ============================================================
import { monthKey, dayDate } from "../dates.js";

/** Les cles de mois DISTINCTES couvertes par les sept jours d'une semaine,
 *  dans l'ordre du calendrier. Une semaine entiere dans un mois en rend une
 *  seule ; une semaine a cheval en rend deux. Un lundi illisible rend [].
 */
export function wochenMonate(monday){
  const aus=[];
  for(let d=0;d<7;d++){
    const dd=dayDate(monday,d);
    if(!dd)continue;
    const mk=monthKey(dd);
    if(mk&&!aus.includes(mk))aus.push(mk);
  }
  return aus;
}

/** Les cles de mois distinctes des SEULS jours nommes (par exemple les jours
 *  ou une ligne de personne porte un nom). Rien de nomme : rien de garde.
 */
export function tageMonate(monday,tage){
  const aus=[];
  (Array.isArray(tage)?tage:[]).forEach(t=>{
    const dd=dayDate(monday,t);
    if(!dd)return;
    const mk=monthKey(dd);
    if(mk&&!aus.includes(mk))aus.push(mk);
  });
  return aus;
}

/** La porte : rend la PREMIERE cle de mois close parmi celles passees, ou ""
 *  quand aucune ne l'est. `istGeschlossen` est la lecture de la maison
 *  (abschlussRepository.istGeschlossen), asynchrone. Une lecture qui jette
 *  ne ferme rien : on ne refuse jamais un geste ordinaire sur une ignorance
 *  (le verrou du depot de paie reste derriere), exactement comme saveIst.
 */
export async function ersterGesperrterMonat(monate,istGeschlossen){
  if(typeof istGeschlossen!=="function")return "";
  for(const mk of (Array.isArray(monate)?monate:[])){
    if(!mk)continue;
    try{ if(await istGeschlossen(mk))return mk; }
    catch(err){ console.warn("[bugs947] Abschluss-Stand",err); }
  }
  return "";
}

/** La porte d'une semaine entiere, en un appel : "" ou la cle du mois clos. */
export async function gesperrterWochenMonat(monday,istGeschlossen){
  return ersterGesperrterMonat(wochenMonate(monday),istGeschlossen);
}
