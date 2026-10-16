// ============================================================
//  BUGS-947 · L01 — UNE DEPENSE MENSUELLE A UN DEBUT ET UNE FIN.
//
//  CE QUI ETAIT FAUX (S019-8). Dans le calcul du resultat, une depense
//  marquee `monatlich` etait comptee dans TOUTE periode, sans jamais
//  regarder son `datum` ni son `bis` :
//
//      if(a.monatlich)return{...a,eff:(+a.betrag||0)*(mode==="monat"?1:12/52)};
//
//  Les depenses ponctuelles, elles, passaient par `inPeriodD(a.datum)`.
//  Une depense mensuelle saisie pour commencer en janvier 2027 baissait
//  donc le benefice de mars 2026, et un abonnement resilie en 2025 le
//  baissait encore. Le rapport d un mois ancien portait les charges
//  fixes d aujourd hui, et le benefice annonce etait faux.
//
//  LA REGLE : une depense mensuelle compte dans une periode si elle a
//  COMMENCE au plus tard a la fin de cette periode, et si elle ne
//  s est pas TERMINEE avant son debut. Une date absente ne ferme rien —
//  une depense sans `datum` est une charge courante, et c est ainsi
//  qu elle etait saisie jusqu ici : ne pas la compter serait une
//  regression, la compter partout etait le defaut.
// ============================================================
import { revDate } from "../dates.js";

/** Les bornes d une periode d affichage, en dates locales.
 *  `mode==="monat"` : le mois `selM` ("YYYY-MM") entier.
 *  sinon : la semaine dont le lundi est `montag`, sept jours de calendrier.
 *  Rend null quand la periode n est pas lisible.
 */
export function periodeGrenzen(mode,selM,montag){
  if(mode==="monat"){
    const s=revDate(String(selM||"")+"-01");
    if(!s)return null;
    const e=new Date(s);
    e.setMonth(e.getMonth()+1);
    e.setDate(e.getDate()-1);
    return{start:s,end:e};
  }
  const s=revDate(montag);
  if(!s)return null;
  const e=new Date(s);
  e.setDate(e.getDate()+6);
  return{start:s,end:e};
}

/** Une depense mensuelle compte-t-elle dans cette periode ? */
export function monatlicheAusgabeZaehlt(a,mode,selM,montag){
  const g=periodeGrenzen(mode,selM,montag);
  if(!g)return true;                      // periode illisible : on ne retire rien
  const von=revDate(a&&a.datum);
  if(von&&von>g.end)return false;         // pas encore commencee
  const bis=revDate(a&&a.bis);
  if(bis&&bis<g.start)return false;       // deja terminee
  return true;
}

/** Le mois d une date, pour les bancs et les appelants qui comparent des cles. */

// ============================================================
//  S030-8 — « VORMONAT » DESIGNAIT LE MOIS PRECEDENT QUI AVAIT DES
//  DONNEES, PAS LE MOIS PRECEDENT.
//
//  CE QUI ETAIT FAUX :
//
//      const mks=Object.keys(proMonat).sort();const i=mks.indexOf(selM);
//      if(i>0){const prev=proMonat[mks[i-1]];   // le precedent AVEC donnees
//
//  Un trou dans la serie suffisait : sans activite en fevrier, mars etait
//  compare a JANVIER, et l'ecran l'appelait « Vormonat ». La marge
//  s'effondrait ou bondissait sur un ecart de deux mois, et le radar
//  pouvait crier « 12 Pkt. unter Vormonat » pour une comparaison qui
//  n'etait pas celle-la.
//
//  LA REGLE rend la clef du mois civil precedent. A l'appelant de
//  constater qu'il n'y a rien dessous : un mois sans donnees n'est pas un
//  mois a zero, et on ne compare pas a ce qu'on n'a pas lu.
// ============================================================

/** La clef "AAAA-MM" du mois civil precedent. Rend "" si l entree n est
 *  pas une telle clef — janvier recule bien sur decembre de l an d avant.
 */
export function vorMonatSchluessel(mk){
  const m=/^(\d{4})-(0[1-9]|1[0-2])/.exec(String(mk==null?"":mk).trim());
  if(!m)return "";
  let j=+m[1],mo=+m[2]-1;
  if(mo<1){mo=12;j-=1;}
  return j+"-"+String(mo).padStart(2,"0");
}
