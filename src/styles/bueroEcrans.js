// ============================================================
//  11.11.2026 · HOTFIX-ECRANS (bureau) — « que l'application s'adapte bien à tous les écrans,
//  notamment les tablettes et les iPad ». Mesuré par HOTFIX-ECRANS/outils/ecrans-bureau.mjs
//  (app bâtie, monde de banc, 35 profils, iPad en UA iPad ET en UA Mac + tactile).
//
//  ① CIBLES TACTILES ≥ 44 px sur TOUT écran tactile (pointer:coarse) — c'est le pointeur qui
//    décide, pas la largeur ni le user-agent : un iPad qui se dit Mac a pointer:coarse, un iPad
//    paysage à 1180 ou 1366 px aussi. Les boutons ronds de la barre du haut (.mbt, .nbell)
//    mesuraient 40 px, le ☆ du fil 28 px, les flèches de semaine 32 px, le bouton de
//    semaine 32 px de haut, les champs de recherche 34 px — sur CHAQUE vue du bureau.
//    Au bureau (souris, pointer:fine) : aucun pixel ne change.
//
//  ② TÉLÉPHONE : la barre basse (.mobbar, ≈ 63 px, fixe) recouvrait le champ ou le bouton
//    « Speichern » qu'un focus ou un scrollIntoView amenait au bord bas de l'écran (clavier
//    ouvert surtout) : le défileur de la page réserve maintenant sa hauteur en bas.
//
//  ③ DATENCENTER À LA TABLETTE (H7, relevé de M1.r30a, correction mesurée par A.u-styles) : la
//    colonne « Aktionen » faisait 81 px, ses six gestes s'empilaient, une ligne de 335 px, 2 pièces
//    visibles sur 29. La colonne garde 232 px dès 621 px : trois rangées au plus.
//
//  Fichier neuf : styles.js est compté à la ligne près ; ce fichier s'accroche en DERNIER
//  (fin de MOBIL_FEIN_CSS, elle-même dernière de QUALITAET_CSS), donc il gagne à poids égal.
//  Aucun !important, aucune couleur.
// ============================================================

export const BUERO_TOUCH_MEDIA = "(pointer:coarse)";

