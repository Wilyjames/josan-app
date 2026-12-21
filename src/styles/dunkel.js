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
   aucun pixel ne bouge. Hors impression (@media screen, pas « not print » : charte4b lit tout @media « …print… » comme le retour d impression) : le bloc print de styles.js remet le clair, ces jetons ne le
   défont pas. Valeurs = jetons sombres existants (--st-warn-fl/--st-warn ; --akzent-weich/--akzent-tx).
   Utilisés : LeitstandAnfragen (notes kf-abl), App.jsx (wchip des jours fériés). Banc : m2-hotfix-dark-1112. */
@media screen{[data-theme=dark]{--kf-hinweis-fl:#2E2213;--kf-hinweis-tx:#D9A05B;--feiertag-fl:#26221A;--feiertag-tx:#D4BC85}}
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
/* 12.11.2026 · HOTFIX DU PROPRIÉTAIRE « le darkmode est à corriger » — LE RESTE (LnPostfach : lot smart-f4).
   Audit statique de la feuille complète (prod 34) : surfaces restées à la palette CLAIRE en dur sous un texte qui suit
   le thème (clair sur clair), et textes SOMBRES en dur sur une surface du thème (sombre sur sombre). Même remède qu'au
   03.11 : sous [data-theme=dark] seulement, des jetons seulement. Banc : styles/__tests__/m2-hotfix-dark-reste. .wm-tag-knopf (et .we) : corrigé au 35 (fond, texte, bord en jetons), pas ici.
   LnPostfach, LnwBearbeiten (.lnwb*), .ln-abl et .lnwv-* : bloc de smart-f4 (hotfix-dark-lnpostfach), pas ici. */
[data-theme=dark] .hinweis-row,[data-theme=dark] .addr-row,[data-theme=dark] .kmauto,[data-theme=dark] .wm-fn,[data-theme=dark] .stk .st-warnhint,[data-theme=dark] .pj-warn,[data-theme=dark] .kauf-info:hover,[data-theme=dark] .kauf-info:focus-visible,[data-theme=dark] .wm-dup-zurueck,[data-theme=dark] .wm-spur.s-S,[data-theme=dark] .wm-band-tag.wm-zl-deckung,[data-theme=dark] .sd-zahl,[data-theme=dark] .kfs-umweg.miss,[data-theme=dark] .ma-mat-history-row>span.raus{background:var(--st-warn-fl)}
[data-theme=dark] .wax-tag.sent,[data-theme=dark] .wax-sentchip,[data-theme=dark] .conf-badge,[data-theme=dark] .kfs-dot.done i,[data-theme=dark] .rg-vs,[data-theme=dark] .dok-zahl.voll,[data-theme=dark] .wm-spur.s-F,[data-theme=dark] .ma-mat-history-row>span.rein{background:var(--st-ok-fl)}
[data-theme=dark] .mcell.tot,[data-theme=dark] .sumcol,[data-theme=dark] .lm-row:hover td,[data-theme=dark] .kf-ocr.laeuft,[data-theme=dark] button.ki-reset,[data-theme=dark] .mat-pruef-foto,[data-theme=dark] tr.klickbar:hover>td,[data-theme=dark] .dz-vorschau-bild,[data-theme=dark] .dz-vorschau-pdf,[data-theme=dark] .dok-zahl,[data-theme=dark] .dka-frei,[data-theme=dark] .dka-zeile-leer td,[data-theme=dark] .wm-zl-neu{background:var(--flaeche-tief)}
[data-theme=dark] .prog-card,[data-theme=dark] .k2-detail,[data-theme=dark] .wm-band-tag.wm-zl-rund,[data-theme=dark] .ma-mat-card-icon{background:var(--flaeche-hoch)}
[data-theme=dark] .kf-ocr{background:var(--st-info-fl)}
[data-theme=dark] .antr-btns button,[data-theme=dark] .kf-abzug,[data-theme=dark] .ed-in{background:var(--flaeche)}
[data-theme=dark] .mp button{background:var(--flaeche);color:var(--tinte)}
[data-theme=dark] .hinweis-in,[data-theme=dark] .fl-h,[data-theme=dark] .kf-bew-g,[data-theme=dark] .rg-vs b,[data-theme=dark] .kanal-b-von,[data-theme=dark] .prog-v,[data-theme=dark] .ma-mat-handover-info>b,[data-theme=dark] .uk-beendete[open]>summary,[data-theme=dark] .iv-roh,[data-theme=dark] .ckl-akt-btn,[data-theme=dark] .wm-zl-soll,[data-theme=dark] .urlaubsentgelt-wahl>b{color:var(--tinte)}
[data-theme=dark] .dok-abschnitt-h h4,[data-theme=dark] .dok-objekt.e2 h4{color:var(--tx-body)}
[data-theme=dark] .dka-sign-wer{color:var(--tx-muted)}
[data-theme=dark] .verf-day.vx .vd-s,[data-theme=dark] .kf-saldo.neg .kf-saldo-v,[data-theme=dark] .kf-tuev-weg,[data-theme=dark] td.red,[data-theme=dark] td.red b,[data-theme=dark] .kf-pruef-vs.weicht .kf-pruef-mitte,[data-theme=dark] .kf-recap-sum .rot,[data-theme=dark] .kf-recap-sum .rot b,[data-theme=dark] .st-banner-b,[data-theme=dark] .st-banner-b b,[data-theme=dark] .wax-tagst.st-abgelehnt,[data-theme=dark] .kst-verboten,[data-theme=dark] .dup-frage,[data-theme=dark] .ueb-stand.ab{color:var(--st-gefahr)}
[data-theme=dark] .kf-ocr.warn,[data-theme=dark] .kf-pruef-abw,[data-theme=dark] .pj-warn.ueber,[data-theme=dark] .gf-refus,[data-theme=dark] .bei-fehler{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
[data-theme=dark] .rg-man,[data-theme=dark] .dok-blatt table.tbl tfoot td,[data-theme=dark] .wm-kopie{background:var(--st-warn-fl);color:var(--tinte)}
[data-theme=dark] .wm-spur.s-T{background:var(--flaeche-hoch);color:var(--tinte)}
[data-theme=dark] .wa-msg{background:var(--flaeche-tief);color:var(--tx-body)}
[data-theme=dark] .edp-del{color:var(--st-gefahr)}
/* ---- fin HOTFIX DARK (reste) ---- */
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
/* 13.11.2026 · M2.s-secu37 — INVENTAIRE SOMBRE DU TRAIN 37 (scripts/s-secu37/audit-sombre.mjs, banc
   src/__tests__/s-secu37-sombre/). Les plus graves d abord : clair sur clair (C) et sombre sur sombre (D), puis
   les paires à moitié corrigées (fond sombre posé, texte clair-thème resté en dur). Jetons sombres EXISTANTS
   seulement, UNIQUEMENT sous [data-theme=dark] : le thème clair ne bouge pas d un pixel. */
[data-theme=dark] .app-bg{color:var(--tinte)}
[data-theme=dark] .bub,[data-theme=dark] .dka-pdf-seiten,[data-theme=dark] .wm-tag-knopf.we,[data-theme=dark] .lg-div,[data-theme=dark] .chat-schicht-karte.archiv,[data-theme=dark] .wm-inhalt-liste button:hover,[data-theme=dark] .chat-abt-karte.neu,[data-theme=dark] .dup-tag.an,[data-theme=dark] .ueb-posten.an{background:var(--flaeche-hoch);color:var(--tinte)}
[data-theme=dark] .day-sep:before,[data-theme=dark] .day-sep:after{background:var(--linie)}
[data-theme=dark] .wax-tag.off{background:var(--flaeche-hoch);color:var(--tx-muted)}
[data-theme=dark] .lnwv-empf.lnwv-empf-offen,[data-theme=dark] .pj-fuell.warnung,[data-theme=dark] .stk button.ki-reset:hover:not(:disabled),[data-theme=dark] .k2-zwilling:hover,[data-theme=dark] .sd-nachweis .nw-sek-kopf .n{background:var(--akzent-weich);color:var(--akzent-tx)}
[data-theme=dark] .pj-fuell.ueber{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
[data-theme=dark] .pj-fuell.ok{background:var(--st-ok-fl);color:var(--st-ok)}
[data-theme=dark] .vw-archiv>summary:hover,[data-theme=dark] .vw-korb>summary:hover,[data-theme=dark] .lnwv-empf,[data-theme=dark] .stk .st-verdict.neg,[data-theme=dark] .stk .st-verdict.pos,[data-theme=dark] .stk .st-verdict.warn{color:var(--tinte)}
[data-theme=dark] .wm-band-tag.wm-zl-rund{color:var(--lila)}
[data-theme=dark] .chk.kr.on,[data-theme=dark] .inp.ueber,[data-theme=dark] .k2-chk.kr.on,[data-theme=dark] .kf-bew-b.neg,[data-theme=dark] .linkbtn.warn,[data-theme=dark] .neg{color:var(--st-gefahr)}
[data-theme=dark] .ckl-akt-btn{color:var(--akzent-tinte)}
[data-theme=dark] .kf-ocr{color:var(--st-info)}
[data-theme=dark] .wax-sentchip,[data-theme=dark] .wax-tag.sent,[data-theme=dark] .ma-mat-history-row>span.rein,[data-theme=dark] .conf-badge,[data-theme=dark] .dok-zahl.voll,[data-theme=dark] .kfs-dot.done i,[data-theme=dark] .wm-spur.s-F{color:var(--st-ok)}
[data-theme=dark] .kmauto,[data-theme=dark] .pj-warn,[data-theme=dark] .stk .st-warnhint,[data-theme=dark] .wm-spur.s-S,[data-theme=dark] .ma-mat-history-row>span.raus{color:var(--st-warn)}
[data-theme=dark] .sumcol,[data-theme=dark] button.ki-reset{color:var(--akzent-tx)}
[data-theme=dark] .wm-fn,[data-theme=dark] .dok-zahl,[data-theme=dark] .kf-ocr.laeuft{color:var(--tx-muted)}
[data-theme=dark] .stk table.st-rent tfoot tr,[data-theme=dark] .stk .tbl-wrap.ts-karten table.st-rent tfoot td:first-child{background:var(--flaeche-tief);color:var(--tinte)}
[data-theme=dark] .uk-beendete{background:var(--flaeche);color:var(--tinte)}
[data-theme=dark] .wa-card.sent{background:var(--st-ok-fl);color:var(--tinte)}
`;
