// ============================================================
//  Z1 · Q3 (13.12.2026) — feuilles de la clé zwilling:q3_konzept_1213 (jetons de la maison seulement).
// ============================================================

/** L'onglet actif du Planungs-Assistent en thème sombre : `.seg button.on` pose le fond bleu nuit (--navy) et un texte
 *  blanc, mais `[data-theme="dark"] .chip-pick.on` (pensé pour le fond doré des pastilles) reprenait la couleur du texte
 *  (#1A1206) : texte presque noir sur bleu nuit, illisible (constat Q3, capture sombre 390 et 1440). Ici, dans ce seul
 *  panneau : texte blanc, ≥ 12:1 sur le point le plus clair du dégradé (#233350). Aucune autre pastille touchée. */
export const Q3_TAB_CSS = '[data-theme="dark"] .w4a-seg.seg button.chip-pick.on{color:#fff}';