export const BUERO_ECRANS_CSS = `
/* HOTFIX-ECRANS bureau ① — cibles tactiles 44 px (écrans tactiles seulement) */
@media ${BUERO_TOUCH_MEDIA}{
 .mainbar .mbt,.mainbar .nbell,.mainbar-tools .nbell,.mainbar .mbt-lang,.mainbar .burger{min-width:var(--tap,44px);min-height:var(--tap,44px)}
 .mainbar .mbt,.mainbar .nbell,.mainbar-tools .nbell,.mainbar .burger{width:var(--tap,44px);height:var(--tap,44px)}
 .nav-faden .nav-faden-stern,.nav-faden .nav-faden-zurueck,.nav-faden .nav-faden-link{min-width:var(--tap,44px);min-height:var(--tap,44px)}
 .mainbar .wp>button,.wp .jw .jw-knopf,.jw .jw-knopf{min-height:var(--tap,44px)}
 .mainbar .wp>button{min-width:var(--tap,44px)}
 .fsearch-bar input,.lfilter-feld,.inp,.shell select{min-height:var(--tap,44px)}
 .jd-g,.btn-prim,.btn-ghost,.btn-ghost.sm,.ef-btn,.sx-link,.wm-navi-knopf,.seg2 button,.chip-pick,.ja-chip,.dt-leiste-alle{min-height:var(--tap,44px)}
 .seg2 button{min-width:var(--tap,44px)}
 /* refonte/kopf.js ⑤ pose les tailles « bureau » (32 / 40 px) dès 621 px sans regarder le pointeur : même poids ici, en dernier */
 .shell .main>.mainbar>.wp>button{width:var(--tap,44px);min-width:var(--tap,44px);height:var(--tap,44px)}
 .shell .main>.mainbar>.wp .jw .jw-knopf{height:var(--tap,44px);min-height:var(--tap,44px)}
 .shell .main>.mainbar .mainbar-tools .mbt,.shell .main>.mainbar .mainbar-tools .nbell.nbell{width:var(--tap,44px);height:var(--tap,44px);min-width:var(--tap,44px);min-height:var(--tap,44px)}
 .shell .main>.mainbar .mainbar-tools .tut-anstoss{min-width:var(--tap,44px);min-height:var(--tap,44px)}
 .shell .main>.mainbar .mainbar-tools button.mbt.dt-kopf{width:auto;min-width:var(--tap,44px)}
 .shell .rf-fuhrpark .inp:not(.jw),[data-theme=dark] .shell .rf-fuhrpark .inp:not(.jw){min-height:var(--tap,44px)}
 .wm-navi-knopf,.ca-btn.ca-sm,.btn-ghost,.nbell-ruf-x{min-width:var(--tap,44px)}
 /* lot 2 — fil d'Ariane (18 px de haut), onglets du bandeau Ressort (34 px), gestes de tableau ✎ / 🗑, « Öffnen » */
 .shell .main>.mainbar+.nav-faden .nav-faden-teil{min-height:var(--tap,44px);display:inline-flex;align-items:center}
 .shell .content .zentrale .zentrale-glied{height:var(--tap,44px);min-height:var(--tap,44px)}
 .shell .main .linkbtn{min-width:var(--tap,44px);min-height:var(--tap,44px)}
 .shell .main :is(.btn,.btn-p,.btn-prim,.btn-ghost,.jd-g,.ja-chip,.ja-reit,.ja-ic,.ja-btn,.jar-btn,.chip-pick,.lage-tab){min-height:var(--tap,44px)}
 .shell .main :is(.ja-ic,.ja-reit,.seg2 button,.seg button){min-width:var(--tap,44px)}
 /* lot 3 — champs à 38-40 px des écrans (Dokumentation, Löhne, Kosten, Statistik), petits gestes de modules */
 html .shell .main :is(input.inp,select.inp,input.inp.cell,input.inp.w-betrag){min-height:var(--tap,44px)}
 html .shell .main :is(.ca-btn.ca-sm,.qmu-btn,.btn-dark.sm,.btn-addp,.dc-blick-tab,.btn-wa.sm,.drow.klickbar){min-height:var(--tap,44px)}   /* 14.11 · rouge neuf du 40 (nav37, banc smart-ziele44/ziele-44-browser) : .sx-link est RETIRE de cette liste. « Tagesplan oeffnen » de la Lage appartient a SMART (src/modules/smart/zieleStil.js) et passe a 44 px sous SA cle smart.ziele_44, eteinte par defaut. Ici le prefixe html .shell .main (0,3,1) battait le 32 px de startseiteReal.js l.67 (0,1,0) et forcait 44 px meme sous AUS — le .sx-link de la l.37, a specificite egale, perdait deja contre startseiteReal et ne changeait donc rien. Un comportement = une cle = un ecrivain. */
 html .shell .main :is(.ca-btn.ca-sm){min-width:var(--tap,44px);display:inline-flex;align-items:center;justify-content:center}
 .shell label:has(>input[type=checkbox]),.shell label:has(>input[type=radio]){min-height:var(--tap,44px);display:inline-flex;align-items:center}
}
/* HOTFIX-ECRANS bureau ② — la barre basse du téléphone ne recouvre plus ce que le défilement amène en bas */
@media screen and (max-width:430px){
 html:has(nav.mobbar){scroll-padding-bottom:calc(72px + env(safe-area-inset-bottom,0px))}
}
/* HOTFIX-ECRANS bureau ③ — Datencenter : la colonne des gestes ne s'écrase plus (H7) */
@media (min-width:621px){
 [data-anker=datencenter] .dz-tabelle td:last-child>.kf-lt-akt{min-width:232px}
}
`;
