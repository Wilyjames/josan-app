// ============================================================
//  HOTFIX 15.12 (propriétaire) — clé client `hotfix:wochenplan_karten_1215`. Fiche : docs/schalter/hotfix-wochenplan-karten-1215.md.
//  Capture téléphone du Wochenplan KW 51 : « le css est affreux même sur le desktop ». Les cartes du Zwilling au-dessus
//  du Wochenplan (Abdeckung, Uhrzeit fehlt, Ablauf, Gewohnheit — chacune déjà une ligne sous hotfix:einsatz_ruhig_1215)
//  s'empilaient en 4 cartes : point seul sur sa ligne, phrase en gras, deux pilules pleine largeur. Un mur.
//  AN : UNE carte calme qui les regroupe en lignes compactes (WochenplanKarten1215.jsx) ; aucun chiffre, aucune
//  phrase, aucun bouton, aucun détail ne change — seul l'habit. AUS (absente, « aus », autre valeur, carte illisible) :
//  jamais appelée — l'app d'aujourd'hui, à l'octet.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const HF_WOCHENPLAN_KARTEN_SCHALTER = "hotfix:wochenplan_karten_1215";

/** La clé est-elle allumée ? Sans carte, ou carte illisible : éteinte. */
export function wochenplanKartenAn() {
  try { return schalterAn(HF_WOCHENPLAN_KARTEN_SCHALTER) === true; } catch { return false; }
}
