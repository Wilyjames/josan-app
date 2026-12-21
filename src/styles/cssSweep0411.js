// ============================================================
//  04.11.2026 · CSS-SWEEP (Inhaber Proprietaire : « Css problem.. corrige tous
//  les problèmes de css version desktop et mobile », capture au téléphone
//  ≈ 412 px, Statistik › Rentabilität je Baustelle).
//  ① WIRTSCHAFTS-ALARME : la pastille du chantier se mettait À CÔTÉ du texte
//    et l'écrasait dans une colonne étroite ; « ▸ Öffnen » flottait seul.
//    Une ligne « pastille + texte (+ action) » devient une grille :
//    au bureau trois colonnes alignées d'une ligne à l'autre (pastille,
//    texte, action) ; au téléphone une colonne — la pastille au-dessus, le
//    texte en pleine largeur, « Öffnen » dessous, aligné sur le texte.
//  ② LA LUCARNE (EXT-22, .sec-b:has(>.drow)) garde sa borne, mais montre
//    qu'elle défile : la recette du Wortlaut 442 (voile de fin, polster,
//    barre fine).
//  ③ LA BARRE DU HAUT au téléphone : le titre de la vue ne se tronque plus
//    (« Rentabilität je l… ») ; il passe sur deux lignes au mot.
//  ④ Sombre : le survol d une ligne cliquable (.drow.klickbar, crème clair
//    en dur) rendait son texte illisible ; il prend --akzent-weich.
//  Jetons seulement.
// ============================================================
const ALARM = ".stk .sec-b>.drow:has(>.wchip:first-child+.grow):not(:has(>:nth-child(4)))"; const D = ".stk .sec-b>.drow>"; /* M3 11.11 (PR-verw-l-06) : enfants de ALARM sans :has hors sujet, même spécificité (0,8,0) */ const A_WCHIP = D + ".wchip.wchip:first-child:has(+.grow):nth-last-child(-n+3)"; const A_GROW = D + ".wchip:first-child+.grow.grow:nth-last-child(-n+2)," + D + ".wchip:first-child+.grow+.grow:last-child"; const A_FNS = D + ".wchip:first-child+.grow+.fns:last-child";

export const CSS_SWEEP_0411_CSS = `
/* ---- 04.11 · CSS-SWEEP ---- */
${ALARM}{display:grid;grid-template-columns:minmax(0,11rem) minmax(0,1fr) auto;align-items:baseline;column-gap:var(--sp-3);row-gap:var(--sp-1)}
.stk .sec-b>.drow:has(>.wchip:first-child+.grow):not(.klickbar){padding-left:var(--sp-2);padding-right:var(--sp-2)}
[data-theme=dark] .drow.klickbar:hover{background:var(--akzent-weich)}
${A_WCHIP}{justify-self:start;max-width:100%;overflow-wrap:normal;line-height:var(--lh-eng)}
${A_GROW}{min-width:0;overflow-wrap:break-word}
${A_FNS}{white-space:nowrap;justify-self:end}
@media (max-width:620px){
 ${ALARM}{grid-template-columns:minmax(0,1fr);padding-top:var(--sp-2);padding-bottom:var(--sp-2)}
 ${A_FNS}{justify-self:start;min-height:var(--tap);display:inline-flex;align-items:center}
}
.content .sec-b:has(>.drow){scrollbar-width:thin;scrollbar-color:var(--linie-stark) transparent;padding-bottom:var(--sp-5);-webkit-mask-image:var(--voile-fin);mask-image:var(--voile-fin)}
@media print{.content .sec-b:has(>.drow){-webkit-mask-image:none;mask-image:none}}
/* ⑤ UN BOUTON N'EST JAMAIS VOILÉ (Inhaber, capture du tiroir « Dein Assistent
   für das System » sur le Wochenplan : le 3ᵉ « Erledigen » à moitié gris sous
   le voile de fin). Une liste qui porte des boutons d'action défile sans
   masque ; un liseré bas dit qu'elle continue. */
.content .sec-b:has(>.drow):has(button),:is(.jt,.jd-band) .jd-liste:has(button){-webkit-mask-image:none;mask-image:none}
:is(.jt,.jd-band) .jd-liste:has(button){box-shadow:inset 0 -1px 0 var(--linie)}
@media (max-width:620px){
 .app-bg .mainbar-t{white-space:normal;text-overflow:clip;overflow-wrap:normal;hyphens:manual;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2;font-size:var(--fs-md);line-height:var(--lh-eng)}
}
/* ⑥ BALAYAGE 412 px (GF, toutes les vues) : aucun débordement horizontal ;
   restaient des titres tronqués et des cibles sous 44 px.
   Aufgaben : le titre d'une tâche (« Dokument abgelaufen — Mitarbeiter nic… »)
   passe sur deux lignes au mot au lieu d'être coupé. */
.aufg-z-titel{white-space:normal;text-overflow:clip;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2;overflow-wrap:break-word}
@media (max-width:620px){
 .mz-btn,.mz-filter-chip,.dt-leiste-alle{min-height:var(--tap)}
}
/* 05.11 · LN Sakra : groupe Baustelle × période (AUD-D08-418) */
.kf-gruppe{display:grid;gap:var(--sp-2);margin-block:var(--sp-3)}
/* ---- fin 04.11 · CSS-SWEEP ---- */
`;
