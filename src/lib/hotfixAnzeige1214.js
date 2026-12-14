// ============================================================
//  HOTFIX 14.12.2026 (Proprietaire, Prod, Telefon, 06:52/06:53) — « c est quoi cette merde? »
//  Schalter read_from["hotfix:anzeige_1214"] = "an" ; AUS (absent) = l'app d'hier, bit pour bit.
//   ① Le bandeau du haut (OfflineLeiste : « Wieder online », « Quelle fehlt », saisie garée) prend la charte
//     (bleu nuit, filet et accents dorés, texte crème), des boutons compacts ; plus de moutarde.
//   ② Sur « Profil wählen » (aucun profil encore), la saisie garée qui attend un OK ne s'affiche plus en ligne :
//     ses gestes n'y marchent pas (aucune session). Elle n'est ni envoyée ni perdue : le bandeau la montre
//     dès que le profil est choisi.
//   ③ Leitstand « Diese Woche » : seuls les jours CLOS comptent (jusqu'à hier). Le lundi matin, les heures du jour
//     ne sont plus comptées comme perdues (« 0 % », « − 62,5 Std. » à 06:53).
//   ④ « … Soll: − 62,5 Std.. » : plus de double point après « Std. ».
// ============================================================
import { schalterAn } from "./schalterKarte.js";   // le lecteur pur (posé par data/backendFlag.js) : aucun cercle d'import

export const HOTFIX_ANZEIGE_SCHALTER = "hotfix:anzeige_1214";
export const hotfixAnzeigeAn = () => { try { return schalterAn(HOTFIX_ANZEIGE_SCHALTER) === true; } catch { return false; } };
/** « 62,5 Std. » + « . » → une seule fin de phrase. */
export const satzEnde = (s) => { const t = String(s == null ? "" : s); return /[.!?]$/.test(t) ? t : `${t}.`; };
/** ③ La phrase du réglage « Diese Woche » quand seuls les jours clos comptent. */
export const WOCHE_SATZ_1214 = "Diese Woche, nur abgeschlossene Tage (bis gestern).";
/** ③ Le réglage choisi, avec sa phrase juste. */
export const zrHotfix = (zr) => (zr && zr.key === "woche" && hotfixAnzeigeAn() ? { ...zr, satz: WOCHE_SATZ_1214 } : zr);
