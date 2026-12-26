// 24.12.2026 — le geste final d'une feuille reste visible, au téléphone et au bureau. Entre dans la feuille commune par listenBox1224.js.
export const BLATT_FUSS_1224_CSS = `/* 24.12 (CSS-TELEFON, demandé par COORD4) : le geste final d'une feuille reste visible. Au Übergabeprotokoll, « verbindlich unterschreiben » était à 4 423 px pour un écran de 844 (2 839 au bureau), sans rien pour le dire.
   La rangée des gestes, dernière du corps, colle au bas de la feuille ; l'ombre pleine couvre l'air du bas, le trait dit que la feuille continue dessous. */
@media screen{.modal-bg{--bf:var(--tp-flaeche,var(--flaeche))}
 .modal-bg>.modal>:not(.modal-h) :is(.m-actions,.btn-row,.kf-lt-akt):last-child:has(>.btn-prim),.modal-bg>.modal>.m-actions.m-actions,.modal-bg>.modal>.modal-b>.btn-prim:is(:last-child,.dup-bogen>*){position:sticky;bottom:0;z-index:4}
 .modal-bg>.modal>:not(.modal-h) :is(.m-actions,.btn-row,.kf-lt-akt):last-child:has(>.btn-prim){background:var(--bf);border-top:1px solid var(--linie-weich);padding-block:var(--sp-3);box-shadow:0 1.5rem 0 var(--bf)}
 .modal-bg>.modal>.modal-b>.btn-prim:is(:last-child,.dup-bogen>*){box-shadow:0 0 0 .5rem var(--bf),0 1.5rem 0 .5rem var(--bf)}
 .modal-bg>.modal>.m-actions.m-actions{background:var(--bf)}
 .modal-bg.frage-bg>.modal.frage-box>.m-actions.m-actions{background:var(--bf);margin-top:var(--sp-3);padding-block:var(--sp-3) 0;box-shadow:0 2.5rem 0 var(--bf)}   /* A6 : eine lange Frage (Jahreswechsel) lief durch die Knöpfe hindurch */
 /* 26.12. : der Fokusrahmen eines Feldes in einer Rückfrage war links und rechts abgeschnitten (der Text rollt für sich, ohne Rand) ; und die Knopfreihe hatte eine andere Farbe als das Blatt */
 .modal-bg.frage-bg>.modal.frage-box{background:var(--bf)}
 .modal-bg.frage-bg>.modal.frage-box>.frage-b.frage-b{margin-inline:-.375rem;padding-inline:.375rem;padding-bottom:.375rem}
 /* Kontrollbogen : seulement tant que rien ne suit la rangée ; un bogen déjà rangé s'affiche dessous, et elle ne doit pas le couvrir */
 .phc-voile>.phc-panel>.kvb>.kvb-akt[data-anker="kontrolle.aktionen"]:last-child{position:sticky;bottom:calc((var(--voile-luft,0px) + var(--sicher-unten))*-1);z-index:2;background:var(--flaeche);padding-bottom:calc(var(--sp-3) + var(--sicher-unten))}
}
/* au bureau, la feuille entière défile, sans air en bas : le bouton seul garde le sien */
@media screen and (min-width:621px){.modal-bg>.modal>.modal-b>.btn-prim:is(:last-child,.dup-bogen>*){bottom:var(--sp-4)}}
@media screen and (max-width:620px){.modal-bg>.modal>:not(.modal-h) :is(.m-actions,.btn-row,.kf-lt-akt):last-child:has(>.btn-prim){padding-bottom:0}}`;
