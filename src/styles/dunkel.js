// ============================================================
//  03.11.2026 · LE THÈME SOMBRE, RELU ÉCRAN PAR ÉCRAN.
//  Inhaber : « tout doit vraiment être en dark mode, raffiné et premium ».
//  Mesure (scratchpad dunkel.cjs) : les 67 écrans du profil Geschäftsführung
//  parcourus en sombre ; chaque surface restée claire et chaque texte resté
//  sombre sur fond sombre, relevé par classe. Cause commune : la couleur FIXE
//  de la palette claire (C.card, C.ink, C.redSoft …) au lieu du jeton.
//  Ici, UNIQUEMENT sous [data-theme=dark], et UNIQUEMENT des jetons : le
//  thème clair ne change pas d'un pixel. Rien ne touche aux barres.
// ============================================================
export const DUNKEL_CSS = `
/* 12.11.2026 · M2.reste-partiel — HOTFIX SOMBRE, STYLES EN LIGNE (m2/hotfix-dark-inline-1112). Quatre jetons
   SOMBRES SEULEMENT : en clair, le style en ligne retombe sur son repli var(--…, ancienne couleur), donc
   aucun pixel ne bouge. Hors impression : le bloc print de styles.js remet le clair, ces jetons ne le
   défont pas. Valeurs = jetons sombres existants (--st-warn-fl/--st-warn ; --akzent-weich/--akzent-tx).
   Utilisés : LeitstandAnfragen (notes kf-abl), App.jsx (wchip des jours fériés). Banc : m2-hotfix-dark-1112. */
@media not print{[data-theme=dark]{--kf-hinweis-fl:#2E2213;--kf-hinweis-tx:#D9A05B;--feiertag-fl:#26221A;--feiertag-tx:#D4BC85}}
[data-theme=dark] .jd-g-tun,[data-theme=dark] .ef-btn-stark,[data-theme=dark] .pa2-btn-stark{background:var(--akzent);border-color:var(--akzent);color:var(--akzent-tinte)}
[data-theme=dark] .jd-g-tun:hover,[data-theme=dark] .ef-btn-stark:hover:not(:disabled){background:var(--akzent);border-color:var(--akzent);opacity:.9}
[data-theme=dark] .wchip.red{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
[data-theme=dark] .wchip.blue{background:var(--st-info-fl);color:var(--st-info)}
[data-theme=dark] .wchip{filter:none}
[data-theme=dark] .kf-zahl{background:var(--flaeche-hoch);border-color:var(--linie)}
[data-theme=dark] .kf-zahl b{color:var(--tinte)}
[data-theme=dark] .kf-zahl b.green{color:var(--st-ok)}
[data-theme=dark] .kf-zahl b.red{color:var(--st-gefahr)}
[data-theme=dark] .kf-abl{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
[data-theme=dark] .totrow2 td{background:var(--flaeche-hoch);color:var(--tinte)}
[data-theme=dark] .drow.warn{background:var(--st-warn-fl)}
[data-theme=dark] .st-big.g{background:var(--st-ok-fl);color:var(--st-ok)}
[data-theme=dark] .st-big.a{background:var(--st-warn-fl);color:var(--st-warn)}
[data-theme=dark] .st-big.r{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
[data-theme=dark] .st-big.n{background:var(--st-neutral-fl);color:var(--st-neutral)}
[data-theme=dark] .conf-pill{background:var(--flaeche-hoch);border-color:var(--linie);color:var(--tinte)}
[data-theme=dark] .td-seg button.on{background:var(--akzent);color:var(--akzent-tinte)}
[data-theme=dark] .dok-regeln summary,[data-theme=dark] .vlf-korrektur{color:var(--tinte)}
[data-theme=dark] .dok-hinweis,[data-theme=dark] .lnp-uebergang{background:var(--flaeche-hoch);color:var(--tx-body)}
[data-theme=dark] .wax-phone{background:var(--flaeche-tief)}
[data-theme=dark] .wax-bubble{background:var(--st-ok-fl);color:var(--tinte)}
[data-theme=dark] .msgs-list>.inp.msearch{background:var(--flaeche-tief);color:var(--tinte)}
[data-theme=dark] .pa2-tag-konflikt,[data-theme=dark] .stk .st-rot,[data-theme=dark] td.st-rot,[data-theme=dark] .kos-zuord .neg{color:var(--st-gefahr)}
[data-theme=dark] .wm-mat,[data-theme=dark] .wm-mat span{color:var(--tx-muted)}
[data-theme=dark] .geld-banner{background:var(--flaeche);color:var(--tx-body);border-color:var(--linie)}
[data-theme=dark] .geld-banner .fns,[data-theme=dark] .geld-banner b{color:var(--tinte)}
[data-theme=dark] .linkbtn.del{color:var(--st-gefahr)}
[data-theme=dark] td.r>b,[data-theme=dark] .drow>b,[data-theme=dark] .lnp-zahl,[data-theme=dark] .lnp-zahl b{color:var(--tinte)}
[data-theme=dark] .sec-b>.fns,[data-theme=dark] .antrag-btns>.fns{color:var(--tx-muted)}
[data-theme=dark] .rowbtns>.btn-ghost{color:var(--tinte)}
[data-theme=dark] .bt{background:var(--flaeche-tief)}
[data-theme=dark] .wchip:not(.gold):not(.red):not(.amber):not(.green):not(.blue):not(.slate){background:var(--flaeche-hoch);color:var(--tinte)}
`;
