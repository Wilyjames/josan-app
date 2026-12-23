// ============================================================
//  PROJEKTIERUNG · LE KM DE LA ZENTRALE, UNE SEULE FOIS
//
//  Deux écrans le saisissent : « Warnsystem » (un km pour le dossier) et
//  « Handschalter » (un km par feuille). Chaque document lisait le sien, et
//  la feuille, le Streckenband et l'Aufstellplan se contredisaient. Ici la
//  seule règle : le km saisi POUR LA FEUILLE passe devant celui du dossier ;
//  sans l'un ni l'autre, il est inconnu (null), jamais supposé.
//  planen() pose le résultat sur la feuille (`blatt.zentraleKm`) : tous les
//  documents le lisent là.
// ============================================================
import { kmZahl } from "./regeln.js";

/** @returns {{km:number|null, dossierKm:number|null, widerspruch:boolean}} */
export function zentraleKmFuer(optionen, blattIndex) {
  const o = optionen && typeof optionen === "object" ? optionen : {};
  const jeBlatt = o.handschalter && o.handschalter.zentraleKm ? kmZahl(o.handschalter.zentraleKm[blattIndex]) : null;
  const dossierKm = kmZahl(o.zentraleKm);
  return { km: jeBlatt ?? dossierKm ?? null, dossierKm: dossierKm ?? null, widerspruch: jeBlatt != null && dossierKm != null && Math.abs(jeBlatt - dossierKm) > 0.0015 };
}
