// ============================================================
//  T44.9 · FZ-09 — LA PORTE DU HANDWEG POUR L'ÉCRAN VIVANT.
//
//  `fahrgemeinschaft:handfahrten_ma` est posée en V5. Elle allume le Handweg
//  tel que le train 41 l'a écrit : dans la zone morte Z4, que plus personne ne
//  monte depuis `MQ_PROFIL=true`. Le portage T44.9 branche la même lecture sur
//  la carte que le MA ouvre vraiment. Livré derrière cette seule clé, il se
//  serait allumé TOUT SEUL le soir de la pose de V5 — sans que personne ne
//  l'ait demandé, ni regardé une première fois.
//
//  D'où la seconde clé, `fahrgemeinschaft:handfahrten_ma_profil`, neuve et
//  AUS. La carte vivante exige LES DEUX. Tant que la seconde n'est pas posée,
//  la pose de V5 ne change RIEN ici : c'est exactement le cas de ce soir, et
//  le banc le nomme.
//
//  LES DEUX SE LISENT PAR `schalterAn(clé)` (M6 94ec). `readFromKarte()` ne
//  prend aucun argument : elle rend la CARTE. La comparer à "an" est toujours
//  faux — une clé lue ainsi ne s'allumerait jamais, même posée.
//
//  POURQUOI LE DÉPÔT ARRIVE PAR L'ESPACE DE NOMS ET NON PAR UN IMPORT NOMMÉ.
//  Les sept bancs qui montent l'écran du profil DOUBLENT le module du dépôt,
//  et vitest lève à la lecture d'un export absent d'un double. L'accès est
//  donc gardé ici, une fois pour toutes : absent, il vaut AUS, comme toute
//  lecture ratée. La carte du MA ne tombe pas parce qu'un dépôt manque.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const HANDFAHRTEN_MA_SCHALTER = "fahrgemeinschaft:handfahrten_ma";
export const HANDFAHRTEN_MA_PROFIL_SCHALTER = "fahrgemeinschaft:handfahrten_ma_profil";

/** Le dépôt du Handweg, pris dans l'espace de noms déjà importé. Absent → null. */
export function handfahrtenRepo(ns) {
  try { return (ns && ns.fahrgemeinschaftRepository) || null; } catch { return null; }
}

/** Rend `true` seulement si les DEUX clés sont à « an » ET que le dépôt est là.
 *  Jamais une seule clé : c'est toute la raison d'être de la seconde. */
export function handfahrtenProfilAn(repo) {
  try {
    return schalterAn(HANDFAHRTEN_MA_SCHALTER) === true
      && schalterAn(HANDFAHRTEN_MA_PROFIL_SCHALTER) === true
      && !!repo;
  } catch { return false; }
}
