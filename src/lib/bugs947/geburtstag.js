// ============================================================
//  BUGS-947 · L01 · S023-4 et S023-5 — UN 29 FEVRIER N'AVAIT JAMAIS
//  D'ANNIVERSAIRE, ET LE FUSEAU POUVAIT DEPLACER LES AUTRES.
//
//  CE QUI ETAIT FAUX :
//
//      const b=new Date(g);                       // g = "1988-02-29"
//      t.getDate()===b.getDate() && t.getMonth()===b.getMonth()
//
//  Deux defauts dans trois lignes.
//
//  ① `new Date("1988-02-29")` est lu comme MINUIT UTC. `getDate()` et
//     `getMonth()`, eux, rendent le jour LOCAL. A l'ouest de l'UTC la date
//     stockee devient la VEILLE, et l'anniversaire tombe un jour trop tot
//     — ou, pour un 1er du mois, dans le mois precedent. Berlin est a
//     l'est, donc la production ne le voyait pas ; le conteneur du nuage
//     tourne en UTC, donc les bancs ne le voyaient pas non plus. C'est
//     exactement le piege de cette campagne.
//
//  ② Un 29 fevrier n'existe pas les trois annees sur quatre. `new Date()`
//     ne « corrige » rien ici : le 1er mars d'une annee non bissextile est
//     un autre jour et un autre mois, donc la comparaison echoue. Un homme
//     ne de 29.02 ne recevait AUCUN voeu pendant trois ans.
//
//  LA REGLE ne fabrique aucune Date depuis la chaine : elle LIT le mois et
//  le jour de l'ISO, et compare au jour local d'aujourd'hui. Un 29 fevrier
//  est fete le 28 quand l'annee n'est pas bissextile — le choix de la
//  maison allemande (le droit civil allemand retient le 1er mars pour les
//  delais, mais un anniversaire d'equipe se fete dans SON mois).
// ============================================================

/** Le mois et le jour d'une date de naissance ISO ("AAAA-MM-JJ"), sans
 *  jamais passer par `new Date`. Rend null si ce n'est pas une telle date.
 */
export function monatTagVon(iso){
  const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso==null?"":iso).trim());
  if(!m)return null;
  const mo=+m[2],ta=+m[3];
  if(mo<1||mo>12||ta<1||ta>31)return null;
  return{monat:mo,tag:ta};
}

/** L'annee est-elle bissextile ? */
export function istSchaltjahr(j){
  return (j%4===0&&j%100!==0)||j%400===0;
}

/** Est-ce l'anniversaire de `iso` au jour LOCAL `heute` ?
 *  Rend {age} ou null. Un 29.02 est fete le 28.02 hors annee bissextile.
 */
export function geburtstagHeute(iso,heute=new Date()){
  const mt=monatTagVon(iso);
  if(!mt)return null;
  if(!(heute instanceof Date)||isNaN(heute))return null;
  const jahr=heute.getFullYear();
  let monat=mt.monat,tag=mt.tag;
  if(monat===2&&tag===29&&!istSchaltjahr(jahr))tag=28;
  if(heute.getMonth()+1!==monat||heute.getDate()!==tag)return null;
  const geb=+String(iso).slice(0,4);
  return{age:Number.isFinite(geb)?jahr-geb:null};
}
