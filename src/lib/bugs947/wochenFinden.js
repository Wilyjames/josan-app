// ============================================================
//  BUGS-947 · L01 — LA SEMAINE D'UNE DATE, ET LES DEUX DIMANCHES DE MARS.
//
//  CE QUI ETAIT FAUX (S019-1). La semaine d'une date se cherchait ainsi :
//
//      d >= mo && d < new Date(mo.getTime() + 7*86400000)
//
//  `7*86400000` vaut 168 HEURES. Une semaine de calendrier n'en fait 168
//  que lorsqu'aucun changement d'heure ne tombe dedans. En Europe/Berlin,
//  la semaine du lundi 23.03.2026 n'en fait que 167 : le dimanche 29.03 a
//  02:00, l'heure d'ete prend une heure. La borne calculee tombe donc le
//  lundi 30.03 a 01:00 CEST — et le 30.03 a 00:00, qui est le lundi
//  SUIVANT, est encore strictement AVANT elle. `find()` rendait la semaine
//  PRECEDENTE, et la prestation du lundi 30 etait comptee dans la semaine
//  du 23 : paie, Zuschlaege et registres de la semaine compris.
//
//  La reparation ne fait pas d'arithmetique sur des millisecondes : elle
//  compte SEPT JOURS de calendrier (`setDate(+7)`), ce qui est juste dans
//  les deux sens quel que soit le fuseau — y compris sous TZ=UTC, ou il
//  n'y a aucun changement d'heure, et sous TZ=Europe/Berlin, ou il y en a
//  deux par an. Le banc le joue sous LES DEUX.
// ============================================================

/** La fin exclusive d'une semaine qui commence a `mo` : sept jours de
 *  CALENDRIER plus tard, jamais 168 heures plus tard.
 */
export function wochenEnde(mo){
  if(!(mo instanceof Date)||isNaN(mo))return null;
  const end=new Date(mo);
  end.setDate(end.getDate()+7);
  return end;
}

/** `d` tombe-t-il dans la semaine qui commence a `mo` ? */
export function inWoche(d,mo){
  const end=wochenEnde(mo);
  if(!end||!(d instanceof Date)||isNaN(d))return false;
  return d>=mo&&d<end;
}

/** La semaine de `weeks` qui contient `d`, ou undefined.
 *  `montagVon` dit comment lire le lundi d'une semaine (revDate chez l'appelant).
 */
export function wocheFuerDatum(weeks,d,montagVon){
  if(!Array.isArray(weeks))return undefined;
  return weeks.find(x=>inWoche(d,montagVon(x)));
}
