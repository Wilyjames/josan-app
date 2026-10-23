// ============================================================
//  BUGS-947 · L01 · S031-1 — « 25:99 » ETAIT UNE HEURE VALIDE.
//
//  `parseHM` (lib/format.js) lit avec /^(\d{1,2})[:.](\d{2})/ : pas d'ancre
//  de fin, et aucune borne sur les valeurs. Mesure faite en node :
//  `parseHM("25:99")` rend 1599 et `parseHM("08:00xyz")` rend 480. `saveIst`
//  acceptait donc les deux et les passait a `netMinutes`, qui en faisait des
//  heures de travail — un releve de 26 h 39, ou une saisie a moitie effacee
//  prise pour une heure ronde.
//
//  La reparation de fond est dans lib/format.js, HORS de mon perimetre :
//  elle est routee dans RAPPORT-L01.md avec sa regex. Ici vit la garde de
//  l'ECRAN, a l'endroit meme ou l'audit a vu le symptome, et elle ne depend
//  pas de `parseHM` : elle juge la CHAINE.
// ============================================================

const HM=/^([01]?\d|2[0-3])[:.]([0-5]\d)$/;

/** La chaine est-elle une heure du jour, et rien d'autre ? */
export function istHM(v){
  return HM.test(String(v==null?"":v).trim());
}

/** Les minutes depuis minuit, ou null si ce n'est pas une heure du jour.
 *  Contrairement a `parseHM`, elle refuse « 25:99 » et « 08:00xyz ».
 */
export function hmMinuten(v){
  const m=HM.exec(String(v==null?"":v).trim());
  return m?(+m[1])*60+(+m[2]):null;
}
