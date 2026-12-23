// CSS-BUERO · 23.12.2026 — LES MENUS DU BUREAU, UN SEUL STYLE (ordre du Chef, 13:42 : « tous les menus doivent être retravaillés et
// plus premium » ; mesures : docs/plan-1217/planspiel-direkt-1223/PREMIUM.md sur le bus). Dès 768 : le téléphone garde ses feuilles du bas.
// La forme seulement : aucune fonction, aucun texte, aucune ancre n'est ôté.
//   · ce qui s'ouvre (liste de choix, cloche, fenêtre) : une ligne fine, arrondi 18, une ombre large, 8 sous son bouton ;
//   · une ligne : 44 de haut, choisie = fond doux et coche à droite, jamais une boîte par ligne ;
//   · une fenêtre : un titre clair, le contenu, deux boutons ; plus de bandeau marine, plus de filet d'or ;
//   · mouvement 180 ms, rien avec « Bewegung reduzieren ».
// Les jetons de la maison donnent le clair et le sombre ; --me-* n'existe que pour ne pas répéter les mesures.
const F = ".modal-bg>.modal";
const BAND = '.shell .content>.zentrale:not([data-rf-bande-pleine]):not([data-kompakt]):not([data-anker^="zentrale.tagesbericht"])';
export const REFONTE_MENUES_CSS = `
:root{--me-rund:18px;--me-wahl:var(--flaeche-tief);--me-schatten:0 1px 2px color-mix(in srgb,black 8%,transparent),0 24px 64px -12px color-mix(in srgb,black 34%,transparent);--me-ruhig:.18s cubic-bezier(.2,.8,.2,1)}
[data-theme=dark]{--me-wahl:var(--flaeche-hoch);--me-schatten:0 0 0 1px color-mix(in srgb,black 40%,transparent),0 24px 64px -8px color-mix(in srgb,black 70%,transparent)}
@keyframes me-auf{from{opacity:0;transform:translateY(-6px)}}
@media (min-width:768px){
/* ── 1 · la liste de choix (JosanWahl) ── */
.jw-blatt.jw-blatt{margin:4px 0;padding:8px;border:1px solid var(--linie);border-radius:var(--me-rund);box-shadow:var(--me-schatten);background:var(--flaeche);animation:me-auf var(--me-ruhig);scrollbar-width:thin;scrollbar-color:var(--linie-stark) transparent}
.jw-blatt .jw-zeile{min-height:44px;padding:0 12px;border-radius:12px;font-size:14px;color:var(--tinte);transition:background-color var(--me-ruhig)}
.jw-blatt .jw-zeile.jw-an{font-weight:600;background:var(--me-wahl)}
.jw-blatt .jw-zeile.jw-zeiger:not(:disabled):not(.jw-an){background:color-mix(in srgb,var(--me-wahl) 60%,transparent)}
.jw-blatt .jw-zeile:focus-visible{outline:2px solid var(--fokus);outline-offset:-2px}
.jw-blatt .jw-haken{color:var(--akzent-tx);font-weight:700}
/* ── 2 · la cloche ── */
.nbell-panel.nbell-panel[data-gl2]{border-radius:var(--me-rund);border-color:var(--linie);box-shadow:var(--me-schatten);animation:me-auf var(--me-ruhig)}
.nbell-panel[data-gl2] .nc-head{padding:20px 20px 12px;border-bottom:0;gap:4px 16px}
.nbell-panel[data-gl2] .nc-head b{font-size:18px;font-weight:600;letter-spacing:-.01em}
.nbell-panel[data-gl2] .nc-head .nc-alle{font-size:12.5px;font-weight:600;min-height:32px}
.nbell-panel[data-gl2] .nc-close{width:36px;height:36px;border:0;border-radius:12px;background:var(--flaeche-tief)}
.nbell-panel[data-gl2] .nc-filter{gap:4px;margin:0 20px 16px;padding:4px;border:0;border-radius:12px;background:var(--flaeche-tief)}
.nbell-panel[data-gl2] .nc-filter button,[data-theme=dark] .nbell-panel[data-gl2] .nc-filter button{flex:1 1 0;min-height:36px;padding:0 8px;border:0;border-radius:8px;background:transparent;color:var(--tx-muted);font-size:13px;font-weight:600}
.nbell-panel[data-gl2] .nc-filter button.on,[data-theme=dark] .nbell-panel[data-gl2] .nc-filter button.on{background:var(--flaeche);color:var(--tinte);box-shadow:var(--sh-1)}
[data-theme=dark] .nbell-panel[data-gl2] .nc-filter button.on{background:var(--flaeche-hoch)}
.nbell-panel[data-gl2]>.ncenter>.nc-body{padding:0 20px 20px;background:transparent}
.nbell-panel[data-gl2] .nc-naechste{margin:0 0 8px;padding:12px 16px;border:0;border-radius:12px;background:var(--akzent-weich);box-shadow:none}
.nbell-panel[data-gl2] :is(.nc-naechste b,.nc-sec){font-size:12.5px;font-weight:600;letter-spacing:0;text-transform:none}
.nbell-panel[data-gl2] .nc-naechste span{font-size:15px;font-weight:600}
.nbell-panel[data-gl2] .nc-sec{padding:12px 0 4px}
.nbell-panel[data-gl2] .nc-item,[data-theme=dark] .nbell-panel[data-gl2] .nc-item,.nbell-panel[data-gl2] .nc-item:is(:hover,:focus-visible){margin:0;padding:16px 0;border:0;border-top:1px solid var(--linie-weich);border-radius:0;background:transparent;box-shadow:none}
.nbell-panel[data-gl2] .nc-sec+.nc-item{border-top:0}
.nbell-panel[data-gl2] .nc-item:focus-visible{outline:2px solid var(--fokus);outline-offset:-2px;border-radius:8px}
.nbell-panel[data-gl2] .nc-t{font-size:15px;font-weight:600}
.nbell-panel[data-gl2] .nc-x{font-size:14px}
.nbell-panel[data-gl2] .nc-akt{border-radius:12px;font-weight:600}
/* ── 3 · les fenêtres : même tête partout, claire ── */
.modal-bg{background:color-mix(in srgb,black 50%,transparent);backdrop-filter:blur(6px)}
${F}{border:1px solid var(--linie);border-radius:var(--me-rund);background:var(--flaeche);box-shadow:var(--me-schatten)}
${F}>.modal-h{background:transparent;color:var(--tinte);padding:20px 24px 12px;overflow:visible;font-size:18px}
${F}>.modal-h::before,${F}>.modal-h::after{display:none}
${F}>.modal-h :is(b,h3){font-size:18px;font-weight:600;letter-spacing:-.01em;line-height:1.3;color:var(--tinte)}
${F}>.modal-h .antrag-ic{width:36px;height:36px;border-radius:12px;font-size:16px;box-shadow:none}
${F}>.modal-h .m-x{width:36px;height:36px;border-radius:12px;color:var(--tx-muted);font-size:20px}
${F}>.modal-h .m-x:hover{background:var(--me-wahl);color:var(--tinte)}
${F}>.modal-b{padding-left:24px;padding-right:24px}
${F}>.m-actions,[data-theme=dark] ${F}>.m-actions{margin-top:24px;padding:16px 24px;border-top:1px solid var(--linie-weich);background:transparent}
${F} table button{white-space:nowrap}
/* ── 4 · la recherche dans toute l'app : une liste, plus des boîtes ── */
.modal.suche-modal>.suche-feld{width:calc(100% - 48px);min-height:48px;margin:4px 24px 0;font-size:15px}
.modal.suche-modal>:is(.suche-hinweis,.suche-leer){margin:8px 24px 0;padding:0;border:0;background:transparent;color:var(--tx-muted);font-size:12.5px}
.modal.suche-modal>.suche-merk{margin:16px 24px 0;gap:0}
.modal.suche-modal>.suche-treffer{margin:12px 24px 24px}
.modal.suche-modal>.suche-merk:last-child{margin-bottom:24px}
.modal.suche-modal>.suche-josan{width:calc(100% - 48px);margin:12px 24px 0}
.modal.suche-modal .suche-merk-kopf{padding:0 0 4px;font-size:12.5px;font-weight:600;letter-spacing:0;text-transform:none}
.modal.suche-modal .suche-zeile.suche-zeile.suche-zeile{padding:8px 12px;border:1px solid var(--flaeche);border-radius:var(--r-m);background:var(--flaeche);box-shadow:none;transform:none;outline-offset:-2px}
.modal.suche-modal .suche-zeile.suche-zeile.suche-zeile:hover:not(:disabled):not(.suche-zeile-aktiv){background:var(--me-wahl)}
.modal.suche-modal .suche-zeile.suche-zeile.suche-zeile.suche-zeile-aktiv{outline:0;border-color:var(--fokus);background:var(--akzent-weich)}
.modal.suche-modal .suche-zeile.suche-zeile>.suche-ic{width:28px;height:28px;border:0;background:transparent;box-shadow:none;font-size:18px;display:inline-flex;align-items:center;justify-content:center;line-height:1}
.modal.suche-modal .suche-zeile .suche-pfeil{color:var(--tx-muted)}
/* ── 5 · la visite guidée et les petites confirmations suivent l'arrondi ── */
.frage-bg>.modal{border-radius:var(--me-rund)}
/* ── 6 · les onglets d'un module (bande marine) : des mots, et un trait d'or sous celui qui est ouvert ; plus de pilule cerclée ── */
${BAND} .zentrale-glieder{gap:4px}
${BAND} .zentrale-glied.zentrale-glied{position:relative;height:40px;min-height:40px;padding:0 12px;border:0;border-radius:12px;background:transparent;box-shadow:none;transition:background-color var(--me-ruhig),color var(--me-ruhig)}
${BAND} .zentrale-glied .zentrale-glied-t{font-size:13.5px;font-weight:500;color:var(--nacht-dunst)}
${BAND} .zentrale-glied:hover{background:color-mix(in srgb,var(--nacht-elfenbein) 7%,transparent)}
${BAND} .zentrale-glied:hover .zentrale-glied-t{color:var(--nacht-elfenbein)}
${BAND} .zentrale-glied.zentrale-glied.an{background:color-mix(in srgb,var(--nacht-elfenbein) 7%,transparent)}
${BAND} .zentrale-glied.an .zentrale-glied-t{font-weight:600;color:var(--nacht-elfenbein)}
${BAND} .zentrale-glied.an::after{content:"";position:absolute;left:12px;right:12px;bottom:2px;height:2px;border-radius:2px;background:var(--nacht-gold)}
/* ── 7 · les gestes de la barre du haut : des signes, plus huit cadres côte à côte ; le fond vient au survol ── */
.shell .main>.mainbar .mainbar-tools.mainbar-tools :is(.mbt,.nbell,.tut-anstoss):not(:focus-visible){border-color:transparent;outline-color:transparent;border-radius:12px;background:transparent;box-shadow:none;transition:background-color var(--me-ruhig),color var(--me-ruhig)}
.shell .main>.mainbar .mainbar-tools.mainbar-tools :is(.mbt,.nbell,.tut-anstoss):not(:focus-visible):hover{background:var(--me-wahl);color:var(--tinte);transform:none}
.shell .main>.mainbar .mainbar-tools.mainbar-tools{gap:4px}
/* ── 8 · la barre de gauche : des lignes calmes, l'entrée ouverte sur un fond doux et un trait fin ── */
.side .side-nav.side-nav .side-grp-items>button,.side .side-nav.side-nav .nav-fav-zeile>button:first-child{border-radius:12px;transition:background-color var(--me-ruhig),color var(--me-ruhig)}
.side .side-nav.side-nav .side-grp-items>button:not(.on):hover{background:color-mix(in srgb,var(--nacht-elfenbein) 6%,transparent)}
.side .side-suche.side-suche{height:44px;border-radius:12px}
.side .side-nav .mvs-grp .av{background:var(--nacht-gold);color:var(--rf-nacht);font-weight:700}
.side .side-nav.side-nav .side-grp.nav-fav>.side-grp-h.nav-fav-kopf{opacity:.92}
.side .side-nav.side-nav .nav-fav-zeile>button:first-child>span:last-child{white-space:normal;line-height:1.25}
/* ── 9 · dans une fenêtre : un bouton long passe à la ligne entier, une date se met sous son libellé comme les autres champs ── */
.frage-box>.m-actions{flex-wrap:wrap}
/* les deux grandes fenêtres du Zwilling : le voile prenait la couleur du texte, donc clair en sombre (leurs sources sont figées par des tests) */
:is(.zvr-ueber,.zrg-ueber).tb-modul.tb-modul[data-design]:not([data-seite]){background:color-mix(in srgb,black 45%,transparent)}
.zvr-ueber .zvr-chip.zvr-chip small{opacity:.9}
.frage-box>.m-actions>button{flex:0 1 auto}
.modal-bg>.modal label.lbl>.datum-feld{display:flex;width:100%;margin-top:4px}
.side .side-foot.side-foot :is(.lang-sel,.side-out).lang-sel,.side .side-foot.side-foot .side-out.side-out{border-radius:12px}
/* « Erlauben », « Fragen » hors de la page de Josan : en sombre le bouton principal était blanc, partout ailleurs il est doré */
[data-theme=dark] .ja .ja-btn-stark:not(:disabled),[data-theme=dark] .ja-zustimmung .ja-btn-stark{border-color:var(--nacht-gold);background:var(--nacht-gold);color:var(--rf-nacht)}
/* ── 10 · ce qui ferme la page (bande du Zwilling, pilotage, Josan) attend qu'elle soit posée, puis paraît : avant, il se montrait en haut et se faisait pousser ── */
.shell .content>:is([data-anker="zwilling.modul-band"],[data-anker="josan-band-ende"],[data-anker^="t45-"]){animation:me-spaet .2s ease-out .7s backwards}
}
@keyframes me-spaet{from{visibility:hidden;opacity:0}}
@media (prefers-reduced-motion:reduce){.jw-blatt.jw-blatt,.nbell-panel.nbell-panel[data-gl2]{animation:none}}
`;
