// ============================================================
//  HOTFIX 11.12 (ordre de la propriétaire) — LES ÉCRANS KRAFTSTOFF « GROSSIERS ».
//
//  Montants énormes, barre de couleur + bordure + boîtes dans la carte, note
//  « Betrag runden » dans une zone pointillée, boutons et pastilles hauts :
//  le design se resserre, rien d'autre. Aucun calcul, aucun montant, aucun
//  arrondi touché — seule la feuille kf-design-1211.css, bornée sous l'attribut
//  racine `data-kf-design="1211"`, que les écrans posent QUAND la clé est AN.
//
//  Clé `kraftstoff:design_1211` (carte app_config.read_from) ; AUS (défaut) :
//  l'attribut n'est pas posé, aucune règle neuve ne s'applique, le balisage
//  rendu est celui d'hier, octet pour octet. Fiche : docs/schalter/kraftstoff-design-1211.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const KF_DESIGN_SCHALTER = "kraftstoff:design_1211";

/** Vrai seulement si la carte dit « an » ; un lecteur en échec = AUS. */
export function kfDesignAn() {
  try { return schalterAn(KF_DESIGN_SCHALTER) === true; } catch { return false; }
}

/** L'attribut racine à étaler sur l'écran : `{}` sous AUS (balisage d'hier). */
export function kfDesignAttr(an = kfDesignAn()) {
  return an ? { "data-kf-design": "1211" } : {};
}
