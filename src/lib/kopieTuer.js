// ============================================================
//  07.10.2026 · Wortlaut 376 et 378 — LA COPIE EMPORTE L'HOMME QUI PART.
//
//  « c est le nom de abgerechnet als qui va au chantier » (376), et la
//  réponse du même jour : la copie de semaine et la duplication emportent le
//  nom de « abgerechnet als », jugé par la porte sur le jour cible (378).
//
//  Avant : `copyWeek` VIDAIT « abgerechnet als » comme une donnée de
//  facturation, et la porte ne jugeait que « gemeldet als ». `dupB` copiait
//  « abgerechnet als » sans que personne ne le juge. Dans les deux cas
//  l'homme qui part réellement n'était pas regardé.
//
//  LA RÈGLE, en une fonction pour les deux gestes. On juge la personne
//  EFFECTIVE (`effektiveZelle`) :
//    · si c'est « abgerechnet als » et que la porte le refuse, son nom part
//      (et son identifiant) ; la cellule retombe alors sur « gemeldet als »,
//      qui devient l'homme qui part — et la porte le juge à son tour ;
//    · si c'est « gemeldet als » et que la porte le refuse, son nom part,
//      avec son identifiant et la case « mit Auto ».
//  La Funktion reste toujours : le poste demeure ouvert, seul le nom refusé
//  s'en va. Rien n'est jugé sur une cellule sans nom.
// ============================================================
import { clean } from "./format.js";

/**
 * @param {object} pd     la cellule copiée (mutée en place)
 * @param {(name:string)=>({erlaubt?:boolean,gruende?:any[]}|null)} urteil
 *        la porte, déjà liée au jour cible et à la fonction
 * @returns {{name:string, spalte:"abgerechnet"|"gemeldet", gruende:any[]}[]}
 *        les noms retirés, dans l'ordre où la porte les a refusés
 */
export function kopieDurchDieTuer(pd, urteil) {
  const raus = [];
  if (!pd || typeof urteil !== "function") return raus;
  const ab = clean(pd.abgerechnet);
  if (ab) {
    const u = urteil(ab) || {};
    if (u.erlaubt !== false) return raus;
    raus.push({ name: ab, spalte: "abgerechnet", gruende: u.gruende || [] });
    pd.abgerechnet = ""; pd.abMaId = "";
  }
  const gm = clean(pd.gemeldet);
  if (!gm) return raus;
  const u = urteil(gm) || {};
  if (u.erlaubt !== false) return raus;
  raus.push({ name: gm, spalte: "gemeldet", gruende: u.gruende || [] });
  pd.gemeldet = ""; pd.maId = ""; pd.auto = "";
  return raus;
}
