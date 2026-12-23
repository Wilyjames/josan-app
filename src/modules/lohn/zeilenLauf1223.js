import { _uezTag } from "../../lib/lohn.js";
import { dayDate, isoDay } from "../../lib/dates.js";

// ============================================================
//  23.12 (C2, vitesse) — LES LIGNES D'UN MOIS, UNE FOIS PAR CALCUL.
//  La chaîne AZK demande le même Nachweis (même personne, même mois, mêmes Einsätze) trois à douze fois : la sonde, l'Aufbau,
//  chaque mois de chaque chaîne. Seul le solde d'entrée change ; les lignes des Einsätze, elles, sont les mêmes.
//  `zeilenLauf(fn)` les retient PENDANT `fn` et les oublie ensuite : aucun état ne survit au calcul, donc aucune valeur périmée.
//  Une entrée ne sert que si les MÊMES objets reviennent (sd, einsaetze, ist, befund) ; on rend des copies. Hors d'un
//  `zeilenLauf`, `nachweisMonat` calcule comme avant.
// ============================================================
let ZEILEN_LAUF = null;
export const neuerZeilenLauf = () => ({ zeilen: new Map(), listen: new Map() });
/** `lauf` (neuerZeilenLauf) : un calcul fait en plusieurs étapes garde ses lignes d'une étape à l'autre. */
export function zeilenLauf(fn, lauf = neuerZeilenLauf()) {
  if (ZEILEN_LAUF) return fn();
  ZEILEN_LAUF = lauf;
  try { return fn(); } finally { ZEILEN_LAUF = null; }
}
/** Une valeur tirée d'une liste (objet), une fois par `zeilenLauf` ; hors calcul groupé, `rechne()` tout court. */
export function jeLauf(objekt, rechne) {
  if (!ZEILEN_LAUF || !objekt) return rechne();
  const m = ZEILEN_LAUF.listen; if (!m.has(objekt)) m.set(objekt, rechne()); return m.get(objekt);
}
export const zeileKopie = (z) => ({ ...z, zuTeile: z.zuTeile.map((t) => ({ ...t })) });
export function zeilenAusLauf(monat, name, sd, einsaetze, ist, befund) {
  if (!ZEILEN_LAUF) return null;
  const k = monat + "|" + name; let l = ZEILEN_LAUF.zeilen.get(k); if (!l) ZEILEN_LAUF.zeilen.set(k, l = []);
  let e = l.find((x) => x.sd === sd && x.einsaetze === einsaetze && x.ist === ist && x.befund === befund);
  if (!e) l.push(e = { sd, einsaetze, ist, befund, zeilen: null });
  return e;
}

// 23.12 (C2, vitesse) : le cumul ci-dessous ne regarde jamais plus loin que le même jour. Un Nachweis d'UN mois n'a donc besoin que
// des jours de ce mois ; il cumulait tous les mois du plan à chaque appel. Un Einsatz reste s'il est de ce mois (monday + tag, la
// question du Nachweis) OU s'il partage le jour (`date`) d'un tel Einsatz : le résultat du mois est le même, à la minute.
export function nurMonatsTage(liste, monat) {
  const merk=new Map(),imMonat=(e)=>{const k=typeof e.monday==="string"?e.monday+"|"+e.tag:null;if(k!=null&&merk.has(k))return merk.get(k);const d=dayDate(e.monday,e.tag);const j=!!d&&isoDay(d).slice(0,7)===monat;if(k!=null)merk.set(k,j);return j;};
  const tage=new Set(),ja=liste.map((e)=>{const j=imMonat(e);if(j)tage.add(_uezTag(e));return j;});
  return liste.filter((e,i)=>ja[i]||tage.has(_uezTag(e)));
}
