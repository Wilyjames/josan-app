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
/* HOTFIX 12.11.2026 (M2) — Leistungsnachweis-Postfach (Wortlaut 266) et écrans LN : le panneau .lnp et .lnwb gardaient
   le crème C.paper, les avis et refus leur fond clair ; onglets, compteurs et aides illisibles. Banc : hotfix-dark-lnpostfach-1112. */
[data-theme=dark] .lnp{background:var(--flaeche);border-color:var(--linie)}
[data-theme=dark] .lnp-klein{background:transparent}
[data-theme=dark] .lnp-pruefen,[data-theme=dark] .lnp-v-pdf{background:var(--flaeche-hoch);border-color:var(--linie);color:var(--tx-body)}
[data-theme=dark] .lnp-label,[data-theme=dark] .lnp-aufgabe,[data-theme=dark] .lnp-referenz{color:var(--tx-muted)}
[data-theme=dark] .lnp-referenz{border-color:var(--linie)}
[data-theme=dark] .lnp-warn,[data-theme=dark] .lnwv-warn{background:var(--st-warn-fl);color:var(--st-warn)}
[data-theme=dark] .lnp-refus,[data-theme=dark] .ln-abl,[data-theme=dark] .lnwb-refus{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
[data-theme=dark] .lnwb{background:var(--flaeche);border-color:var(--linie)}
[data-theme=dark] .lnwb-tab{background:var(--flaeche-hoch);border-color:var(--linie)}
[data-theme=dark] .lnwb-zeile{border-top-color:var(--linie)}
[data-theme=dark] .lnwb-zeile-leer{background:var(--flaeche-tief)}
[data-theme=dark] .lnwb-kopf h4,[data-theme=dark] .lnwb-gruppe h5,[data-theme=dark] .lnwb-tab>summary{color:var(--tinte)}
[data-theme=dark] .lnwb-hinweis,[data-theme=dark] .lnwb-leer,[data-theme=dark] .lnwb-label,[data-theme=dark] .lnwb-grund{color:var(--tx-muted)}
[data-theme=dark] .lnwb-warn{color:var(--st-warn)}
`;
