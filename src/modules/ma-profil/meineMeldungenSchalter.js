// ============================================================
//  T44.9 · P64 + FZ-08 — LA PORTE DE « MEINE MELDUNGEN » SUR L'ÉCRAN VIVANT.
//
//  `ma:meine_meldungen` est POSÉE EN V5 ce soir. Elle allume les deux listes
//  telles que le train 41 les a écrites — dans l'écran MORT (MaFahrzeugPanel
//  et MaFahrgemeinschaftPanel, que plus personne ne monte depuis
//  `MQ_PROFIL=true`). Le portage T44.9 branche les mêmes listes sur la carte
//  que le MA ouvre vraiment. Livré derrière cette seule clé, il se serait
//  allumé TOUT SEUL le soir de la pose — sans que personne ne l'ait demandé.
//
//  D'où la seconde clé, `ma:meine_meldungen_profil`, neuve et AUS (décision
//  M3 obmq sur CTRL ik69). L'écran vivant exige LES DEUX. Tant que la seconde
//  n'est pas posée, la pose de V5 ne change RIEN ici — c'est exactement le cas
//  de ce soir, et le banc le nomme.
//
//  LES DEUX SE LISENT PAR `schalterAn(clé)` (M6 94ec), et avec un `=== true` :
//  `readFromKarte()` ne prend aucun argument et rend la CARTE, la comparer à
//  "an" est toujours faux. Toute lecture ratée vaut AUS : les deux listes sont
//  en LECTURE SEULE, personne ne perd rien si elles ne paraissent pas, et la
//  carte du MA ne tombe pas parce qu'une carte de configuration est illisible.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const MEINE_MELDUNGEN_SCHALTER = "ma:meine_meldungen";
export const MEINE_MELDUNGEN_PROFIL_SCHALTER = "ma:meine_meldungen_profil";

/** Rend `true` seulement si les DEUX clés sont à « an ». Jamais une seule. */
export function meineMeldungenProfilAn() {
  try {
    return schalterAn(MEINE_MELDUNGEN_SCHALTER) === true
      && schalterAn(MEINE_MELDUNGEN_PROFIL_SCHALTER) === true;
  } catch { return false; }
}
