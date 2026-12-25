// 08.11.2026 · KOMM-DESIGN-2/3 — la feuille Team de Proprietaire (coord/uebergabe, maquettes/palette-team/files/team-komponenten.css,
// fichier principal, sans dégradés). Tout sous .teamapp. FABRIQUÉ par scripts/maquette/team-sans-important.mjs (voie 1b de A) :
// 401 déclarations à priorité forcée réémises en règles jumelles renforcées (.teamapp ×11). Ne pas éditer à la main.
export const TEAM_CSS = `/* ============================================================
   Team · Komponenten (Modul Kommunikation → Team)
   Quelle: Team-Ansicht der Maquette « Josan Kommunikation » (anonymisierte Prod-Daten).
   Alles hängt an .teamapp. Farben nur über Jetons der Maison (var(--…)) oder
   color-mix zwischen Jetons ; neue Team-Jetons in team-tokens.js (alle aus C).
   Schriftgrößen auf FS_SKALA (--fs-*), 700 → --fw-stark, 600/650 → --fw-text.
   Verläufe stehen NICHT hier, sondern in team-komponenten-optional.css (Freigabe B).
   ============================================================ */
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .host{display:none}
.teamapp *{scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--tm-nacht) 22%,transparent) transparent}
.teamapp *::-webkit-scrollbar{width:var(--sp-2);height:var(--sp-2)}
.teamapp *::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--tm-nacht) 22%,transparent);border-radius:var(--sp-2)}
.teamapp *::-webkit-scrollbar-button{display:none}
.teamapp{--f:var(--jf);--head:var(--grund);--sel:var(--akzent-weich);--rail:var(--grund)}
.teamapp{font-size:var(--fs-md);background:var(--flaeche-tief)}
.teamapp .lh h1{color:var(--tm-nacht)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .lh h1{font-size:var(--fs-xl);font-weight:var(--fw-stark)}
.teamapp .row .nm{color:var(--tm-nacht)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .row .nm{font-size:var(--fs-lg);font-weight:var(--fw-text)}
.teamapp .row .pv,.teamapp .row .sub,.teamapp .row small{font-size:var(--fs-sm)}
.teamapp .chead{border-bottom:1px solid var(--tm-wm-linie)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .chead{background:var(--flaeche)}
.teamapp .chead .who b{color:var(--tm-nacht)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .chead .who b{font-size:var(--fs-lg);font-weight:var(--fw-text)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .arch{font-size:var(--fs-lg)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rh{font-size:var(--fs-lg)}
.teamapp .row[aria-current="true"],.teamapp .row.on,.teamapp .row.sel{box-shadow:inset 3px 0 0 var(--akzent)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .row[aria-current="true"], .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .row.on, .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .row.sel{background:var(--akzent-weich)}
.teamapp .m .bub,.teamapp .bubble{font-size:var(--fs-md)}
@media (min-width:0px){
 .teamapp .app{grid-template-columns:clamp(320px,37%,460px) minmax(0,1fr) auto;grid-template-rows:auto minmax(0,1fr)}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .app{display:grid}
 .teamapp .rail{grid-column:1 / -1;grid-row:1;height:52px;scrollbar-width:none;box-shadow:inset 0 1px 0 color-mix(in srgb,var(--tm-auf-nacht) 60%,transparent)}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail{width:auto;display:flex;flex-direction:row;align-items:center;justify-content:flex-start;flex-wrap:nowrap;overflow-x:auto;gap:6px;padding:0 20px;background:var(--grund);border:0;border-bottom:1px solid var(--linie)}
 .teamapp .rail::-webkit-scrollbar{display:none}
 .teamapp .rail .rsep{flex:none}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rsep{display:block;width:1px;height:22px;background:var(--linie-stark);margin:0 6px}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .sp{display:block;flex:1 1 auto}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb{width:auto;flex:0 0 auto;height:34px;flex-direction:row;align-items:center;gap:7px;padding:0 var(--sp-4) 0 10px;border-radius:999px;background:transparent;color:var(--tm-nacht)}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb:hover{background:var(--tm-wm-linie)}
 .teamapp .rail .rb .rpill{color:color-mix(in srgb,var(--lila-fl) 20%,var(--tm-tinte2))}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb .rpill{width:var(--sp-5);height:var(--sp-5);background:transparent;border-radius:0}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb svg.ro{width:18px;height:18px}
 .teamapp .rail .rb .lb{white-space:nowrap}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb .lb{font-size:var(--fs-md);font-weight:var(--fw-text);color:var(--tm-nacht)}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb .rpill{position:relative}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb .c{position:absolute;top:-7px;right:-9px;left:auto;min-width:17px;height:17px;padding:0 var(--sp-1);border:2px solid var(--grund);border-radius:999px;background:color-mix(in srgb,var(--akzent) 55%,var(--st-warn));color:var(--tm-auf-nacht);font-size:var(--fs-xxs);line-height:13px}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb .c[data-r]{background:var(--st-gefahr);color:var(--tm-auf-nacht)}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb[aria-current="true"]{background:var(--tm-nacht)}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb[aria-current="true"] .rpill{color:color-mix(in srgb,var(--akzent) 75%,var(--akzent-weich))}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb[aria-current="true"] .lb{color:var(--tm-auf-nacht)}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb[aria-current="true"] .c{background:var(--akzent);color:var(--tm-nacht);border-color:var(--tm-nacht)}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb.sm{padding:0;width:34px;justify-content:center}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb.me .av{box-shadow:0 0 0 2px var(--grund),0 0 0 3px var(--akzent)}
 .teamapp .left{grid-column:1;grid-row:2}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .left{width:auto}
 .teamapp .chat{grid-column:2;grid-row:2}
 .teamapp .right{grid-column:3;grid-row:2}
 .teamapp .lh{min-height:56px}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .lh h1{font-size:var(--fs-xs);font-weight:var(--fw-stark);letter-spacing:.12em;text-transform:uppercase;color:var(--tx-muted)}
 .teamapp .chead{min-height:56px}
}
.teamapp .left{background:var(--flaeche)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .lh h1{font-size:var(--fs-2xl);letter-spacing:-.02em}
.teamapp .banner{color:var(--tm-nacht)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .banner{background:var(--tm-sand-fl);border:1px solid color-mix(in srgb,var(--akzent-weich) 30%,var(--tm-sand));border-radius:14px}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .banner .bi{background:var(--tm-nacht);color:color-mix(in srgb,var(--akzent) 75%,var(--akzent-weich));box-shadow:none}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .banner a, .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .banner b{color:color-mix(in srgb,var(--akzent-tx) 30%,var(--st-warn))}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .chip{height:30px;font-size:var(--fs-md);background:var(--grund);color:color-mix(in srgb,var(--lila-fl) 20%,var(--tm-tinte2));box-shadow:none}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .chip:hover{background:var(--tm-wm-linie)}
.teamapp .chip[aria-pressed="true"]{font-weight:var(--fw-text)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .chip[aria-pressed="true"]{background:var(--tm-nacht);color:var(--tm-auf-nacht);box-shadow:none}
.teamapp .row{transition:background .15s}
.teamapp .row:hover{background:var(--grund)}
.teamapp .row .av{box-shadow:0 2px 6px -2px color-mix(in srgb,var(--tm-nacht) 35%,transparent)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .chead .av{box-shadow:0 0 0 2px var(--flaeche),0 0 0 3.5px var(--akzent)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .pinbar{background:var(--grund);border-bottom:1px solid var(--tm-wm-linie)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .pinbar svg{color:color-mix(in srgb,var(--akzent) 55%,var(--st-warn))}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .msgs{background-image:color-mix(in srgb,var(--akzent) 10%,transparent),color-mix(in srgb,color-mix(in srgb,var(--st-info) 80%,var(--lila)) 6%,transparent);background-color:var(--grund);background-size:auto}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .bub{border-radius:var(--sp-3);box-shadow:0 1px 1px color-mix(in srgb,var(--tm-nacht) 4%,transparent),0 var(--sp-2) 20px -12px color-mix(in srgb,var(--tm-nacht) 28%,transparent)}
.teamapp .m:not(.me) .bub{border:1px solid var(--flaeche-tief)}
.teamapp .m.me .bub{border:1px solid color-mix(in srgb,var(--akzent) 40%,var(--akzent-weich))}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .m.me .bub{background:color-mix(in srgb,var(--akzent) 10%,var(--akzent-weich))}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .types button{box-shadow:inset 0 0 0 1px var(--linie);font-size:var(--fs-sm)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .types button[aria-pressed="true"]{background:var(--tm-nacht);color:var(--tm-auf-nacht);box-shadow:none}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .cbar, .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .inbar, .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .compose{background:var(--grund)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp textarea, .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .cbar input, .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp [contenteditable]{border-radius:var(--sp-3)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .cbar .box{background:color-mix(in srgb,var(--tm-nacht) 4%,transparent)}
@media (max-width:720px),(max-height:520px) and (max-width:1000px){
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .mobnav{display:none}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .app{grid-template-columns:minmax(0,1fr)}
 .teamapp .rail{height:var(--sp-7);-webkit-mask-image:var(--tinte);mask-image:var(--tinte)}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail{display:flex;padding:0 var(--sp-3)}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .sp{display:none}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .left, .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .chat, .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .right{grid-column:1;grid-row:2}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .app[data-view="list"] .chat, .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .app[data-view="thread"] .left{display:none}
}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp{background:var(--grund)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .shell, .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .app{background:var(--grund)}
@media (min-width:721px) and (min-height:521px){
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .app{column-gap:14px;row-gap:0;padding:0 var(--sp-4) var(--sp-4)}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail{background:transparent;border:0;box-shadow:none;padding:0 2px;height:56px;margin:0}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .left, .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .chat{border:1px solid var(--linie);border-radius:18px;overflow:hidden;background:var(--flaeche);box-shadow:0 1px 2px color-mix(in srgb,var(--tm-nacht) 5%,transparent),0 14px 34px -20px color-mix(in srgb,var(--tm-nacht) 30%,transparent)}
 .teamapp .right{margin-left:0}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .right{border-radius:18px;overflow:hidden}
}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb:hover{background:var(--tm-wm-linie)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb .c{border-color:var(--grund)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb.me .av{box-shadow:0 0 0 2px var(--grund),0 0 0 3px var(--akzent)}
.teamapp .lh{border-bottom:1px solid var(--flaeche-tief)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .lh{background:var(--flaeche)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .chead{background:var(--flaeche);border-bottom:1px solid var(--flaeche-tief)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .chead .who small, .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .chead .who span{color:var(--tx-muted)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .pinbar{margin:0;height:42px;border:0;border-bottom:1px solid var(--flaeche-tief);box-shadow:inset 3px 0 0 var(--akzent);border-radius:0;background:var(--tm-sand-fl);font-size:var(--fs-md)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .msgs{background:var(--flaeche);background-image:none}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .bub{background:var(--grund);border:0;box-shadow:none;border-radius:14px;font-size:var(--fs-md);line-height:1.45}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .m.first:not(.me) .bub{border-top-left-radius:var(--sp-1)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .m.me .bub{background:var(--tm-nacht);color:var(--grund);border:0}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .m.first.me .bub{border-top-right-radius:var(--sp-1)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .m.me .bub .meta{color:color-mix(in srgb,var(--tx-body) 10%,var(--nacht-dunst))}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .m.me .bub .meta .read{color:color-mix(in srgb,var(--akzent) 75%,var(--akzent-weich))}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .m.me .bub a{color:color-mix(in srgb,var(--akzent) 75%,var(--akzent-weich))}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .bub::before, .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .bub::after, .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .m .tail{display:none}
.teamapp .m.me .bub :is(.event,.card,.rq,.poll,.todo,.rem){color:var(--tm-nacht)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .cbar, .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .inbar, .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .compose{background:var(--flaeche)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .types{padding-top:10px}
.teamapp .row{border-radius:var(--sp-3);margin:0 var(--sp-2);width:calc(100% - var(--sp-4))}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .row[aria-current="true"], .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .row.on, .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .row.sel{background:var(--akzent-weich);box-shadow:none}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .banner{margin-left:var(--sp-3);margin-right:var(--sp-3)}
@media (min-width:721px) and (min-height:521px){
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail{height:auto;margin:var(--sp-3) 0 var(--sp-3);padding:5px;gap:2px;background:var(--flaeche);border:1px solid var(--linie);border-radius:14px;box-shadow:0 1px 2px color-mix(in srgb,var(--tm-nacht) 5%,transparent),0 10px 26px -20px color-mix(in srgb,var(--tm-nacht) 35%,transparent);-webkit-mask-image:none;mask-image:none}
}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb{height:36px;padding:0 var(--sp-3) 0 10px;border-radius:10px;gap:var(--sp-2)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb:hover{background:var(--grund)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb .rpill{width:20px;height:20px;position:static;color:var(--tx-muted)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb svg.ro{width:18px;height:18px}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb .lb{font-size:var(--fs-md);font-weight:var(--fw-text);color:color-mix(in srgb,var(--fokus) 5%,var(--tm-nacht2))}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb .c{position:static;min-width:20px;height:20px;padding:0 6px;border:0;border-radius:999px;background:color-mix(in srgb,var(--akzent-weich) 70%,var(--tm-sand));color:color-mix(in srgb,var(--tinte) 15%,var(--st-warn));font-size:var(--fs-xs);font-weight:var(--fw-stark);line-height:20px;display:inline-grid;place-items:center;box-shadow:none}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb .c.k{background:color-mix(in srgb,var(--flaeche) 75%,var(--nacht-dunst));color:color-mix(in srgb,var(--fokus) 5%,var(--tm-nacht2))}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb .c[data-r]{background:var(--st-gefahr);color:var(--tm-auf-nacht)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb[aria-current="true"]{background:var(--tm-nacht);box-shadow:0 6px 14px -8px color-mix(in srgb,var(--tm-nacht) 70%,transparent)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb[aria-current="true"] .rpill{color:color-mix(in srgb,var(--akzent) 75%,var(--akzent-weich))}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb[aria-current="true"] .lb{color:var(--tm-auf-nacht)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb[aria-current="true"] .c{background:var(--akzent);color:var(--tm-nacht)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rsep{height:20px;margin:0 6px;background:var(--linie)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb.sm{width:36px;padding:0;justify-content:center}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb.me .av{box-shadow:0 0 0 2px var(--flaeche),0 0 0 3px var(--akzent)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .lh{min-height:58px;padding-left:20px}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .lh h1{font-size:var(--fs-sm);font-weight:var(--fw-stark);letter-spacing:.12em;text-transform:uppercase;color:var(--tm-nacht)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .lh button, .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .chead button{color:color-mix(in srgb,var(--lila-fl) 20%,var(--tm-tinte2))}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .chead .av{box-shadow:none;filter:none;opacity:1}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .chead{padding-left:18px}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .pinbar{position:relative;z-index:4;box-shadow:inset 3px 0 0 var(--akzent),0 var(--sp-2) 14px -12px color-mix(in srgb,var(--tm-nacht) 35%,transparent)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .msgs{padding-top:18px}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .daypill{background:var(--grund);box-shadow:none;border-radius:999px;font-size:var(--fs-xxs);font-weight:var(--fw-stark);letter-spacing:.12em;color:var(--tx-muted);padding:5px var(--sp-3)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .row{height:68px;gap:var(--sp-3);padding-left:10px}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .row .body{border-bottom:0}
.teamapp .row+.row{box-shadow:0 -1px 0 var(--flaeche-tief)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .row .av{--s:var(--tap)}
.teamapp .row .tm{color:color-mix(in srgb,var(--tm-nacht3) 15%,var(--tm-blass))}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .row .tm{font-size:var(--fs-xs)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .banner{padding:10px var(--sp-3);gap:var(--sp-3);font-size:var(--fs-md)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .left .srch, .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .left .search{margin:var(--sp-1) var(--sp-3)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .types button{height:30px;border-radius:999px}
.teamapp .cbar{border-top:1px solid var(--flaeche-tief)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .cbar{padding:10px var(--sp-4) var(--sp-3)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .cbar textarea, .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .cbar input, .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .cbar [contenteditable]{background:var(--grund);border:1px solid var(--tm-wm-linie)}
@media (min-width:721px) and (min-height:521px){
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .app{padding:10px 14px 14px;column-gap:var(--sp-3);grid-template-rows:auto minmax(0,1fr)}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail{grid-column:1;grid-row:1;margin:0;height:52px;padding:0 var(--sp-2);gap:2px;background:var(--flaeche);border:1px solid var(--linie);border-bottom:1px solid var(--flaeche-tief);border-radius:18px 18px 0 0;box-shadow:none;-webkit-mask-image:none;mask-image:none}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .left{grid-row:2;border-top:0;border-radius:0 0 18px 18px}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .chat{grid-column:2;grid-row:1 / span 2}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .right{grid-row:1 / span 2}
}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rsep{display:none}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb{height:34px;padding:0 7px;gap:var(--sp-1);border-radius:999px;box-shadow:none}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb .lb{display:none}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb .rpill{color:color-mix(in srgb,var(--lila-fl) 20%,var(--tm-tinte2))}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb .c{min-width:18px;height:18px;line-height:18px;padding:0 5px;font-size:var(--fs-xxs)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb[aria-current="true"]{background:var(--akzent);padding:0 var(--sp-3) 0 10px;box-shadow:none}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb[aria-current="true"] .lb{display:inline;color:var(--tm-nacht);font-weight:var(--fw-text);font-size:var(--fs-md)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb[aria-current="true"] .rpill{color:var(--tm-nacht)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb[aria-current="true"] .c{background:var(--tm-nacht);color:color-mix(in srgb,var(--akzent) 75%,var(--akzent-weich))}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb.sm{width:var(--sp-6);padding:0}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .lh{min-height:var(--tap);padding:0 var(--sp-2) 0 18px;border-bottom:0}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .lh h1{display:block;font-size:var(--fs-lg);font-weight:var(--fw-stark);letter-spacing:-.01em;text-transform:none;color:var(--tm-nacht)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .banner{padding:var(--sp-2) 10px;font-size:var(--fs-sm);line-height:1.35;margin-top:0}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .banner .bi{width:30px;height:30px}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .chip[aria-pressed="true"], .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .types button[aria-pressed="true"]{background:var(--akzent);color:var(--tm-nacht)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .row{height:70px}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .row .nm{font-size:var(--fs-lg)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .row .pv, .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .row .sub, .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .row small{font-size:var(--fs-md)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .row .av{--s:46px}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .bub{font-size:var(--fs-lg);line-height:1.5}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .chead{min-height:54px}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .chead .who b{font-size:var(--fs-lg)}
.teamapp{--rail:var(--grund);--panel:var(--flaeche);--head:var(--grund);--hover:var(--grund);--sel:var(--grund);--line:var(--tm-wm-linie);--ink:var(--tm-nacht);--icon:color-mix(in srgb,var(--lila-fl) 20%,var(--tm-tinte2));--faint:color-mix(in srgb,var(--tm-nacht3) 15%,var(--tm-blass));--green:color-mix(in srgb,var(--akzent) 55%,var(--st-warn));--green-d:color-mix(in srgb,var(--akzent-tx) 30%,var(--st-warn));--badge:color-mix(in srgb,var(--akzent) 55%,var(--st-warn));--green-tint:var(--akzent-weich);--wall:var(--flaeche-tief);--in:var(--flaeche);--out:color-mix(in srgb,var(--akzent) 20%,var(--akzent-weich));--tick:color-mix(in srgb,var(--st-info) 70%,var(--lila-fl));--link:color-mix(in srgb,var(--st-info) 80%,var(--lila));--crit:var(--st-gefahr);--warn:color-mix(in srgb,var(--akzent) 80%,var(--st-gefahr));--yellow:color-mix(in srgb,var(--akzent) 10%,var(--akzent-weich));--shadow:0 1px .5px color-mix(in srgb,var(--tm-nacht) 13%,transparent);--pop:0 2px 5px color-mix(in srgb,var(--tm-nacht) 26%,transparent),0 2px 10px color-mix(in srgb,var(--tm-nacht) 16%,transparent);--f:var(--jf);color-scheme:light}
.teamapp *{box-sizing:border-box}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp [hidden]{display:none}
.teamapp{height:100%}
.teamapp{margin:0;background:var(--linie-stark);color:var(--ink);font:var(--fs-lg)/1.42 var(--jf);-webkit-font-smoothing:antialiased;overflow:hidden}
.teamapp button:where(:not(.anschlaege *)),.teamapp input:where(:not(.anschlaege *)),.teamapp textarea:where(:not(.anschlaege *)),.teamapp select:where(:not(.anschlaege *)){font:inherit;color:inherit}
.teamapp button:where(:not(.anschlaege *)){cursor:pointer;background:none;border:0;padding:0}
.teamapp :focus-visible{outline:2px solid var(--green);outline-offset:1px;border-radius:6px}
.teamapp svg.i{width:var(--sp-5);height:var(--sp-5);fill:currentColor;flex:none}
.teamapp svg.o{fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.teamapp a{color:var(--link)}
.teamapp .shell{height:100%;display:flex;flex-direction:column}
.teamapp .host{height:46px;flex:none;background:var(--panel);border-bottom:1px solid var(--line);display:flex;align-items:center;gap:14px;padding:0 var(--sp-4)}
.teamapp .host b{font-weight:var(--fw-text);font-size:var(--fs-lg);white-space:nowrap}
.teamapp .host nav{display:flex;gap:2px;overflow-x:auto;scrollbar-width:none;min-width:0}
.teamapp .host a{color:var(--tx-muted);text-decoration:none;font-size:var(--fs-md);padding:6px var(--sp-3);border-radius:999px;white-space:nowrap;display:flex;gap:6px;align-items:center}
.teamapp .host a:hover{background:var(--hover);color:var(--ink)}
.teamapp .host a.on{background:var(--green-tint);color:var(--green-d);font-weight:var(--fw-text)}
.teamapp .host .n{min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:var(--badge);color:var(--akzent-tinte);font-size:var(--fs-xs);font-weight:var(--fw-stark);display:inline-grid;place-items:center}
.teamapp .app{flex:1;min-height:0;display:flex;background:var(--panel)}
.teamapp .rail{width:64px;flex:none;background:var(--rail);border-right:1px solid var(--line);display:flex;flex-direction:column;align-items:center;padding:10px 0;gap:6px}
.teamapp .rail .sp{flex:1}
.teamapp .rb{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;color:var(--icon);position:relative}
.teamapp .rb:hover{background:color-mix(in srgb,var(--tm-nacht) 6%,transparent)}
.teamapp .rb[aria-current="true"]{background:color-mix(in srgb,var(--tm-nacht) 10%,transparent);color:var(--ink)}
.teamapp .rb .c{position:absolute;top:0;right:-2px;min-width:18px;height:18px;padding:0 var(--sp-1);border-radius:999px;background:var(--badge);color:var(--akzent-tinte);font-size:var(--fs-xs);font-weight:var(--fw-stark);display:grid;place-items:center;border:2px solid var(--rail)}
.teamapp .rb .d{position:absolute;top:var(--sp-1);right:var(--sp-1);width:10px;height:10px;border-radius:50%;background:var(--badge);border:2px solid var(--rail)}
.teamapp .shake{animation:shake .6s}
@keyframes shake{0%,100%{transform:rotate(0)}20%{transform:rotate(-14deg)}40%{transform:rotate(11deg)}60%{transform:rotate(-7deg)}80%{transform:rotate(4deg)}}
.teamapp .left{width:clamp(320px,30%,440px);flex:none;display:flex;flex-direction:column;border-right:1px solid var(--line);min-height:0;position:relative;background:var(--panel)}
.teamapp .lh{height:64px;flex:none;display:flex;align-items:center;gap:6px;padding:0 10px 0 20px}
.teamapp .lh h1{margin:0;font-size:var(--fs-3xl);font-weight:var(--fw-stark);flex:1;letter-spacing:-.01em}
.teamapp .lh.sub{background:var(--panel);padding-left:var(--sp-3);gap:14px}
.teamapp .lh.sub h1{font-size:var(--fs-2xl);font-weight:500}
.teamapp .ib{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;color:var(--icon);flex:none;position:relative}
.teamapp .ib:hover{background:color-mix(in srgb,var(--tm-nacht) 6%,transparent)}
.teamapp .ib[aria-expanded="true"]{background:color-mix(in srgb,var(--tm-nacht) 10%,transparent)}
.teamapp .banner{display:flex;gap:14px;align-items:center;padding:14px var(--sp-4);background:color-mix(in srgb,var(--st-info) 70%,var(--lila-fl));color:var(--tm-auf-nacht);flex:none}
.teamapp .banner .bi{width:46px;height:46px;border-radius:50%;background:var(--flaeche);color:color-mix(in srgb,var(--st-info) 70%,var(--lila-fl));display:grid;place-items:center;flex:none}
.teamapp .banner .t{flex:1;min-width:0;font-size:var(--fs-lg);line-height:1.3}
.teamapp .banner .t button{display:block;font-size:var(--fs-md);text-decoration:underline;margin-top:2px;color:var(--tm-auf-nacht)}
.teamapp .banner .x{color:var(--tm-auf-nacht);opacity:.85}
.teamapp .search{margin:0 var(--sp-3) 6px;height:36px;border-radius:var(--sp-2);background:var(--head);display:flex;align-items:center;gap:14px;padding:0 var(--sp-3);color:var(--icon);flex:none}
.teamapp .search:focus-within{background:var(--panel);box-shadow:inset 0 0 0 1.5px var(--green)}
.teamapp .search svg{width:20px;height:20px}
.teamapp .search input{flex:1;min-width:0;border:0;outline:0;background:none;height:100%;font-size:var(--fs-lg)}
.teamapp .search input::placeholder{color:var(--tx-muted)}
.teamapp .chips{display:flex;gap:var(--sp-2);padding:var(--sp-1) var(--sp-4) var(--sp-2);overflow-x:auto;scrollbar-width:none;flex:none}
.teamapp .chip{height:var(--sp-6);padding:0 13px;border-radius:999px;background:var(--head);color:var(--tx-muted);font-size:var(--fs-lg);white-space:nowrap}
.teamapp .chip:hover{background:var(--tm-wm-linie)}
.teamapp .chip[aria-pressed="true"]{background:var(--green-tint);color:var(--green-d)}
.teamapp .list{flex:1;min-height:0;overflow-y:auto}
.teamapp .arch{display:flex;align-items:center;gap:22px;height:50px;padding:0 var(--sp-4) 0 28px;width:100%;text-align:left;font-size:var(--fs-lg)}
.teamapp .arch:hover{background:var(--hover)}
.teamapp .arch .grow{flex:1}
.teamapp .arch small{color:var(--green);font-size:var(--fs-sm);font-weight:var(--fw-text)}
.teamapp .row{width:100%;display:flex;align-items:center;gap:14px;height:72px;padding:0 0 0 13px;text-align:left;position:relative}
.teamapp .row:hover{background:var(--hover)}
.teamapp .row[aria-current="true"]{background:var(--sel)}
.teamapp .row .body{flex:1;min-width:0;height:100%;display:flex;flex-direction:column;justify-content:center;gap:2px;border-bottom:1px solid var(--line);padding-right:15px}
.teamapp .row:last-child .body{border-bottom:0}
.teamapp .row .l{display:flex;align-items:center;gap:6px;min-width:0}
.teamapp .row .nm{flex:1;min-width:0;font-size:var(--fs-xl);white-space:nowrap;overflow:hidden;text-overflow:clip}
.teamapp .row .tm{font-size:var(--fs-sm);color:var(--tx-muted);flex:none}
.teamapp .row.unread .tm{color:var(--badge);font-weight:500}
.teamapp .row .pv{flex:1;min-width:0;font-size:var(--fs-lg);color:var(--tx-muted);white-space:nowrap;overflow:hidden;text-overflow:clip;display:block}
.teamapp .row .pv svg{width:18px;height:18px;vertical-align:-4px;margin-right:2px}
.teamapp .row .pv .typ{color:var(--green)}
.teamapp .row .ics{display:flex;gap:var(--sp-1);align-items:center;color:var(--faint);flex:none}
.teamapp .row .ics svg{width:19px;height:19px}
.teamapp .badge{min-width:20px;height:20px;padding:0 6px;border-radius:999px;background:var(--badge);color:var(--akzent-tinte);font-size:var(--fs-sm);font-weight:var(--fw-text);display:grid;place-items:center}
.teamapp .badge.dot{min-width:var(--sp-3);width:var(--sp-3);height:var(--sp-3);padding:0}
.teamapp .badge.mut{background:var(--faint)}
.teamapp .rowmenu{width:var(--sp-5);height:var(--sp-5);display:none;place-items:center;color:var(--faint);margin-right:-4px}
.teamapp .row:hover .rowmenu,.teamapp .row:focus-within .rowmenu{display:grid}
.teamapp .empty-l{padding:40px 30px;text-align:center;color:var(--tx-muted);font-size:var(--fs-lg)}
.teamapp .secl{padding:22px var(--sp-4) 10px 30px;color:var(--green);font-size:var(--fs-lg)}
.teamapp .mobnav{display:none}
.teamapp .av{--s:49px;width:var(--s);height:var(--s);border-radius:50%;display:grid;place-items:center;font-weight:var(--fw-text);font-size:calc(var(--s)*.34);position:relative;flex:none;background:var(--ab,var(--linie));color:var(--af,var(--tm-auf-nacht))}
.teamapp .av.sm{--s:40px}
.teamapp .av.xs{--s:28px}
.teamapp .av.lg{--s:56px}
.teamapp .av.xl{--s:200px;font-size:calc(var(--s)*.32)}
.teamapp .av.grp{background:var(--ab,var(--linie));color:var(--tm-auf-nacht)}
.teamapp .av.grp svg{width:56%;height:56%}
.teamapp .av.ring{box-shadow:0 0 0 2px var(--panel),0 0 0 4.5px var(--badge)}
.teamapp .av.ring.seen{box-shadow:0 0 0 2px var(--panel),0 0 0 4.5px color-mix(in srgb,var(--flaeche-tief) 75%,var(--st-info))}
.teamapp .chat{flex:1;min-width:0;display:flex;flex-direction:column;position:relative;min-height:0;background:var(--wall)}
.teamapp .chead{height:60px;flex:none;display:flex;align-items:center;gap:6px;padding:0 10px 0 var(--sp-4);background:var(--head);position:relative;z-index:4;border-left:1px solid var(--line)}
.teamapp .chead .who{flex:1;min-width:0;display:flex;align-items:center;gap:14px;text-align:left;height:100%}
.teamapp .chead .who b{display:block;font-size:var(--fs-lg);font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:clip}
.teamapp .chead .who small{display:block;font-size:var(--fs-md);color:var(--tx-muted);white-space:nowrap;overflow:hidden;text-overflow:clip}
.teamapp .chead .who small.on{color:var(--tx-muted)}
.teamapp .chead .who small.typ{color:var(--green)}
.teamapp .back{display:none}
.teamapp .pinbar{flex:none;display:flex;gap:var(--sp-3);align-items:center;padding:0 var(--sp-4);height:46px;background:var(--panel);border-bottom:1px solid var(--line);font-size:var(--fs-lg);text-align:left;width:100%;z-index:3;position:relative}
.teamapp .pinbar svg{width:20px;height:20px;color:var(--icon)}
.teamapp .pinbar span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:clip;color:var(--tx-muted)}
.teamapp .msgs{flex:1;min-height:0;overflow-y:auto;padding:var(--sp-3) 7% 10px;display:flex;flex-direction:column;background-color:var(--wallc,var(--wall));background-size:320px 320px}
.teamapp .daypill{align-self:center;margin:10px 0 var(--sp-2);padding:5px var(--sp-3) 6px;border-radius:7.5px;background:var(--panel);box-shadow:var(--shadow);font-size:var(--fs-sm);color:var(--tx-muted);text-transform:uppercase;position:sticky;top:6px;z-index:2}
.teamapp .sys{align-self:center;margin:6px 0 10px;padding:6px var(--sp-3);border-radius:7.5px;background:var(--yellow);color:var(--icon);font-size:var(--fs-sm);text-align:center;max-width:560px;box-shadow:var(--shadow);display:flex;gap:6px;align-items:center}
.teamapp .sys svg{width:14px;height:14px}
.teamapp .unreadbar{align-self:stretch;margin:10px -8% 6px;padding:6px 0;background:color-mix(in srgb,var(--tm-auf-nacht) 35%,transparent);text-align:center}
.teamapp .unreadbar span{display:inline-block;padding:5px var(--sp-3);border-radius:7.5px;background:var(--panel);box-shadow:var(--shadow);font-size:var(--fs-sm);color:var(--icon);text-transform:uppercase}
.teamapp .m{display:flex;position:relative;align-items:center;gap:6px;margin-top:2px}
.teamapp .m.first{margin-top:var(--sp-3)}
.teamapp .m.me{justify-content:flex-end}
.teamapp .m.has-r{margin-bottom:var(--sp-4)}
.teamapp .m.sel .bub{background:color-mix(in srgb,var(--st-info) 10%,var(--st-info-fl))}
.teamapp .bub{position:relative;max-width:min(560px,65%);background:var(--in);border-radius:7.5px;padding:6px 7px var(--sp-2) 9px;box-shadow:var(--shadow);overflow-wrap:break-word;font-size:var(--fs-lg);line-height:19px;min-width:90px}
.teamapp .me .bub{background:var(--out)}
.teamapp .m.first:not(.me) .bub{border-top-left-radius:0}
.teamapp .m.first.me .bub{border-top-right-radius:0}
.teamapp .m.first:not(.me) .bub::before{content:"";position:absolute;left:-8px;top:0;border-top:13px solid var(--in);border-left:var(--sp-2) solid transparent}
.teamapp .m.first.me .bub::before{content:"";position:absolute;right:-8px;top:0;border-top:13px solid var(--out);border-right:var(--sp-2) solid transparent}
.teamapp .bub.urgent{box-shadow:var(--shadow),inset 3px 0 0 var(--crit)}
.teamapp .bub.flash{animation:flash 1.6s}
@keyframes flash{0%,50%{filter:brightness(.88)}100%{filter:none}}
.teamapp .sender{font-size:var(--fs-md);font-weight:500;line-height:22px;display:flex;gap:6px;align-items:baseline}
.teamapp .sender small{color:var(--faint);font-weight:400;font-size:var(--fs-sm)}
.teamapp .fwd{font-size:var(--fs-md);color:var(--tx-muted);font-style:italic;display:flex;gap:var(--sp-1);align-items:center;margin-bottom:2px}
.teamapp .fwd svg{width:var(--sp-4);height:var(--sp-4)}
.teamapp .txt{white-space:pre-wrap}
.teamapp .txt.del{color:var(--tx-muted);font-style:italic;display:inline-flex;gap:5px;align-items:center}
.teamapp .txt.del svg{width:var(--sp-4);height:var(--sp-4)}
.teamapp .mention{color:var(--link)}
.teamapp .meta{float:right;margin:10px 0 -7px 10px;font-size:var(--fs-xs);color:var(--tx-muted);display:inline-flex;gap:3px;align-items:center;line-height:15px;position:relative;top:1px;white-space:nowrap}
.teamapp .meta svg{width:var(--sp-4);height:15px}
.teamapp .meta .read{color:var(--tick)}
.teamapp .meta .star{width:var(--sp-3);height:var(--sp-3)}
.teamapp .chev{position:absolute;top:2px;right:2px;width:28px;height:var(--sp-5);display:none;place-items:center;color:var(--faint);border-radius:0 7px 0 14px;background:var(--in);z-index:2}
.teamapp .me .chev{background:var(--out)}
.teamapp .m:hover .chev,.teamapp .m:focus-within .chev{display:grid}
.teamapp .react-btn{width:30px;height:30px;border-radius:50%;display:none;place-items:center;color:var(--faint);background:color-mix(in srgb,var(--tm-auf-nacht) 65%,transparent);flex:none}
.teamapp .me .react-btn{order:-1}
.teamapp .m:hover .react-btn,.teamapp .m:focus-within .react-btn{display:grid}
.teamapp .react-btn svg{width:20px;height:20px}
.teamapp .label{display:flex;gap:6px;align-items:center;font-size:var(--fs-md);font-weight:var(--fw-text);color:var(--green-d);margin:0 0 3px}
.teamapp .label svg{width:var(--sp-4);height:var(--sp-4)}
.teamapp .label .urg{color:var(--crit)}
.teamapp .label .aud{color:var(--tx-muted);font-weight:400}
.teamapp .quote{display:flex;border-radius:7.5px;background:color-mix(in srgb,var(--tm-nacht) 5%,transparent);margin:-2px -4px 6px -6px;overflow:hidden;text-align:left;width:calc(100% + 10px);font-size:var(--fs-md);line-height:18px}
.teamapp .quote::before{content:"";width:var(--sp-1);flex:none;background:var(--qc,var(--green))}
.teamapp .quote span{padding:5px 10px 7px var(--sp-2);min-width:0}
.teamapp .quote b{display:block;color:var(--qc,var(--green));font-weight:500;font-size:var(--fs-md)}
.teamapp .quote i{display:block;font-style:normal;color:var(--tx-muted);white-space:nowrap;overflow:hidden;text-overflow:clip}
.teamapp .todo{display:flex;gap:10px;align-items:flex-start;cursor:pointer}
.teamapp .todo input{appearance:none;width:20px;height:20px;border-radius:var(--sp-1);border:2px solid var(--faint);margin:0;display:grid;place-items:center;flex:none;cursor:pointer;background:var(--panel)}
.teamapp .todo input:checked{background:var(--green);border-color:var(--green)}
.teamapp .todo input:checked::after{content:"";width:5px;height:10px;border:solid var(--flaeche);border-width:0 2px 2px 0;transform:translateY(-1px) rotate(45deg)}
.teamapp .todo.done .txt{text-decoration:line-through;color:var(--tx-muted)}
.teamapp .subl{font-size:var(--fs-sm);color:var(--tx-muted);margin-top:var(--sp-1);display:flex;flex-wrap:wrap;gap:3px 10px}
.teamapp .subl span{display:inline-flex;gap:var(--sp-1);align-items:center}
.teamapp .subl svg{width:15px;height:15px}
.teamapp .subl .due{color:var(--warn)}
.teamapp .qr{display:flex;flex-direction:column;margin:var(--sp-3) -7px -8px -9px;clear:both}
.teamapp .qr button{height:42px;color:var(--link);font-size:var(--fs-lg);border-top:1px solid color-mix(in srgb,var(--tm-nacht) 8%,transparent);display:flex;gap:var(--sp-2);align-items:center;justify-content:center}
.teamapp .qr button svg{width:18px;height:18px}
.teamapp .qr button:hover{background:color-mix(in srgb,var(--tm-nacht) 3%,transparent)}
.teamapp .answers{margin-top:6px;display:flex;flex-direction:column;gap:3px}
.teamapp .answers div{font-size:var(--fs-md);padding:var(--sp-1) var(--sp-2);border-radius:6px;background:color-mix(in srgb,var(--tm-nacht) 5%,transparent)}
.teamapp .doc{display:flex;gap:10px;align-items:center;padding:10px;border-radius:6px;background:color-mix(in srgb,var(--tm-nacht) 5%,transparent);margin:-3px -4px 2px -6px;min-width:250px}
.teamapp .doc .fi{width:30px;height:38px;border-radius:var(--sp-1);background:color-mix(in srgb,var(--akzent) 15%,var(--st-gefahr));color:var(--tm-auf-nacht);display:grid;place-items:center;font-size:var(--fs-3xs);font-weight:var(--fw-stark);flex:none}
.teamapp .doc .fi.gen{background:color-mix(in srgb,var(--st-info) 70%,var(--tm-wm-we))}
.teamapp .doc span{min-width:0;flex:1}
.teamapp .doc b{display:block;font-weight:400;font-size:var(--fs-lg);white-space:nowrap;overflow:hidden;text-overflow:clip}
.teamapp .doc small{color:var(--tx-muted);font-size:var(--fs-sm)}
.teamapp .doc .dl{width:34px;height:34px;border-radius:50%;border:1.5px solid var(--faint);color:var(--faint);display:grid;place-items:center}
.teamapp .doc .dl svg{width:18px;height:18px}
.teamapp .img{display:block;margin:-3px -4px var(--sp-1) -6px;width:330px;max-width:calc(100% + 10px);aspect-ratio:4/3;border-radius:6px;background:color-mix(in srgb,var(--st-ok) 20%,var(--lila-fl));background-size:cover;background-position:center;position:relative}
.teamapp .img.ph::after{content:"";position:absolute;inset:0;border-radius:6px;background:transparent,transparent}
.teamapp .bub.onlyimg{padding:3px}
.teamapp .bub.onlyimg .img{margin:0;width:330px;max-width:100%}
.teamapp .bub.onlyimg .meta{position:absolute;right:var(--sp-2);bottom:6px;margin:0;color:var(--tm-auf-nacht);text-shadow:0 1px 2px color-mix(in srgb,var(--tinte) 40%,transparent);float:none}
.teamapp .voice{display:flex;gap:10px;align-items:center;min-width:280px;padding:2px 0 var(--sp-3)}
.teamapp .voice .vav{position:relative}
.teamapp .voice .vav svg{position:absolute;right:-4px;bottom:-2px;width:18px;height:18px;color:var(--green)}
.teamapp .me .voice .vav svg{color:var(--tick)}
.teamapp .play{width:34px;height:34px;display:grid;place-items:center;color:var(--icon);flex:none}
.teamapp .play svg{width:30px;height:30px}
.teamapp .wave{display:flex;gap:2px;align-items:center;height:30px;flex:1;min-width:0}
.teamapp .wave i{flex:1;min-width:2px;max-width:3px;border-radius:2px;background:color-mix(in srgb,var(--st-info) 30%,var(--tm-sand-fl))}
.teamapp .wave i.on{background:var(--green)}
.teamapp .me .wave i.on{background:var(--tick)}
.teamapp .vdur{position:absolute;left:107px;bottom:7px;font-size:var(--fs-xs);color:var(--tx-muted)}
.teamapp .me .vdur{left:58px}
.teamapp .poll{min-width:min(290px,100%)}
.teamapp .poll .q{font-weight:var(--fw-text);font-size:var(--fs-lg);margin-bottom:2px}
.teamapp .poll .h{font-size:var(--fs-sm);color:var(--tx-muted);display:flex;gap:6px;align-items:center;margin-bottom:var(--sp-2)}
.teamapp .poll .h svg{width:15px;height:15px}
.teamapp .opt{display:grid;grid-template-columns:22px 1fr auto;gap:var(--sp-1) 10px;align-items:center;width:100%;text-align:left;padding:7px 0}
.teamapp .opt .r{width:20px;height:20px;border-radius:50%;border:2px solid var(--faint);display:grid;place-items:center}
.teamapp .opt.mine .r{background:var(--green);border-color:var(--green)}
.teamapp .opt.mine .r::after{content:"";width:5px;height:9px;border:solid var(--flaeche);border-width:0 2px 2px 0;transform:translateY(-1px) rotate(45deg)}
.teamapp .opt .c{font-size:var(--fs-lg);color:var(--tx-muted)}
.teamapp .opt .bar{grid-column:2/4;height:6px;border-radius:3px;background:color-mix(in srgb,var(--tm-nacht) 8%,transparent);overflow:hidden}
.teamapp .opt .bar i{display:block;height:100%;background:var(--green);border-radius:3px;transition:width .3s}
.teamapp .event{min-width:270px;display:flex;gap:var(--sp-3);align-items:flex-start;padding:var(--sp-1) 2px 2px}
.teamapp .event .cal{width:var(--tap);height:var(--sp-7);border-radius:var(--sp-2);background:var(--panel);box-shadow:inset 0 0 0 1px var(--line);overflow:hidden;flex:none;text-align:center}
.teamapp .event .cal b{display:block;background:var(--crit);color:var(--tm-auf-nacht);font-size:var(--fs-xxs);line-height:var(--sp-4)}
.teamapp .event .cal span{font-size:var(--fs-2xl);font-weight:var(--fw-text);line-height:30px}
.teamapp .event .t b{display:block;font-size:var(--fs-lg);font-weight:var(--fw-text)}
.teamapp .event .t small{color:var(--tx-muted);font-size:var(--fs-md)}
.teamapp .contact{display:flex;gap:var(--sp-3);align-items:center;min-width:250px;padding:var(--sp-1) 2px var(--sp-2)}
.teamapp .contact b{font-weight:500;font-size:var(--fs-lg)}
.teamapp .reacts{position:absolute;bottom:-17px;display:flex;gap:2px;padding:2px 6px;height:26px;align-items:center;border-radius:999px;background:var(--panel);box-shadow:0 1px 3px color-mix(in srgb,var(--tm-nacht) 20%,transparent);font-size:var(--fs-lg);z-index:1}
.teamapp .m:not(.me) .reacts{left:10px}
.teamapp .me .reacts{left:10px}
.teamapp .reacts button{display:inline-flex;gap:3px;align-items:center}
.teamapp .reacts b{font-size:var(--fs-sm);color:var(--tx-muted);font-weight:500}
.teamapp .typing{display:flex;gap:var(--sp-1);align-items:center;margin-top:var(--sp-3);padding:var(--sp-3) 14px;border-radius:7.5px;border-top-left-radius:0;background:var(--in);box-shadow:var(--shadow);align-self:flex-start;position:relative}
.teamapp .typing::before{content:"";position:absolute;left:-8px;top:0;border-top:13px solid var(--in);border-left:var(--sp-2) solid transparent}
.teamapp .typing i{width:7px;height:7px;border-radius:50%;background:var(--faint);animation:bob 1s infinite}
.teamapp .typing i:nth-child(2){animation-delay:.15s}
.teamapp .typing i:nth-child(3){animation-delay:.3s}
@keyframes bob{0%,80%,100%{transform:translateY(0);opacity:.5}40%{transform:translateY(-4px);opacity:1}}
.teamapp .down{position:absolute;right:20px;bottom:76px;width:42px;height:42px;border-radius:50%;background:var(--panel);box-shadow:var(--pop);display:grid;place-items:center;color:var(--icon);z-index:5}
.teamapp .down .badge{position:absolute;top:-6px;right:-4px}
.teamapp .welcome{margin:auto;display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;max-width:420px;color:var(--tx-muted)}
.teamapp .welcome b{font-size:var(--fs-2xl);color:var(--ink);font-weight:400}
.teamapp .comp{flex:none;position:relative;background:var(--head);display:flex;flex-direction:column;z-index:4}
.teamapp .cbar{display:flex;align-items:center;gap:var(--sp-3);padding:10px var(--sp-4) 6px 22px;font-size:var(--fs-md);min-width:0;background:var(--head)}
.teamapp .cbar .box{flex:1;min-width:0;display:flex;border-radius:7.5px;background:color-mix(in srgb,var(--tm-nacht) 5%,transparent);overflow:hidden}
.teamapp .cbar .box::before{content:"";width:var(--sp-1);flex:none;background:var(--qc,var(--green))}
.teamapp .cbar .box span{padding:7px 10px;min-width:0}
.teamapp .cbar .box b{display:block;color:var(--qc,var(--green));font-weight:500}
.teamapp .cbar .box i{display:block;font-style:normal;color:var(--tx-muted);white-space:nowrap;overflow:hidden;text-overflow:clip}
.teamapp .cbar .thumb{width:46px;height:46px;border-radius:6px;background:var(--panel) center/cover;flex:none;display:grid;place-items:center;color:var(--icon)}
.teamapp .mode{flex-wrap:wrap;row-gap:6px;padding-top:10px}
.teamapp .mode .mt{display:inline-flex;gap:6px;align-items:center;font-weight:var(--fw-text);color:var(--green-d)}
.teamapp .mode .mt svg{width:18px;height:18px}
.teamapp .sel{height:30px;border-radius:999px;background:var(--panel);display:inline-flex;align-items:center;gap:var(--sp-1);padding:0 var(--sp-1) 0 10px;font-size:var(--fs-md);color:var(--tx-muted);box-shadow:inset 0 0 0 1px var(--line)}
.teamapp .sel svg{width:var(--sp-4);height:var(--sp-4)}
.teamapp .sel select{border:0;outline:0;background:none;font-size:var(--fs-md);color:var(--ink);cursor:pointer;max-width:170px}
.teamapp .types{display:flex;gap:6px;padding:var(--sp-2) var(--sp-4) 0;overflow-x:auto;scrollbar-width:none}
.teamapp .types button{height:30px;padding:0 var(--sp-3);border-radius:999px;background:var(--panel);color:var(--icon);font-size:var(--fs-md);display:inline-flex;gap:6px;align-items:center;white-space:nowrap;box-shadow:inset 0 0 0 1px var(--line);flex:none}
.teamapp .types button:hover{background:var(--hover)}
.teamapp .types button svg{width:var(--sp-4);height:var(--sp-4)}
.teamapp .types button[aria-pressed="true"]{background:var(--green-tint);color:var(--green-d);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--st-ok) 25%,var(--st-ok-fl));font-weight:var(--fw-text)}
.teamapp .types .urgb[aria-pressed="true"]{background:var(--st-gefahr-fl);color:var(--crit);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--st-gefahr) 30%,var(--tm-bordeaux-fl))}
.teamapp .refcard{display:flex;gap:10px;align-items:center;width:calc(100% + 6px);min-width:250px;padding:10px;margin:2px -3px var(--sp-1);border-radius:6px;background:color-mix(in srgb,var(--tm-nacht) 5%,transparent);text-align:left}
.teamapp .refcard>svg:first-child{color:color-mix(in srgb,var(--akzent) 60%,var(--tm-bordeaux))}
.teamapp .refcard>svg:last-child{transform:rotate(180deg);width:18px;height:18px;color:var(--faint)}
.teamapp .refcard span{flex:1;min-width:0}
.teamapp .refcard b{display:block;font-weight:500}
.teamapp .refcard small{color:var(--tx-muted);font-size:var(--fs-sm)}
.teamapp .gav{width:28px;flex:none;align-self:flex-start;margin-right:var(--sp-1)}
.teamapp .tog{height:30px;border-radius:999px;padding:0 var(--sp-3);background:var(--panel);font-size:var(--fs-md);color:var(--tx-muted);box-shadow:inset 0 0 0 1px var(--line)}
.teamapp .tog[aria-pressed="true"]{background:var(--st-gefahr-fl);color:var(--crit);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--st-gefahr) 30%,var(--tm-bordeaux-fl));font-weight:var(--fw-text)}
.teamapp .crow{display:flex;gap:6px;align-items:flex-end;padding:5px var(--sp-4) 5px 10px;min-height:62px}
.teamapp .crow>.ib{margin-bottom:6px}
.teamapp .field{flex:1;min-width:0;background:var(--panel);border-radius:var(--sp-2);display:flex;align-items:flex-end;margin:5px var(--sp-1)}
.teamapp .field textarea{flex:1;min-width:0;border:0;outline:0;background:none;resize:none;padding:11px var(--sp-3);max-height:120px;line-height:20px;font-size:var(--fs-lg)}
.teamapp .field textarea::placeholder{color:var(--tx-muted)}
.teamapp .rec{flex:1;display:flex;gap:14px;align-items:center;justify-content:flex-end;padding:0 var(--sp-1);height:52px}
.teamapp .rec .dot{width:10px;height:10px;border-radius:50%;background:var(--crit);animation:pulse 1s infinite}
@keyframes pulse{50%{opacity:.25}}
.teamapp .rec .t{font-size:var(--fs-lg);color:var(--ink);min-width:var(--tap)}
.teamapp .rec .wave{max-width:240px}
.teamapp .rec .wave i{background:var(--icon)}
.teamapp .sendc{width:46px;height:46px;border-radius:50%;background:var(--green);color:var(--tm-auf-nacht);display:grid;place-items:center}
.teamapp .sendc svg{width:var(--sp-5);height:var(--sp-5)}
.teamapp .ib.go{margin-bottom:6px}
.teamapp .pop{position:absolute;z-index:40;background:var(--panel);border-radius:var(--sp-4);box-shadow:var(--pop);padding:var(--sp-2) 0}
.teamapp .attach{bottom:64px;left:10px;width:230px;padding:var(--sp-2)}
.teamapp .attach button{width:100%;display:flex;gap:14px;align-items:center;height:42px;padding:0 10px;border-radius:10px;font-size:var(--fs-lg);text-align:left}
.teamapp .attach button:hover{background:var(--hover)}
.teamapp .attach svg{width:22px;height:22px}
.teamapp .attach hr{border:0;border-top:1px solid var(--line);margin:6px var(--sp-1)}
.teamapp .emojis{bottom:64px;left:10px;right:10px;max-width:420px;padding:var(--sp-3);display:grid;grid-template-columns:repeat(9,1fr);gap:2px}
.teamapp .emojis .h{grid-column:1/-1;font-size:var(--fs-md);color:var(--tx-muted);padding:2px var(--sp-1) 6px}
.teamapp .emojis button{aspect-ratio:1;border-radius:var(--sp-2);font-size:var(--fs-3xl)}
.teamapp .emojis button:hover{background:var(--hover)}
.teamapp .mentions{bottom:64px;left:56px;width:300px;max-height:300px;overflow-y:auto}
.teamapp .mi{width:100%;display:flex;gap:var(--sp-3);align-items:center;padding:var(--sp-2) var(--sp-4);text-align:left;font-size:var(--fs-lg)}
.teamapp .mi:hover,.teamapp .mi.on{background:var(--hover)}
.teamapp .mi small{color:var(--tx-muted);font-size:var(--fs-md);display:block}
.teamapp .menu{position:fixed;z-index:90;background:var(--panel);border-radius:var(--sp-3);box-shadow:var(--pop);padding:var(--sp-2) 0;min-width:210px}
.teamapp .menu button{width:100%;display:flex;gap:14px;align-items:center;height:40px;padding:0 20px;font-size:var(--fs-lg);text-align:left;color:var(--ink)}
.teamapp .menu button:hover{background:var(--hover)}
.teamapp .menu button svg{width:20px;height:20px;color:var(--icon)}
.teamapp .menu button.danger{color:var(--crit)}
.teamapp .menu button.danger svg{color:var(--crit)}
.teamapp .menu .rx{display:flex;gap:2px;padding:var(--sp-1) 10px var(--sp-2);border-bottom:1px solid var(--line);margin-bottom:6px}
.teamapp .menu .rx button{width:38px;height:38px;padding:0;justify-content:center;font-size:var(--fs-3xl);border-radius:50%}
.teamapp .menu hr{border:0;border-top:1px solid var(--line);margin:6px 0}
.teamapp .right{width:clamp(320px,30%,420px);flex:none;display:flex;flex-direction:column;background:var(--panel);border-left:1px solid var(--line);min-height:0}
.teamapp .rh{height:60px;flex:none;display:flex;align-items:center;gap:20px;padding:0 var(--sp-4);background:var(--head);font-size:var(--fs-lg)}
.teamapp .rb2{flex:1;min-height:0;overflow-y:auto;background:var(--rail)}
.teamapp .rs{background:var(--panel);padding:var(--sp-4) 28px;margin-bottom:10px;box-shadow:0 1px 3px color-mix(in srgb,var(--tm-nacht) 6%,transparent)}
.teamapp .rs h4{margin:0 0 var(--sp-3);font-size:var(--fs-lg);font-weight:400;color:var(--tx-muted);display:flex;justify-content:space-between}
.teamapp .hero{display:flex;flex-direction:column;align-items:center;padding:28px 20px 22px;text-align:center}
.teamapp .hero b{font-size:var(--fs-3xl);font-weight:400;margin-top:14px}
.teamapp .hero span{font-size:var(--fs-lg);color:var(--tx-muted)}
.teamapp .hero .acts{display:flex;gap:10px;margin-top:18px}
.teamapp .hero .acts button{width:88px;height:68px;border-radius:10px;box-shadow:inset 0 0 0 1px var(--line);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:var(--sp-1);font-size:var(--fs-md);color:var(--green-d)}
.teamapp .hero .acts button:hover{background:var(--hover)}
.teamapp .media{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.teamapp .media div{aspect-ratio:1;border-radius:6px;background:var(--head);display:grid;place-items:center;color:var(--icon);font-size:var(--fs-xs);text-align:center;padding:6px;overflow:hidden;background-size:cover;background-position:center;overflow-wrap:break-word}
.teamapp .ri{display:flex;gap:var(--sp-4);align-items:center;padding:10px 0;width:100%;text-align:left}
.teamapp .ri:hover{background:var(--hover);margin:0 -28px;padding:10px 28px;width:calc(100% + 56px)}
.teamapp .ri .t{flex:1;min-width:0}
.teamapp .ri b{display:block;font-weight:400;font-size:var(--fs-lg)}
.teamapp .ri small{display:block;color:var(--tx-muted);font-size:var(--fs-md);white-space:nowrap;overflow:hidden;text-overflow:clip}
.teamapp .ri .ic{width:40px;height:40px;border-radius:50%;background:var(--green-tint);color:var(--green-d);display:grid;place-items:center;flex:none}
.teamapp .ri .ic svg{width:20px;height:20px}
.teamapp .tgl{display:flex;align-items:center;gap:var(--sp-4);font-size:var(--fs-lg);width:100%;text-align:left;padding:var(--sp-1) 0}
.teamapp .tgl .grow{flex:1}
.teamapp .switch{width:38px;height:22px;border-radius:999px;background:color-mix(in srgb,var(--auf-akzent) 15%,var(--st-info-fl));position:relative;flex:none}
.teamapp .switch::after{content:"";position:absolute;left:3px;top:3px;width:var(--sp-4);height:var(--sp-4);border-radius:50%;background:var(--flaeche);transition:left .2s}
.teamapp .switch[aria-checked="true"]{background:var(--green)}
.teamapp .switch[aria-checked="true"]::after{left:19px}
.teamapp .none{color:var(--faint);font-size:var(--fs-lg)}
.teamapp .sres{padding:14px 20px;border-bottom:1px solid var(--line);width:100%;text-align:left}
.teamapp .sres:hover{background:var(--hover)}
.teamapp .sres small{color:var(--tx-muted);font-size:var(--fs-sm);display:block}
.teamapp .sres mark{background:none;color:var(--green);font-weight:var(--fw-text)}
.teamapp .mipv{padding:var(--sp-5) 7%;background:var(--wall)}
.teamapp .wsw{display:grid;grid-template-columns:repeat(6,1fr);gap:var(--sp-2)}
.teamapp .wsw button{aspect-ratio:1;border-radius:var(--sp-2);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--tm-nacht) 10%,transparent)}
.teamapp .wsw button[aria-pressed="true"]{box-shadow:0 0 0 3px var(--green)}
.teamapp .pushes{position:fixed;top:56px;right:var(--sp-4);display:flex;flex-direction:column;gap:var(--sp-2);z-index:60;width:min(360px,calc(100vw - var(--sp-6)))}
.teamapp .pcard{display:flex;gap:var(--sp-3);align-items:center;padding:var(--sp-3) 14px;border-radius:var(--sp-3);background:var(--panel);box-shadow:var(--pop);text-align:left;animation:slide .35s cubic-bezier(.2,.8,.2,1)}
.teamapp .pcard .c{flex:1;min-width:0}
.teamapp .pcard .h{display:flex;gap:var(--sp-2);font-size:var(--fs-lg)}
.teamapp .pcard .h b{flex:1;min-width:0;font-weight:var(--fw-text);white-space:nowrap;overflow:hidden;text-overflow:clip}
.teamapp .pcard .h span{font-size:var(--fs-sm);color:var(--tx-muted)}
.teamapp .pcard .x{font-size:var(--fs-md);color:var(--tx-muted);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
@keyframes slide{from{transform:translateX(var(--sp-5));opacity:.001}to{transform:none;opacity:1}}
.teamapp .toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:color-mix(in srgb,var(--tm-tinte2) 90%,var(--tm-sand));color:var(--tm-auf-nacht);padding:var(--sp-3) 22px;border-radius:var(--sp-2);font-size:var(--fs-lg);z-index:95;box-shadow:var(--pop);white-space:nowrap}
.teamapp .modal{position:fixed;inset:0;z-index:80;background:color-mix(in srgb,var(--tm-auf-nacht) 75%,transparent);display:grid;place-items:center;padding:var(--sp-4)}
.teamapp .dialog{width:min(480px,100%);max-height:calc(100vh - var(--sp-6));max-height:calc(100dvh - var(--sp-6));display:flex;flex-direction:column;background:var(--panel);border-radius:var(--sp-1);box-shadow:0 17px 50px color-mix(in srgb,var(--tm-nacht) 19%,transparent),0 var(--sp-3) 15px color-mix(in srgb,var(--tm-nacht) 24%,transparent);overflow:hidden}
.teamapp .dialog .dh{height:60px;display:flex;align-items:center;gap:20px;padding:0 var(--sp-4);background:var(--green-d);color:var(--tm-auf-nacht);font-size:var(--fs-xl);flex:none}
.teamapp .dialog .dh .ib{color:var(--tm-auf-nacht)}
.teamapp .dialog .db{padding:20px var(--sp-5);display:flex;flex-direction:column;gap:14px;overflow-y:auto;min-height:0}
.teamapp .dialog .db p{margin:0;color:var(--tx-muted);font-size:var(--fs-lg)}
.teamapp .dialog .df{display:flex;justify-content:flex-end;gap:10px;padding:10px var(--sp-5) 22px;flex-wrap:wrap}
.teamapp .btn{height:38px;padding:0 22px;border-radius:var(--sp-5);font-size:var(--fs-lg);font-weight:500;color:var(--green-d);box-shadow:inset 0 0 0 1px var(--line)}
.teamapp .btn:hover{background:var(--hover)}
.teamapp .btn.pri{background:var(--green);color:var(--tm-auf-nacht);box-shadow:none}
.teamapp .btn.pri:hover{background:var(--green-d)}
.teamapp .btn:disabled{opacity:.45;cursor:default}
.teamapp .inp:where(:not(.anschlaege *)){height:42px;border:0;border-bottom:2px solid var(--green);outline:0;font-size:var(--fs-lg);padding:0 2px;background:none;width:100%}
.teamapp .inp.thin{border-bottom-width:1px;border-color:var(--line)}
.teamapp .inp.thin:focus{border-color:var(--green)}
.teamapp .pl{display:flex;flex-direction:column;max-height:340px;overflow-y:auto;margin:0 -24px}
.teamapp .pk{display:flex;gap:14px;align-items:center;padding:var(--sp-2) var(--sp-5);cursor:pointer}
.teamapp .pk:hover{background:var(--hover)}
.teamapp .pk .t{flex:1;min-width:0}
.teamapp .pk b{display:block;font-weight:400;font-size:var(--fs-lg)}
.teamapp .pk small{color:var(--tx-muted);font-size:var(--fs-md)}
.teamapp .pk input{appearance:none;width:20px;height:20px;border-radius:3px;border:2px solid var(--faint);display:grid;place-items:center;margin:0;cursor:pointer}
.teamapp .pk input:checked{background:var(--green);border-color:var(--green)}
.teamapp .pk input:checked::after{content:"";width:5px;height:10px;border:solid var(--flaeche);border-width:0 2px 2px 0;transform:translateY(-1px) rotate(45deg)}
.teamapp .fab{position:absolute;right:var(--sp-5);bottom:var(--sp-5);width:56px;height:56px;border-radius:50%;background:var(--green);color:var(--tm-auf-nacht);display:grid;place-items:center;box-shadow:var(--pop);z-index:5}
.teamapp .gchips{display:flex;flex-wrap:wrap;gap:6px;padding:var(--sp-1) var(--sp-4) 10px}
.teamapp .gchips span{display:inline-flex;gap:6px;align-items:center;height:28px;padding:0 var(--sp-1) 0 2px;border-radius:999px;background:var(--head);font-size:var(--fs-lg)}
.teamapp .full{position:fixed;inset:0;z-index:85;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:var(--sp-3);color:var(--tm-auf-nacht);text-align:center}
.teamapp .call{background:color-mix(in srgb,var(--st-ok) 45%,var(--tm-nacht))}
.teamapp .call b{font-size:var(--fs-4xl);font-weight:400;margin-top:var(--sp-4)}
.teamapp .call span{opacity:.75;font-size:var(--fs-lg)}
.teamapp .call .ca{display:flex;gap:22px;margin-top:40px}
.teamapp .call .ca button{width:58px;height:58px;border-radius:50%;background:color-mix(in srgb,var(--tm-auf-nacht) 14%,transparent);display:grid;place-items:center;color:var(--tm-auf-nacht)}
.teamapp .call .ca button[aria-pressed="true"]{background:var(--flaeche);color:var(--tm-nacht)}
.teamapp .call .ca .end{background:var(--st-gefahr)}
.teamapp .story{background:var(--tm-nacht)}
.teamapp .story .frame{position:relative;width:min(420px,100%);height:min(760px,100%);display:flex;flex-direction:column;border-radius:10px;overflow:hidden}
.teamapp .story .bars{display:flex;gap:var(--sp-1);padding:var(--sp-3) var(--sp-3) 0;position:absolute;top:0;left:0;right:0;z-index:2}
.teamapp .story .bars i{flex:1;height:3px;border-radius:2px;background:color-mix(in srgb,var(--tm-auf-nacht) 35%,transparent);overflow:hidden}
.teamapp .story .bars i b{display:block;height:100%;background:var(--flaeche);width:0}
.teamapp .story .who{position:absolute;top:var(--sp-5);left:var(--sp-3);right:var(--sp-3);display:flex;gap:10px;align-items:center;z-index:2;text-align:left}
.teamapp .story .who span{flex:1}
.teamapp .story .who small{display:block;opacity:.8;font-size:var(--fs-sm)}
.teamapp .story .who button{color:var(--tm-auf-nacht)}
.teamapp .story .body{flex:1;display:grid;place-items:center;padding:80px 34px;font-size:var(--fs-4xl);line-height:1.3;text-wrap:balance}
.teamapp .story .nav{position:absolute;inset:70px 0 80px;display:flex;z-index:1}
.teamapp .story .nav button{flex:1}
.teamapp .story form{position:absolute;left:var(--sp-3);right:var(--sp-3);bottom:14px;display:flex;gap:var(--sp-2);z-index:2}
.teamapp .story form input{flex:1;min-width:0;height:var(--tap);border-radius:22px;border:0;padding:0 18px;outline:0;background:color-mix(in srgb,var(--tm-auf-nacht) 95%,transparent);color:var(--ink)}
.teamapp .story form button{width:var(--tap);height:var(--tap);border-radius:50%;background:var(--green);color:var(--tm-auf-nacht);display:grid;place-items:center}
.teamapp .compose{transition:background .3s}
.teamapp .compose textarea{width:min(600px,90vw);background:none;border:0;outline:0;resize:none;color:var(--tm-auf-nacht);text-align:center;font-size:var(--fs-5xl);line-height:1.3;min-height:160px}
.teamapp .compose textarea::placeholder{color:color-mix(in srgb,var(--tm-auf-nacht) 70%,transparent)}
.teamapp .compose .top{position:absolute;top:var(--sp-4);left:var(--sp-4);right:var(--sp-4);display:flex;justify-content:space-between}
.teamapp .compose .top button{width:var(--tap);height:var(--tap);border-radius:50%;background:color-mix(in srgb,var(--tinte) 20%,transparent);display:grid;place-items:center;color:var(--tm-auf-nacht)}
.teamapp .compose .sendc{position:absolute;right:var(--sp-5);bottom:var(--sp-5);width:56px;height:56px}
.teamapp .viewsw{margin-left:auto;display:flex;background:var(--head);border-radius:999px;padding:3px;flex:none}
.teamapp .viewsw button{height:30px;padding:0 14px;border-radius:999px;font-size:var(--fs-md);color:var(--tx-muted);white-space:nowrap}
.teamapp .viewsw button[aria-pressed="true"]{background:var(--panel);color:var(--ink);font-weight:var(--fw-text);box-shadow:var(--shadow)}
.teamapp .phoneWrap{flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:var(--sp-3);padding:var(--sp-4);overflow:auto;background:var(--linie-stark)}
.teamapp .phone{width:390px;max-width:100%;height:min(780px,calc(100% - 40px));min-height:520px;background:var(--panel);border:10px solid var(--tm-nacht);border-radius:40px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 20px 60px color-mix(in srgb,var(--tm-nacht) 30%,transparent);position:relative;flex:none}
.teamapp .phcap{margin:0;font-size:var(--fs-md);color:var(--icon);max-width:390px;text-align:center}
.teamapp .ph-h{height:58px;flex:none;display:flex;align-items:center;padding:0 var(--sp-2) 0 18px;border-bottom:1px solid var(--line)}
.teamapp .ph-h b{flex:1;font-size:var(--fs-3xl);color:var(--green-d);font-weight:var(--fw-stark)}
.teamapp .ph-h .c{position:absolute;top:2px;right:0;min-width:18px;height:18px;padding:0 var(--sp-1);border-radius:999px;background:var(--badge);color:var(--akzent-tinte);font-size:var(--fs-xs);font-weight:var(--fw-stark);display:grid;place-items:center}
.teamapp .ph-urg{display:flex;gap:var(--sp-3);align-items:flex-start;margin:10px var(--sp-3) var(--sp-1);padding:var(--sp-3) 14px;border-radius:var(--sp-3);background:var(--st-gefahr-fl);color:var(--crit);text-align:left;width:calc(100% - var(--sp-5))}
.teamapp .ph-urg span{color:var(--ink);font-size:var(--fs-lg);min-width:0}
.teamapp .ph-urg b{display:block;color:var(--crit);font-size:var(--fs-md)}
.teamapp .ph-nav{display:flex;border-top:1px solid var(--line);flex:none;background:var(--panel)}
.teamapp .ph-nav button{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;padding:var(--sp-2) 0;font-size:var(--fs-sm);color:var(--icon);position:relative}
.teamapp .ph-nav button[aria-current="true"]{color:var(--ink);font-weight:var(--fw-text)}
.teamapp .ph-nav button[aria-current="true"] svg{background:var(--green-tint);color:var(--green-d);border-radius:999px}
.teamapp .ph-nav svg{padding:3px var(--sp-4);width:58px;height:30px}
.teamapp .ph-nav .c{position:absolute;top:var(--sp-1);left:calc(50% + var(--sp-2));min-width:18px;height:18px;padding:0 var(--sp-1);border-radius:999px;background:var(--badge);color:var(--akzent-tinte);font-size:var(--fs-xs);font-weight:var(--fw-stark);display:grid;place-items:center}
.teamapp .ph-ch{height:60px;flex:none;display:flex;align-items:center;gap:var(--sp-2);padding:0 10px 0 var(--sp-1);background:var(--head)}
.teamapp .ph-ch b{display:block;font-size:var(--fs-lg);font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:clip}
.teamapp .ph-ch small{display:block;font-size:var(--fs-sm);color:var(--tx-muted);white-space:nowrap;overflow:hidden;text-overflow:clip}
.teamapp .ph-quick{display:flex;gap:6px;padding:var(--sp-2) 10px 0;overflow-x:auto;scrollbar-width:none;background:var(--head);flex:none}
.teamapp .ph-quick button{height:34px;padding:0 14px;border-radius:999px;background:var(--panel);font-size:var(--fs-lg);white-space:nowrap;box-shadow:inset 0 0 0 1px var(--line);flex:none}
.teamapp .ph-comp{display:flex;gap:var(--sp-1);align-items:flex-end;padding:6px var(--sp-2) 10px;background:var(--head);flex:none}
.teamapp .ph-comp .field{margin:var(--sp-1) 2px}
.teamapp .ph-comp .ib{margin-bottom:6px}
.teamapp .sendc.big{width:52px;height:52px}
.teamapp .ph-rec{display:flex;gap:10px;align-items:center;padding:10px 10px var(--sp-3);background:var(--head);font-size:var(--fs-lg);flex:none}
.teamapp .ph-rec .dot{width:10px;height:10px;border-radius:50%;background:var(--crit);animation:pulse 1s infinite}
.teamapp .ph-big{display:flex;flex-direction:column;gap:6px;margin:var(--sp-3) -2px 0;clear:both}
.teamapp .ph-big button{height:46px;border-radius:10px;font-size:var(--fs-lg);font-weight:var(--fw-text);color:var(--green-d);box-shadow:inset 0 0 0 1.5px var(--green);display:flex;gap:var(--sp-2);align-items:center;justify-content:center;background:var(--panel)}
.teamapp .ph-big button.pri{background:var(--green);color:var(--tm-auf-nacht);box-shadow:none}
.teamapp .ph-big .ok{display:flex;gap:6px;align-items:center;justify-content:center;height:40px;color:var(--green-d);font-weight:var(--fw-text)}
.teamapp .phone .list{flex:1;min-height:0;overflow-y:auto}
.teamapp .phone .row{height:auto;min-height:72px}
.teamapp .phone .row .body{height:auto;align-self:stretch;padding-top:9px;padding-bottom:9px}
.teamapp .ptag{font-size:var(--fs-sm)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .ptag svg{width:14px;height:14px}
.teamapp .phone .msgs{flex:1}
.teamapp .phone .list.hasfab{padding-bottom:78px}
.teamapp .ph-fab{position:absolute;right:14px;bottom:80px;height:52px;padding:0 20px 0 14px;border-radius:var(--sp-4);background:var(--green);color:var(--tm-auf-nacht);font-weight:var(--fw-text);font-size:var(--fs-lg);display:flex;gap:var(--sp-2);align-items:center;box-shadow:0 var(--sp-1) 14px color-mix(in srgb,var(--tm-nacht) 28%,transparent);z-index:3}
.teamapp .ph-fab svg{width:var(--sp-5);height:var(--sp-5)}
.teamapp .todo-r{display:flex;gap:var(--sp-3);align-items:center;width:calc(100% - var(--sp-5));margin:0 var(--sp-3) 6px;padding:10px var(--sp-3);border-radius:var(--sp-3);background:var(--panel);box-shadow:inset 0 0 0 1px var(--line);text-align:left}
.teamapp .todo-r>span:nth-child(2){flex:1;min-width:0}
.teamapp .todo-r b{display:block;font-size:var(--fs-lg);font-weight:var(--fw-text);color:var(--ink)}
.teamapp .todo-r small{display:block;font-size:var(--fs-md);color:var(--tx-muted);white-space:nowrap;overflow:hidden;text-overflow:clip}
.teamapp .todo-r em{font-style:normal;font-size:var(--fs-3xl);color:var(--faint)}
.teamapp .sh-ic{width:40px;height:40px;border-radius:var(--sp-3);display:grid;place-items:center;flex:none;color:var(--c);background:color-mix(in srgb,var(--c) 13%,var(--flaeche))}
.teamapp .sh-ic svg{width:22px;height:22px}
.teamapp .sh-ic.big{width:64px;height:64px;border-radius:50%;background:var(--c);color:var(--tm-auf-nacht)}
.teamapp .sh-ic.big svg{width:34px;height:34px}
.teamapp .ph-sheet{position:absolute;inset:0;background:color-mix(in srgb,var(--tm-nacht) 42%,transparent);display:flex;align-items:flex-end;z-index:10}
.teamapp .ph-sheet .sh{background:var(--panel);width:100%;max-height:90%;overflow-y:auto;border-radius:20px 20px 0 0;padding:6px 0 18px;animation:shUp .18s ease-out}
@keyframes shUp{from{transform:translateY(30px);opacity:.4}to{transform:none;opacity:1}}
.teamapp .sh-h{display:flex;align-items:center;gap:var(--sp-1);padding:6px 6px 2px 18px;position:sticky;top:-6px;background:var(--panel);z-index:1}
.teamapp .sh-h .ib:first-child{margin-left:-12px}
.teamapp .sh-h b{flex:1;font-size:var(--fs-xl);font-weight:var(--fw-text);color:var(--ink)}
.teamapp .sh-lead{margin:0 18px var(--sp-1);font-size:var(--fs-md);color:var(--tx-muted);line-height:1.4}
.teamapp .sh-it{display:flex;gap:14px;align-items:center;width:100%;padding:9px 18px;text-align:left}
.teamapp .sh-it:hover{background:var(--hover,var(--grund))}
.teamapp .sh-it b{display:block;font-size:var(--fs-lg);font-weight:500;color:var(--ink)}
.teamapp .sh-it small{display:block;font-size:var(--fs-sm);color:var(--tx-muted)}
.teamapp .sh-route{display:flex;gap:10px;align-items:flex-start;margin:6px var(--sp-4) var(--sp-1);padding:10px var(--sp-3);border-radius:10px;background:color-mix(in srgb,var(--c) 10%,var(--flaeche));color:var(--c);font-size:var(--fs-md);line-height:1.4}
.teamapp .sh-route span{color:var(--ink)}
.teamapp .sh-route svg{flex:none;width:20px;height:20px}
.teamapp .sh-form{display:flex;flex-wrap:wrap;gap:var(--sp-3) 10px;padding:10px var(--sp-4) 0}
.teamapp .fld{flex:1 1 100%;min-width:0}
.teamapp .fld.half{flex:1 1 40%}
.teamapp .fld>label{display:block;font-size:var(--fs-md);color:var(--tx-muted);margin-bottom:5px;font-weight:500}
.teamapp .fld>label i{color:var(--crit);font-style:normal}
.teamapp .fld input,.teamapp .fld select,.teamapp .fld textarea{width:100%;height:46px;border-radius:10px;border:1px solid var(--linie-stark);padding:0 var(--sp-3);font:inherit;font-size:var(--fs-lg);background:var(--panel);color:var(--ink)}
.teamapp .fld textarea{height:auto;padding:10px var(--sp-3);resize:vertical}
.teamapp .fld input:focus,.teamapp .fld select:focus,.teamapp .fld textarea:focus{outline:2px solid var(--green);outline-offset:-1px;border-color:transparent}
.teamapp .sh-file{display:flex;gap:10px;align-items:center;height:52px;padding:0 14px;border-radius:10px;border:1.5px dashed color-mix(in srgb,var(--st-info) 30%,var(--tm-sand-fl));color:var(--green-d);font-weight:var(--fw-text);font-size:var(--fs-lg);cursor:pointer}
.teamapp .sh-file.has{border-style:solid;border-color:var(--green);background:var(--green-tint);color:var(--ink);font-weight:500}
.teamapp .sh-file span{min-width:0;overflow:hidden;text-overflow:clip;white-space:nowrap}
.teamapp .sh-tip{flex:1 1 100%;margin:0;display:flex;gap:6px;align-items:flex-start;font-size:var(--fs-md);color:var(--tx-muted)}
.teamapp .sh-tip svg{flex:none;width:18px;height:18px}
.teamapp .sh-err{flex:1 1 100%;margin:0;padding:var(--sp-2) var(--sp-3);border-radius:var(--sp-2);background:var(--st-gefahr-fl);color:var(--crit);font-size:var(--fs-md)}
.teamapp .sh-go{flex:1 1 100%;height:52px;border-radius:var(--sp-3);background:var(--green);color:var(--tm-auf-nacht);font-size:var(--fs-lg);font-weight:var(--fw-text);display:flex;gap:var(--sp-2);align-items:center;justify-content:center}
.teamapp .sh-sec{height:var(--sp-7);border-radius:var(--sp-3);font-size:var(--fs-lg);font-weight:var(--fw-text);color:var(--green-d)}
.teamapp .sh-act{display:flex;flex-direction:column;gap:6px;padding:var(--sp-1) var(--sp-4) 0}
.teamapp .sh-ok{display:flex;flex-direction:column;align-items:center;text-align:center;padding:14px var(--sp-5) 10px;gap:6px}
.teamapp .sh-ok>b{font-size:var(--fs-xl);margin-top:6px}
.teamapp .sh-ok p{margin:0;font-size:var(--fs-lg);line-height:1.45;color:var(--ink)}
.teamapp .sh-ok p.mut{color:var(--tx-muted);font-size:var(--fs-md)}
.teamapp .tcard,.teamapp .scard{border-radius:var(--sp-2);padding:9px 11px 10px;margin:2px -2px 2px;min-width:230px;background:color-mix(in srgb,var(--c) 8%,var(--flaeche));box-shadow:inset 3px 0 0 var(--c);font-size:var(--fs-lg);line-height:1.4;color:var(--ink)}
.teamapp .scard{background:color-mix(in srgb,var(--tm-auf-nacht) 55%,transparent);position:relative}
.teamapp .tcard .th,.teamapp .scard .th{display:flex;gap:6px;align-items:center;color:var(--c);margin-bottom:3px}
.teamapp .tcard .th b,.teamapp .scard .th b{font-size:var(--fs-lg);color:var(--ink)}
.teamapp .tcard .th svg,.teamapp .scard .th svg{width:18px;height:18px;flex:none}
.teamapp .pill{display:inline-block;margin-top:6px;font-size:var(--fs-sm);font-weight:var(--fw-stark);padding:2px 9px;border-radius:999px;background:var(--st-ok-fl);color:var(--green-d)}
.teamapp .pill.wait{background:color-mix(in srgb,var(--akzent) 15%,var(--akzent-weich));color:color-mix(in srgb,var(--fokus) 90%,var(--tm-bordeaux))}
.teamapp .ph-big.two{flex-direction:row}
.teamapp .ph-big.two button{flex:1}
.teamapp .ph-pin{display:flex;gap:10px;align-items:center;padding:var(--sp-2) 14px;background:var(--panel);border-bottom:1px solid var(--line);font-size:var(--fs-md);flex:none;text-align:left}
.teamapp .ph-pin svg{color:var(--icon);flex:none;width:18px;height:18px}
.teamapp .ph-pin span{min-width:0;overflow:hidden;text-overflow:clip;white-space:nowrap;color:var(--tx-muted)}
.teamapp .ph-pin b{color:var(--green-d);margin-right:6px}
.teamapp .ph-quick button.pri{background:var(--green-tint);color:var(--green-d);font-weight:var(--fw-text);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--st-ok) 25%,var(--st-ok-fl))}
.teamapp .ph-push{position:absolute;top:var(--sp-2);left:var(--sp-2);right:var(--sp-2);background:var(--panel);border-radius:var(--sp-4);box-shadow:var(--pop);padding:10px var(--sp-3);display:flex;gap:10px;align-items:center;z-index:12;text-align:left;animation:shUp .2s ease-out}
.teamapp .ph-push span{flex:1;min-width:0}
.teamapp .ph-push b{display:block;font-size:var(--fs-lg)}
.teamapp .ph-push small{display:block;font-size:var(--fs-md);color:var(--tx-muted);white-space:nowrap;overflow:hidden;text-overflow:clip}
.teamapp .ph-push i{font-style:normal;font-size:var(--fs-sm);color:var(--faint);align-self:flex-start}
.teamapp .mine-r .pill{margin:0 0 0 var(--sp-2);flex:none}
.teamapp .ph-push .av{flex:none;font-size:var(--fs-md)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .ph-push .av{width:38px;height:38px}
.teamapp .sh-act .sh-go{flex:none}
.teamapp .phone .ph-big{margin-top:20px}
.teamapp .rcpt{min-width:260px;border-radius:var(--sp-2);padding:9px 11px 6px;background:color-mix(in srgb,var(--flaeche) 40%,var(--st-info-fl));box-shadow:inset 3px 0 0 color-mix(in srgb,var(--st-info) 80%,var(--lila));font-size:var(--fs-lg);line-height:1.4}
.teamapp .rcpt .th{display:flex;gap:6px;align-items:center;color:color-mix(in srgb,var(--st-info) 80%,var(--lila));margin-bottom:3px}
.teamapp .rcpt .th b{color:var(--ink)}
.teamapp .rcpt .th svg{width:18px;height:18px}
.teamapp .rcpt .ok{display:flex;gap:var(--sp-1);align-items:center;margin-top:5px;font-size:var(--fs-sm);color:var(--green-d);font-weight:var(--fw-text)}
.teamapp .rcpt .ok svg{width:var(--sp-4);height:var(--sp-4);color:var(--tick)}
.teamapp .rcpt button{display:block;width:100%;margin-top:7px;padding:var(--sp-2) 0 2px;border-top:1px solid var(--line);text-align:left;color:var(--green-d);font-weight:var(--fw-text);font-size:var(--fs-md)}
.teamapp .chk{display:flex;flex-direction:column;gap:2px;margin-top:var(--sp-2)}
.teamapp .chk button{display:flex;gap:10px;align-items:center;min-height:40px;padding:var(--sp-1) 2px;text-align:left;font-size:var(--fs-lg);color:var(--ink)}
.teamapp .chk .bx{width:var(--sp-5);height:var(--sp-5);border-radius:6px;box-shadow:inset 0 0 0 2px var(--tm-wm-we);display:grid;place-items:center;flex:none;background:var(--panel)}
.teamapp .chk button.on .bx{background:var(--green);box-shadow:none;color:var(--tm-auf-nacht)}
.teamapp .chk .bx svg{width:18px;height:18px}
.teamapp .chk button.on{color:var(--tx-muted);text-decoration:line-through}
.teamapp .phone .bub{max-width:86%}
.teamapp .phone .quote{width:auto;margin:-2px -4px 6px -6px}
@media (max-width:520px),(max-height:520px) and (max-width:1000px){
 .teamapp .phoneWrap{padding:0}
 .teamapp .phone{border:0;border-radius:0;height:100%;width:100%;min-height:0}
 .teamapp .phcap{display:none}
 .teamapp .viewsw button{padding:0 10px}
}
@media (max-width:900px){
 .teamapp .right{position:absolute;inset:0 0 0 auto;width:min(420px,100%);z-index:20;box-shadow:var(--pop)}
 .teamapp .msgs{padding-left:4%;padding-right:4%}
 .teamapp .bub{max-width:80%}
}
@media (max-width:720px),(max-height:520px) and (max-width:1000px){
 .teamapp .host{gap:10px;padding-left:max(10px,env(safe-area-inset-left,0px));padding-right:max(10px,env(safe-area-inset-right,0px))}
 .teamapp .host b{display:none}
 .teamapp .host nav a:not(.on){display:none}
 .teamapp .host .viewsw{margin-left:auto}
 .teamapp .rail{display:none}
 .teamapp .left{width:100%;border-right:0}
 .teamapp .app[data-view="list"] .chat,.teamapp .app[data-view="thread"] .left{display:none}
 .teamapp .back{display:grid}
 .teamapp .chead{padding-left:var(--sp-1)}
 .teamapp .msgs{padding:var(--sp-2) 10px 10px}
 .teamapp .bub{max-width:88%}
 .teamapp .unreadbar{margin-left:-10px;margin-right:-10px}
 .teamapp .crow{padding:5px 6px}
 .teamapp .mobnav{display:flex;flex:none;border-top:1px solid var(--line);background:var(--panel);padding-bottom:env(safe-area-inset-bottom,0px)}
 .teamapp .mobnav button{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;padding:var(--sp-2) 0 6px;font-size:var(--fs-sm);color:var(--icon);position:relative}
 .teamapp .mobnav button[aria-current="true"]{color:var(--ink);font-weight:var(--fw-text)}
 .teamapp .mobnav button[aria-current="true"] svg{background:var(--green-tint);border-radius:999px;color:var(--green-d)}
 .teamapp .mobnav svg{padding:3px var(--sp-4);width:58px;height:30px}
 .teamapp .mobnav .c{position:absolute;top:var(--sp-1);left:calc(50% + 6px);min-width:18px;height:18px;padding:0 var(--sp-1);border-radius:999px;background:var(--badge);color:var(--akzent-tinte);font-size:var(--fs-xs);font-weight:var(--fw-stark);display:grid;place-items:center}
 .teamapp .right{width:100%}
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .chev, .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .react-btn{display:none}
 .teamapp .pushes{top:10px}
}
@media (prefers-reduced-motion:reduce){
 .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp *{animation:none;transition:none}
}
.teamapp .phone{border-width:9px;border-radius:46px;-webkit-font-smoothing:antialiased}
.teamapp .ph-sb{height:34px;flex:none;display:flex;align-items:center;justify-content:space-between;padding:0 26px 0 30px;font-size:var(--fs-lg);font-weight:var(--fw-text);color:var(--ink);position:relative;background:var(--panel)}
.teamapp .ph-sb .isl{position:absolute;left:50%;top:7px;width:96px;height:var(--sp-5);margin-left:-48px;border-radius:999px;background:var(--tm-nacht)}
.teamapp .ph-sb svg{height:var(--sp-3);width:auto;fill:var(--ink)}
.teamapp .ph-sb .sbi{display:flex;gap:6px;align-items:center}
.teamapp .ph-top{height:62px;flex:none;display:flex;align-items:center;gap:6px;padding:0 var(--sp-2) 0 20px;background:var(--panel)}
.teamapp .ph-top b{flex:1;font-size:var(--fs-4xl);font-weight:var(--fw-stark);letter-spacing:-.02em;color:var(--ink)}
.teamapp .ph-top.sm{padding-left:6px}
.teamapp .ph-top.sm b{font-size:var(--fs-2xl);font-weight:var(--fw-text)}
.teamapp .ph-note{display:flex;gap:10px;align-items:center;margin:2px var(--sp-4) 10px;padding:10px 6px 10px 14px;border-radius:14px;background:var(--st-info-fl);font-size:var(--fs-md);color:var(--ink)}
.teamapp .ph-note>svg{color:color-mix(in srgb,var(--st-info) 80%,var(--lila));flex:none;width:20px;height:20px}
.teamapp .ph-note span{flex:1;min-width:0;line-height:1.35}
.teamapp .ph-note button[data-a="w-enable"]{font-weight:var(--fw-text);color:color-mix(in srgb,var(--st-info) 80%,var(--lila));font-size:var(--fs-md);padding:6px var(--sp-1)}
.teamapp .ph-note .ib{width:var(--sp-6);height:var(--sp-6)}
.teamapp .ph-hero{margin:var(--sp-1) var(--sp-4) 14px;border-radius:20px;background:color-mix(in srgb,var(--st-ok) 75%,var(--st-info));color:var(--tm-auf-nacht);overflow:hidden;box-shadow:0 6px 18px color-mix(in srgb,color-mix(in srgb,var(--st-ok) 80%,var(--st-info)) 22%,transparent)}
.teamapp .ph-hero .hm{display:block;width:100%;text-align:left;padding:var(--sp-4) 18px 14px;color:var(--tm-auf-nacht)}
.teamapp .ph-hero .hm small{display:block;font-size:var(--fs-sm);opacity:.82;letter-spacing:.02em}
.teamapp .ph-hero .hm b{display:block;font-size:var(--fs-3xl);font-weight:var(--fw-stark);letter-spacing:-.01em;margin:3px 0 2px}
.teamapp .ph-hero .hm span{font-size:var(--fs-lg);opacity:.9}
.teamapp .ph-hero .hf{display:flex;align-items:center;gap:10px;width:100%;padding:11px 18px;background:color-mix(in srgb,var(--tm-auf-nacht) 12%,transparent);color:var(--tm-auf-nacht);font-size:var(--fs-lg);font-weight:500;text-align:left}
.teamapp .ph-hero .hf span{min-width:var(--sp-5);height:var(--sp-5);padding:0 7px;border-radius:999px;background:var(--flaeche);color:color-mix(in srgb,var(--akzent-tx) 30%,var(--st-warn));font-weight:var(--fw-stark);font-size:var(--fs-md);display:grid;place-items:center}
.teamapp .ph-hero .hf em{margin-left:auto;font-style:normal;font-size:var(--fs-2xl);opacity:.8}
.teamapp .arch-r{display:flex;align-items:center;gap:22px;width:100%;height:46px;padding:0 20px 0 28px;font-size:var(--fs-lg);color:var(--ink);text-align:left}
.teamapp .arch-r svg{color:var(--icon)}
.teamapp .arch-r small{color:var(--green-d);font-weight:var(--fw-text);font-size:var(--fs-md)}
.teamapp .phone .row{min-height:74px}
.teamapp .ph-nav{padding:var(--sp-1) 6px 10px;border-top:1px solid var(--line);align-items:center}
.teamapp .ph-nav button{gap:3px;font-size:var(--fs-xs);padding:6px 0 0}
.teamapp .ph-nav button span:not(.c){line-height:1}
.teamapp .ph-nav svg{padding:3px 14px;width:54px;height:30px}
.teamapp .ph-nav .plus{flex:none;width:52px;height:52px;margin:0 6px;padding:0;border-radius:18px;background:var(--green);color:var(--tm-auf-nacht);display:grid;place-items:center;box-shadow:0 var(--sp-1) var(--sp-3) color-mix(in srgb,color-mix(in srgb,var(--st-ok) 85%,var(--nacht-dunst)) 32%,transparent)}
.teamapp .ph-nav .plus svg{padding:0;width:28px;height:28px}
.teamapp .ph-nav .c{left:calc(50% + 6px);top:2px}
.teamapp .ph-seg{display:flex;margin:var(--sp-1) var(--sp-4) var(--sp-3);padding:3px;border-radius:var(--sp-3);background:var(--head)}
.teamapp .ph-seg button{flex:1;height:36px;border-radius:9px;font-size:var(--fs-lg);color:var(--tx-muted);font-weight:500}
.teamapp .ph-seg button[aria-selected="true"]{background:var(--panel);color:var(--ink);font-weight:var(--fw-text);box-shadow:0 1px 3px color-mix(in srgb,var(--tm-nacht) 12%,transparent)}
.teamapp .t-row{display:flex;gap:14px;align-items:center;width:100%;padding:11px 18px;text-align:left}
.teamapp .t-row:hover{background:var(--hover)}
.teamapp .t-row b{display:block;font-size:var(--fs-lg);font-weight:500;color:var(--ink)}
.teamapp .t-row small{display:block;font-size:var(--fs-md);color:var(--tx-muted);white-space:nowrap;overflow:hidden;text-overflow:clip}
.teamapp .t-row em{font-style:normal;font-size:var(--fs-2xl);color:color-mix(in srgb,var(--linie-stark) 70%,var(--tm-wm-we))}
.teamapp .t-row.done b{color:var(--tx-muted);font-weight:400}
.teamapp .t-row .grow{flex:1;min-width:0}
.teamapp .ph-sec{padding:18px 20px 6px;font-size:var(--fs-sm);font-weight:var(--fw-text);letter-spacing:.06em;text-transform:uppercase;color:var(--faint)}
.teamapp .ph-empty{display:flex;flex-direction:column;align-items:center;gap:6px;padding:56px var(--sp-6);text-align:center;color:var(--tx-muted);font-size:var(--fs-lg)}
.teamapp .ph-empty svg{width:34px;height:34px;color:color-mix(in srgb,var(--flaeche-tief) 70%,var(--st-info))}
.teamapp .ph-empty b{color:var(--ink);font-size:var(--fs-lg);font-weight:var(--fw-text)}
.teamapp .ph-lead{margin:0;padding:6px 22px var(--sp-3);font-size:var(--fs-md);color:var(--tx-muted);line-height:1.45}
.teamapp .steps{display:flex;gap:0;margin-top:var(--sp-2);font-size:var(--fs-xs);color:var(--faint)}
.teamapp .steps>span{flex:1;display:flex;flex-direction:column;gap:5px;position:relative;min-width:0}
.teamapp .steps i{height:3px;border-radius:2px;background:color-mix(in srgb,var(--fokus) 5%,var(--st-info-fl));margin-right:var(--sp-1)}
.teamapp .steps .on{color:var(--green-d);font-weight:var(--fw-text)}
.teamapp .steps .on i{background:var(--green)}
.teamapp .sh-ic{width:40px;height:40px;border-radius:var(--sp-3)}
.teamapp .ph-sheet .sh{border-radius:var(--sp-5) var(--sp-5) 0 0;padding:0 0 20px}
.teamapp .sh-grab{width:38px;height:5px;border-radius:3px;background:var(--linie-stark);margin:var(--sp-2) auto 0}
.teamapp .sh-h{padding:var(--sp-1) var(--sp-2) var(--sp-1) 20px;top:0}
.teamapp .sh-h b{font-size:var(--fs-2xl)}
.teamapp .sh-lbl{padding:14px 20px var(--sp-2);font-size:var(--fs-sm);font-weight:var(--fw-text);letter-spacing:.06em;text-transform:uppercase;color:var(--faint)}
.teamapp .sh-grid{display:grid;grid-template-columns:1fr 1fr;gap:var(--sp-2);padding:0 var(--sp-4)}
.teamapp .sh-tile{display:flex;flex-direction:column;align-items:flex-start;gap:10px;padding:14px;border-radius:var(--sp-4);background:var(--head);text-align:left;min-height:96px}
.teamapp .sh-tile:hover{background:var(--tm-wm-linie)}
.teamapp .sh-tile b{font-size:var(--fs-lg);font-weight:var(--fw-text);color:var(--ink);line-height:1.25}
.teamapp .sh-tile .sh-ic{background:var(--panel)}
.teamapp .sh-it{padding:var(--sp-2) 20px}
.teamapp .sh-route{margin:2px 20px 6px;font-size:var(--fs-md);color:var(--tx-muted);line-height:1.4}
.teamapp .sh-route b{color:var(--ink)}
.teamapp .sh-form{padding:var(--sp-2) 20px 0;gap:14px 10px}
.teamapp .flab{display:block;font-size:var(--fs-md);color:var(--tx-muted);margin-bottom:5px;font-weight:500}
.teamapp .seg{display:flex;flex-wrap:wrap;gap:6px}
.teamapp .seg button{height:38px;padding:0 14px;border-radius:999px;font-size:var(--fs-lg);color:var(--ink);box-shadow:inset 0 0 0 1px var(--linie-stark)}
.teamapp .seg button[aria-checked="true"]{background:var(--ink);color:var(--tm-auf-nacht);box-shadow:none;font-weight:var(--fw-text)}
.teamapp .fld input,.teamapp .fld select,.teamapp .fld textarea{border-color:color-mix(in srgb,var(--flaeche) 85%,var(--tm-nacht3));background:var(--flaeche);border-radius:var(--sp-3)}
.teamapp .sh-file{border-radius:var(--sp-3);height:54px}
.teamapp .sh-tip{color:var(--tx-muted);font-size:var(--fs-md)}
.teamapp .sh-go{border-radius:14px;height:54px;margin-top:var(--sp-1)}
.teamapp .sh-ok{padding:18px 28px 6px;gap:var(--sp-2)}
.teamapp .sh-ok>b{font-size:var(--fs-3xl);margin-top:var(--sp-1)}
.teamapp .sh-ok .steps{width:100%;max-width:280px;margin:6px 0 var(--sp-1)}
.teamapp .okc{width:68px;height:68px}
.teamapp .okc circle{fill:var(--green-tint);stroke:var(--green);stroke-width:2.5;stroke-dasharray:151;stroke-dashoffset:151;animation:okd .5s ease-out forwards}
.teamapp .okc path{fill:none;stroke:var(--green-d);stroke-width:4;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:40;stroke-dashoffset:40;animation:okd .35s .4s ease-out forwards}
@keyframes okd{to{stroke-dashoffset:0}}
.teamapp .ph-push{top:40px;background:color-mix(in srgb,var(--tm-auf-nacht) 92%,transparent);backdrop-filter:blur(var(--sp-3));-webkit-backdrop-filter:blur(var(--sp-3));border-radius:18px}
.teamapp .scard .steps{margin-top:var(--sp-2)}
.teamapp .phone .sys{font-size:var(--fs-sm)}
@media (prefers-reduced-motion:reduce){
 .teamapp .okc circle,.teamapp .okc path{animation:none;stroke-dashoffset:0}
 .teamapp .ph-sheet .sh,.teamapp .ph-push{animation:none}
}
.teamapp .sh-route{display:block;padding:0;background:none}
.teamapp .phone,.teamapp .phone button,.teamapp .phone input,.teamapp .phone select,.teamapp .phone textarea{font-family:var(--jf)}
.teamapp .phone{font-feature-settings:'cv11','tnum';letter-spacing:-.003em;border-color:color-mix(in srgb,var(--tinte) 80%,var(--auf-akzent));box-shadow:0 0 0 1.5px color-mix(in srgb,var(--akzent) 10%,var(--tm-tinte2)),0 30px 80px color-mix(in srgb,var(--tm-nacht) 35%,transparent)}
.teamapp .phone .row .nm{font-weight:var(--fw-text);font-size:var(--fs-lg)}
.teamapp .phone .row .pv{font-size:var(--fs-lg)}
.teamapp .phone .row .tm{font-size:var(--fs-sm)}
.teamapp .av.soft{font-weight:var(--fw-stark);letter-spacing:.02em}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .av.soft{background:color-mix(in srgb,var(--h) 13%,var(--flaeche));color:var(--h)}
.teamapp .ph-hero{background:color-mix(in srgb,var(--tm-auf-nacht) 22%,transparent),color-mix(in srgb,var(--st-ok) 55%,var(--tm-nacht));box-shadow:0 10px 28px -8px color-mix(in srgb,color-mix(in srgb,var(--st-ok) 80%,var(--st-info)) 45%,transparent)}
.teamapp .ph-hero .hm b{font-size:var(--fs-3xl)}
.teamapp .ph-hero .hf{background:color-mix(in srgb,var(--tinte) 12%,transparent);border-top:1px solid color-mix(in srgb,var(--tm-auf-nacht) 12%,transparent)}
.teamapp .ph-nav{background:color-mix(in srgb,var(--tm-auf-nacht) 96%,transparent)}
.teamapp .ph-nav button[aria-current="true"]{color:var(--green-d)}
.teamapp .ph-nav .plus{background:color-mix(in srgb,var(--st-ok) 85%,var(--st-ok-fl));border-radius:20px;box-shadow:0 6px var(--sp-4) -4px color-mix(in srgb,color-mix(in srgb,var(--st-ok) 85%,var(--nacht-dunst)) 55%,transparent)}
.teamapp .ph-ch{background:var(--panel);height:64px;border-bottom:1px solid var(--line)}
.teamapp .ph-ch b{font-weight:var(--fw-text);font-size:var(--fs-xl)}
.teamapp .ph-comp{background:var(--panel);border-top:1px solid var(--line);padding:var(--sp-2) var(--sp-2) var(--sp-3)}
.teamapp .ph-comp .field{background:var(--head);border-radius:var(--sp-5);box-shadow:none}
.teamapp .phone .sys{background:color-mix(in srgb,var(--tm-auf-nacht) 78%,transparent);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);color:var(--tx-muted);box-shadow:0 1px 2px color-mix(in srgb,var(--tm-nacht) 6%,transparent);border-radius:var(--sp-3);font-size:var(--fs-sm);line-height:1.4;padding:7px var(--sp-3)}
.teamapp .phone .sys svg{width:14px;height:14px;flex:none}
.teamapp .phone .ph-big{flex-direction:row;flex-wrap:wrap;gap:6px;margin-top:14px}
.teamapp .phone .ph-big button{flex:1 1 auto;height:40px;border-radius:999px;font-size:var(--fs-lg);padding:0 14px;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--akzent-weich) 30%,var(--tm-sand));background:color-mix(in srgb,var(--flaeche) 55%,var(--akzent-weich))}
.teamapp .phone .ph-big button.pri{background:var(--green);box-shadow:none;color:var(--tm-auf-nacht)}
.teamapp .phone .ph-big .ok{height:34px;font-size:var(--fs-lg)}
.teamapp .tcard{background:color-mix(in srgb,var(--c) 5%,var(--flaeche));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--c) 14%,var(--flaeche));border-radius:var(--sp-3);padding:10px var(--sp-3)}
.teamapp .tcard .th svg,.teamapp .scard .th svg{width:26px;height:26px;padding:var(--sp-1);border-radius:var(--sp-2);background:color-mix(in srgb,var(--c) 15%,var(--flaeche))}
.teamapp .scard{background:color-mix(in srgb,var(--tm-auf-nacht) 60%,transparent);box-shadow:none;border-radius:var(--sp-3)}
.teamapp .label{letter-spacing:.01em}
.teamapp .sh-tile{background:var(--grund);box-shadow:inset 0 0 0 1px var(--flaeche-tief);border-radius:18px}
.teamapp .sh-tile .sh-ic{box-shadow:0 1px 3px color-mix(in srgb,var(--tm-nacht) 8%,transparent)}
.teamapp .t-row .sh-ic,.teamapp .todo-r .sh-ic{border-radius:13px}
.teamapp .ph-seg button[aria-selected="true"]{color:var(--ink)}
.teamapp .phone .bub .ph-big{margin-bottom:var(--sp-4)}
.teamapp .dp{flex:none;align-self:center;font-size:var(--fs-sm);font-weight:var(--fw-text);padding:3px 9px;border-radius:999px;background:color-mix(in srgb,var(--grund) 45%,var(--st-info-fl));color:var(--tx-muted);white-space:nowrap}
.teamapp .dp.crit{background:var(--st-gefahr-fl);color:var(--crit)}
.teamapp .dp.hot{background:var(--akzent-weich);color:color-mix(in srgb,var(--akzent) 50%,var(--tm-bordeaux))}
.teamapp .dp.warm{background:var(--st-ok-fl);color:var(--green-d)}
.teamapp .tcard .th .dp{margin-left:auto}
.teamapp .ph-sec.red{color:var(--crit)}
.teamapp .ph-hero .hf .hcrit{font-style:normal;margin-left:var(--sp-2);padding:2px var(--sp-2);border-radius:999px;background:color-mix(in srgb,var(--st-gefahr) 10%,var(--tm-bordeaux-fl));color:var(--st-gefahr);font-size:var(--fs-sm);font-weight:var(--fw-stark)}
.teamapp .phone{height:min(780px,calc(100% - 100px))}
.teamapp .ph-hero .hf .hcrit{white-space:nowrap}
.teamapp .phcap .skip{margin-top:var(--sp-2);height:var(--sp-6);padding:0 14px;border-radius:999px;background:var(--panel);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--grund) 75%,var(--st-info));font-size:var(--fs-sm);color:var(--ink)}
.teamapp .att-row{display:flex;justify-content:space-around;padding:10px var(--sp-3) 6px}
.teamapp .att-row button{display:flex;flex-direction:column;align-items:center;gap:var(--sp-2);font-size:var(--fs-md);color:var(--ink);width:84px}
.teamapp .att-row .rc{width:58px;height:58px;border-radius:50%;display:grid;place-items:center;color:var(--tm-auf-nacht);background:var(--c);box-shadow:0 var(--sp-1) var(--sp-3) -4px var(--c)}
.teamapp .att-row .rc svg{width:26px;height:26px}
.teamapp .att-ctx{display:flex;gap:var(--sp-3);align-items:center;width:calc(100% - var(--sp-6));margin:0 var(--sp-4) var(--sp-2);padding:var(--sp-3) 14px;border-radius:var(--sp-4);background:var(--grund);box-shadow:inset 0 0 0 1px var(--flaeche-tief);text-align:left}
.teamapp .att-ctx b{display:block;font-size:var(--fs-lg);font-weight:var(--fw-text);color:var(--ink)}
.teamapp .att-ctx small{display:block;font-size:var(--fs-sm);color:var(--tx-muted)}
.teamapp .att-ctx em{margin-left:auto;font-style:normal;font-size:var(--fs-2xl);color:color-mix(in srgb,var(--linie-stark) 70%,var(--tm-wm-we))}
.teamapp,.teamapp button,.teamapp input,.teamapp textarea,.teamapp select{font-family:var(--jf)}
.teamapp{-webkit-font-smoothing:antialiased;font-feature-settings:'cv11'}
.teamapp .host{box-shadow:0 1px 0 var(--line),0 2px var(--sp-3) color-mix(in srgb,var(--tm-nacht) 4%,transparent);position:relative;z-index:2}
.teamapp .phoneWrap{background:color-mix(in srgb,var(--flaeche) 95%,var(--st-ok))}
.teamapp .device{position:relative;box-sizing:border-box;width:412px;height:min(852px,calc(100vh - 150px));height:min(852px,calc(100dvh - 150px));min-height:560px;max-width:100%;padding:11px;border-radius:62px;flex:none;background:color-mix(in srgb,var(--grund) 55%,var(--st-info-fl));box-shadow:0 50px 90px -30px color-mix(in srgb,var(--tm-nacht) 55%,transparent),0 18px 36px -18px color-mix(in srgb,var(--tm-nacht) 35%,transparent),inset 0 0 0 1px color-mix(in srgb,var(--tm-auf-nacht) 50%,transparent),0 0 0 1px color-mix(in srgb,var(--tinte) 28%,transparent)}
.teamapp .device::before{content:'';position:absolute;inset:3px;border-radius:59px;background:color-mix(in srgb,var(--tinte) 75%,var(--auf-akzent));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--tm-auf-nacht) 6%,transparent)}
.teamapp .device::after{content:'';position:absolute;inset:11px;border-radius:51px;z-index:30;pointer-events:none;background:color-mix(in srgb,var(--tm-auf-nacht) 7%,transparent)}
.teamapp .device .hw{position:absolute;width:var(--sp-1);border-radius:2px;background:color-mix(in srgb,var(--tinte) 75%,var(--st-ok-fl));z-index:0}
.teamapp .device .hw.a{left:-3px;top:118px;height:30px}
.teamapp .device .hw.v1{left:-3px;top:172px;height:58px}
.teamapp .device .hw.v2{left:-3px;top:242px;height:58px}
.teamapp .device .hw.p{right:-3px;top:196px;height:92px}
.teamapp .device .phone{position:relative;z-index:1;width:100%;height:100%;min-height:0;border:0;border-radius:51px;box-shadow:none;overflow:hidden}
.teamapp .phone::after{content:'';position:absolute;left:50%;bottom:7px;width:128px;height:5px;margin-left:-64px;border-radius:3px;background:var(--tm-nacht);opacity:.9;z-index:40;pointer-events:none}
.teamapp .ph-nav{padding-bottom:20px}
.teamapp .ph-comp{padding-bottom:22px}
.teamapp .ph-rec{padding-bottom:22px}
.teamapp .ph-sheet .sh{padding-bottom:28px}
.teamapp .ph-sb{height:var(--tap);padding:var(--sp-1) 30px 0 36px}
.teamapp .ph-sb .isl{top:11px;width:104px;height:30px;margin-left:-52px}
.teamapp .phcap{max-width:420px;font-size:var(--fs-sm);line-height:1.5;color:color-mix(in srgb,var(--tx-muted) 90%,var(--st-ok))}
.teamapp .ph-nav .plusw{flex:none;display:flex;flex-direction:column;align-items:center;gap:var(--sp-1);font-size:var(--fs-xs);font-weight:var(--fw-text);color:var(--green-d);margin:0 2px;padding:2px var(--sp-1) 0}
.teamapp .ph-nav .plusw .plus{width:52px;height:36px;margin:0;border-radius:14px;display:grid;place-items:center;color:var(--tm-auf-nacht)}
.teamapp .ph-nav .plusw .plus svg{width:26px;height:26px;padding:0}
.teamapp .ph-comp [data-v="att"] svg{transform:rotate(45deg)}
@media (max-width:520px),(max-height:520px) and (max-width:1000px){
 .teamapp .device{min-height:0;max-width:none;height:100%;width:100%;aspect-ratio:auto;padding:0;border-radius:0;background:none;box-shadow:none}
 .teamapp .device::before,.teamapp .device::after,.teamapp .device .hw,.teamapp .phone::after{display:none}
 .teamapp .device .phone{border-radius:0}
 .teamapp .ph-sb{display:none}
 .teamapp .ph-nav{padding-bottom:max(10px,env(safe-area-inset-bottom))}
 .teamapp .ph-comp{padding-bottom:max(var(--sp-3),env(safe-area-inset-bottom))}
}
.teamapp .req{min-width:300px;max-width:420px;border-radius:var(--sp-3);padding:var(--sp-3) var(--sp-3) 10px;background:color-mix(in srgb,var(--c) 5%,var(--flaeche));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--c) 15%,var(--flaeche));margin:2px 0 var(--sp-1)}
.teamapp .me .req{background:color-mix(in srgb,var(--tm-auf-nacht) 72%,transparent);box-shadow:none}
.teamapp .req .rh{display:flex;gap:10px;align-items:center;margin-bottom:var(--sp-2);height:auto;padding:0;background:none;font-size:inherit}
.teamapp .req .rh .grow{flex:1;min-width:0}
.teamapp .req .rh b{overflow-wrap:break-word}
.teamapp .req .rh small{display:block;font-size:var(--fs-xs);font-weight:var(--fw-text);letter-spacing:.06em;text-transform:uppercase;color:var(--c)}
.teamapp .req .rh b{display:block;font-size:var(--fs-lg);color:var(--ink);line-height:1.3}
.teamapp .req .sh-ic{width:36px;height:36px;border-radius:11px}
.teamapp .req .rl{font-size:var(--fs-lg);color:var(--ink);line-height:1.4}
.teamapp .rbar{height:5px;border-radius:3px;background:color-mix(in srgb,var(--linie-stark) 20%,var(--st-info-fl));margin:10px 0 5px;overflow:hidden}
.teamapp .rbar i{display:block;height:100%;background:var(--green);border-radius:3px;transition:width .4s}
.teamapp .rcount{font-size:var(--fs-sm);color:var(--tx-muted);font-weight:500}
.teamapp .rq-ps{display:flex;flex-wrap:wrap;gap:6px;margin-top:var(--sp-2)}
.teamapp .rq-p{display:flex;align-items:center;gap:6px;padding:3px 9px 3px 3px;border-radius:999px;background:var(--flaeche);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--st-info-fl) 95%,var(--tm-gold-mitte));font-size:var(--fs-sm)}
.teamapp .rq-p b{font-weight:var(--fw-text)}
.teamapp .rq-p i{font-style:normal;color:var(--faint)}
.teamapp .rq-p.ok{background:var(--st-ok-fl);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--st-ok) 15%,var(--st-ok-fl))}
.teamapp .rq-p.ok i{color:var(--green-d)}
.teamapp .rq-p.late{background:var(--st-gefahr-fl);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--st-gefahr) 20%,var(--tm-bordeaux-fl))}
.teamapp .rq-p.late i{color:var(--crit)}
.teamapp .rq-more{font-size:var(--fs-sm);color:var(--tx-muted);align-self:center}
.teamapp .rq-nudge{display:flex;gap:6px;align-items:center;justify-content:center;width:100%;margin-top:10px;height:36px;border-radius:10px;background:var(--flaeche);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--grund) 85%,var(--st-info));font-size:var(--fs-md);font-weight:var(--fw-text);color:var(--green-d)}
.teamapp .rq-nudge svg{width:var(--sp-4);height:var(--sp-4)}
.teamapp .rq-types{display:grid;grid-template-columns:1fr 1fr;gap:var(--sp-2)}
.teamapp .rqt{display:flex;gap:10px;align-items:center;padding:10px;border-radius:14px;background:var(--head);text-align:left;font-size:var(--fs-md);font-weight:500;color:var(--ink);box-shadow:inset 0 0 0 1px transparent}
.teamapp .rqt .sh-ic{width:34px;height:34px;border-radius:10px;background:var(--flaeche)}
.teamapp .rqt[aria-checked="true"]{background:var(--flaeche);box-shadow:inset 0 0 0 2px var(--c)}
.teamapp .rq-f{display:flex;flex-direction:column;gap:var(--sp-1)}
.teamapp .rq-f small{color:var(--tx-muted)}
.teamapp .rq-to{display:flex;gap:var(--sp-2);align-items:flex-start;padding:10px var(--sp-3);border-radius:var(--sp-3);background:var(--st-info-fl);font-size:var(--fs-md);color:var(--ink)}
.teamapp .rq-to svg{color:color-mix(in srgb,var(--st-info) 80%,var(--lila));flex:none}
.teamapp .rq-hint{margin:0;font-size:var(--fs-sm);color:var(--tx-muted);line-height:1.45}
.teamapp .rq-lead{margin:0;padding:0 20px var(--sp-2);font-size:var(--fs-md);color:var(--tx-muted);line-height:1.45}
.teamapp .rq-lead svg{width:14px;height:14px;vertical-align:-2px;transform:rotate(45deg)}
.teamapp .rq-row .sh-ic{margin-left:14px}
.teamapp .rq-row .nm{font-weight:500}
.teamapp .dialog .db{gap:14px}
.teamapp .sh-abt{display:flex;align-items:center;gap:10px;padding:var(--sp-4) 20px var(--sp-2)}
.teamapp .sh-abt .av{--s:26px;font-size:var(--fs-xxs)}
.teamapp .sh-abt b{font-size:var(--fs-lg);font-weight:var(--fw-text);color:var(--ink)}
.teamapp .sh-card{margin:0 var(--sp-4);border-radius:var(--sp-4);background:var(--grund);box-shadow:inset 0 0 0 1px var(--flaeche-tief);overflow:hidden}
.teamapp .sh-r{display:flex;align-items:center;gap:var(--sp-3);width:100%;padding:10px 14px;text-align:left;font-size:var(--fs-lg);font-weight:500;color:var(--ink)}
.teamapp .sh-r+.sh-r{border-top:1px solid color-mix(in srgb,var(--linie) 30%,var(--st-info-fl))}
.teamapp .sh-r:hover{background:color-mix(in srgb,var(--grund) 45%,var(--st-info-fl))}
.teamapp .sh-r .sh-ic{width:34px;height:34px;border-radius:10px;background:var(--flaeche);box-shadow:0 1px 3px color-mix(in srgb,var(--tm-nacht) 8%,transparent)}
.teamapp .sh-r .sh-ic svg{width:19px;height:19px}
.teamapp .sh-r small{display:block;font-size:var(--fs-sm);color:var(--tx-muted);font-weight:400}
.teamapp .sh-r em{font-style:normal;font-size:var(--fs-2xl);color:color-mix(in srgb,var(--linie-stark) 70%,var(--tm-wm-we))}
.teamapp .sh-r .grow{flex:1;min-width:0}
.teamapp .sh-abt{padding:14px 20px 7px}
.teamapp .sh-abt.lst{padding:14px 18px 2px}
.teamapp .nudged{display:flex;gap:5px;align-items:center;margin-top:6px;font-size:var(--fs-sm);font-weight:var(--fw-text);color:color-mix(in srgb,var(--akzent) 50%,var(--tm-bordeaux))}
.teamapp .nudged svg{width:14px;height:14px}
.teamapp .banner{margin:var(--sp-2) var(--sp-3) var(--sp-1);border-radius:14px;background:var(--st-info-fl);color:var(--ink);padding:var(--sp-3) var(--sp-3) var(--sp-3) 14px;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--st-info) 5%,var(--st-info-fl))}
.teamapp .banner .bi{width:40px;height:40px;background:var(--flaeche);color:color-mix(in srgb,var(--st-info) 80%,var(--lila));box-shadow:0 1px 3px color-mix(in srgb,color-mix(in srgb,var(--st-info) 55%,var(--lila)) 18%,transparent)}
.teamapp .banner .t{font-size:var(--fs-lg)}
.teamapp .banner .t button{color:color-mix(in srgb,var(--st-info) 80%,var(--lila));text-decoration:none;font-weight:var(--fw-text)}
.teamapp .banner .x{color:var(--icon)}
.teamapp .types button{height:30px;font-size:var(--fs-md);box-shadow:inset 0 0 0 1px var(--tm-wm-linie);color:var(--icon)}
.teamapp .types button[aria-pressed="true"]{box-shadow:inset 0 0 0 1.5px var(--green)}
.teamapp .rail .rb[aria-current="true"]{background:var(--tm-wm-linie)}
.teamapp .chip[aria-pressed="true"]{box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--st-ok) 25%,var(--st-ok-fl))}
.teamapp .host b{font-weight:var(--fw-stark);letter-spacing:-.01em}
.teamapp .vorort{display:inline-flex;gap:6px;align-items:center;height:30px;padding:0 var(--sp-3);margin-right:6px;border-radius:999px;background:var(--st-ok-fl);color:var(--green-d);font-size:var(--fs-md);font-weight:var(--fw-text);white-space:nowrap}
.teamapp .vorort.part{background:var(--akzent-weich);color:color-mix(in srgb,var(--fokus) 80%,var(--st-gefahr))}
.teamapp .vorort svg{width:var(--sp-4);height:var(--sp-4)}
.teamapp .rq-auto{padding:10px var(--sp-3);border-radius:var(--sp-3);background:var(--head)}
.teamapp .rq-auto small{color:var(--tx-muted);font-size:var(--fs-sm)}
.teamapp .rcount svg{width:13px;height:13px;vertical-align:-2px}
.teamapp .rq-all{display:flex;gap:var(--sp-2);align-items:center;justify-content:center;margin:var(--sp-1) var(--sp-4) 6px;height:38px;width:calc(100% - var(--sp-6));border-radius:var(--sp-3);background:var(--st-gefahr-fl);color:var(--crit);font-weight:var(--fw-text);font-size:var(--fs-md)}
.teamapp .rq-all svg{width:var(--sp-4);height:var(--sp-4)}
.teamapp .ph-hero .hm{position:relative;overflow:hidden}
.teamapp .ph-hero .wm{position:absolute;right:-14px;bottom:-22px;width:120px;height:120px;opacity:.1;color:var(--tm-auf-nacht)}
.teamapp .ph-hero .hc{display:flex;gap:var(--sp-2);padding:0 18px 14px}
.teamapp .ph-hero .hc button,.teamapp .ph-hero .hc .in{display:inline-flex;gap:6px;align-items:center;height:36px;padding:0 14px;border-radius:999px;background:color-mix(in srgb,var(--tm-auf-nacht) 16%,transparent);color:var(--tm-auf-nacht);font-size:var(--fs-md);font-weight:var(--fw-text);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--tm-auf-nacht) 22%,transparent)}
.teamapp .ph-hero .hc .go{background:var(--flaeche);color:color-mix(in srgb,var(--st-ok) 80%,var(--st-info));box-shadow:0 2px var(--sp-2) color-mix(in srgb,var(--tinte) 12%,transparent)}
.teamapp .ph-hero .hc svg{width:17px;height:17px}
.teamapp .ph-hero .hc button,.teamapp .ph-hero .hc .in{white-space:nowrap}
.teamapp .ph-hero .wm{opacity:.08}
.teamapp .ph-hero .hc .in{background:color-mix(in srgb,var(--tm-auf-nacht) 20%,transparent)}
.teamapp .sh-quick{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:0 var(--sp-4) var(--sp-1)}
.teamapp .qt{display:flex;flex-direction:column;justify-content:space-between;gap:14px;padding:14px;border-radius:20px;min-height:118px;text-align:left;background:color-mix(in srgb,var(--c) 15%,var(--flaeche));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--c) 14%,var(--flaeche));transition:transform .12s}
.teamapp .qt:active{transform:scale(.97)}
.teamapp .qt .qi{width:var(--tap);height:var(--tap);border-radius:14px;background:var(--c);color:var(--tm-auf-nacht);display:grid;place-items:center;box-shadow:0 var(--sp-2) var(--sp-4) -8px var(--c)}
.teamapp .qt .qi svg{width:var(--sp-5);height:var(--sp-5)}
.teamapp .qt b{display:block;font-size:var(--fs-lg);font-weight:var(--fw-text);color:var(--ink);line-height:1.2;letter-spacing:-.01em}
.teamapp .qt small{display:block;font-size:var(--fs-sm);color:var(--tx-muted);margin-top:3px;font-weight:500}
.teamapp .sh-dept{margin:0 var(--sp-4);border-radius:20px;background:var(--panel);box-shadow:0 1px 2px color-mix(in srgb,var(--tm-nacht) 5%,transparent),inset 0 0 0 1px var(--tm-wm-linie);overflow:hidden}
.teamapp .dr{display:flex;gap:var(--sp-3);padding:13px 14px;align-items:flex-start}
.teamapp .dr+.dr{border-top:1px solid color-mix(in srgb,var(--grund) 55%,var(--st-info-fl))}
.teamapp .dr>.av{--s:36px;font-size:var(--fs-sm)}
.teamapp .dr .grow{flex:1;min-width:0}
.teamapp .dr b{display:block;font-size:var(--fs-lg);font-weight:var(--fw-text);color:var(--ink);margin:1px 0 var(--sp-2)}
.teamapp .dr .ch{display:flex;flex-wrap:wrap;gap:6px}
.teamapp .dr .ch button{display:inline-flex;gap:6px;align-items:center;height:34px;padding:0 13px 0 9px;border-radius:999px;background:color-mix(in srgb,var(--c) 8%,var(--flaeche));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--c) 16%,var(--flaeche));color:var(--ink);font-size:var(--fs-md);font-weight:500}
.teamapp .dr .ch button:active{transform:scale(.97)}
.teamapp .dr .ch svg{width:17px;height:17px;color:var(--c)}
.teamapp .ph-sheet .sh{background:color-mix(in srgb,var(--flaeche) 90%,var(--nacht-dunst))}
.teamapp .ph-sheet .sh-h{background:color-mix(in srgb,var(--flaeche) 90%,var(--nacht-dunst))}
.teamapp .brett-new{display:inline-flex;gap:var(--sp-2);align-items:center;height:42px;padding:0 20px;border-radius:999px}
.teamapp .brett-new svg{width:18px;height:18px}
.teamapp .phone .daypill{position:static}
.teamapp .phone .bub.hb>.meta{float:none;display:flex;justify-content:flex-end;margin:var(--sp-1) -2px 0 0;top:0}
.teamapp .phone .bub.hb .ph-big{margin-top:var(--sp-2);margin-bottom:2px}
.teamapp .phone .tcard{box-shadow:none;background:color-mix(in srgb,var(--c) 7%,var(--flaeche));padding:10px var(--sp-3) 11px}
.teamapp .phone .tcard .th{margin-bottom:6px}
.teamapp .phone .bub{border-radius:var(--sp-3)}
.teamapp .phone .m.first .bub{border-top-left-radius:var(--sp-1)}
.teamapp .phone .m.me.first .bub{border-top-left-radius:var(--sp-3);border-top-right-radius:var(--sp-1)}
.teamapp .phone .label{font-size:var(--fs-sm);margin-bottom:var(--sp-1)}
.teamapp .rq-one{display:flex;align-items:center;gap:var(--sp-2);margin-top:10px;padding:var(--sp-2) var(--sp-2) var(--sp-2) 10px;border-radius:var(--sp-3);background:var(--flaeche);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--linie-stark) 20%,var(--st-info-fl));font-size:var(--fs-md)}
.teamapp .rq-one b{font-weight:var(--fw-text)}
.teamapp .rq-one i{font-style:normal;color:var(--tx-muted)}
.teamapp .rq-one i.ok{color:var(--green-d);font-weight:var(--fw-text)}
.teamapp .rq-one i.late{color:var(--crit);font-weight:var(--fw-text)}
.teamapp .rq-one small{display:inline-flex;gap:3px;align-items:center;color:var(--faint);font-size:var(--fs-sm)}
.teamapp .rq-one small svg{width:13px;height:13px}
.teamapp .rq-one button{margin-left:auto;display:inline-flex;gap:5px;align-items:center;height:30px;padding:0 var(--sp-3);border-radius:999px;background:var(--tm-sand-fl);color:var(--green-d);font-weight:var(--fw-text);font-size:var(--fs-md)}
.teamapp .rq-one button svg{width:15px;height:15px}
.teamapp .ast{flex:none;font-size:var(--fs-xs);font-weight:var(--fw-stark);padding:3px 9px;border-radius:999px;white-space:nowrap}
.teamapp .ast.or{background:var(--akzent-weich);color:color-mix(in srgb,var(--akzent) 60%,var(--tm-bordeaux))}
.teamapp .ast.bl{background:var(--st-info-fl);color:color-mix(in srgb,var(--st-info) 35%,var(--lila))}
.teamapp .ast.gr{background:var(--st-ok-fl);color:var(--green-d)}
.teamapp .ast.rd{background:var(--st-gefahr-fl);color:var(--crit)}
.teamapp .ast.gy{background:color-mix(in srgb,var(--grund) 45%,var(--st-info-fl));color:var(--tx-muted)}
.teamapp .an-row .nm{font-weight:500}
.teamapp .an-av{position:relative;margin-left:13px;flex:none}
.teamapp .an-t{position:absolute;right:-8px;bottom:-6px;width:18px;height:18px;border-radius:50%;background:var(--c);color:var(--tm-auf-nacht);display:grid;place-items:center;box-shadow:0 0 0 2px var(--panel)}
.teamapp .an-t svg{width:11px;height:11px}
.teamapp .an-row .body{margin-left:var(--sp-1)}
.teamapp .an-db{gap:var(--sp-3)}
.teamapp .an-who{display:flex;gap:var(--sp-3);align-items:center}
.teamapp .an-who b{display:block;font-size:var(--fs-lg)}
.teamapp .an-who small{display:block;color:var(--tx-muted);font-size:var(--fs-md)}
.teamapp .an-who .av{--s:var(--sp-7)}
.teamapp .an-card{display:flex;gap:var(--sp-3);padding:14px;border-radius:14px;background:color-mix(in srgb,var(--c) 7%,var(--flaeche));font-size:var(--fs-lg);line-height:1.45}
.teamapp .an-card .sh-ic{background:var(--flaeche);color:var(--c)}
.teamapp .an-main{font-weight:var(--fw-text);font-size:var(--fs-lg)}
.teamapp .an-mut{color:var(--tx-muted);font-size:var(--fs-md);margin-top:var(--sp-1)}
.teamapp .an-plan{display:flex;gap:var(--sp-2);align-items:flex-start;padding:10px var(--sp-3);border-radius:var(--sp-3);font-size:var(--fs-md);line-height:1.4;background:var(--st-info-fl);color:color-mix(in srgb,var(--st-info) 35%,var(--lila))}
.teamapp .an-plan svg{flex:none;width:18px;height:18px}
.teamapp .an-plan span{color:var(--ink)}
.teamapp .an-plan.warn{background:var(--akzent-weich);color:color-mix(in srgb,var(--akzent) 60%,var(--tm-bordeaux))}
.teamapp .an-plan.rd{background:var(--st-gefahr-fl);color:var(--crit)}
.teamapp .an-hist{display:flex;flex-direction:column;gap:0;padding:2px 0 0 var(--sp-1)}
.teamapp .an-hist>div{display:flex;gap:10px;align-items:center;font-size:var(--fs-md);position:relative;padding:5px 0}
.teamapp .an-hist>div:not(:last-child)::after{content:'';position:absolute;left:var(--sp-1);top:19px;height:var(--sp-4);width:2px;background:color-mix(in srgb,var(--st-info-fl) 95%,var(--tm-gold-mitte))}
.teamapp .an-hist i{width:10px;height:10px;border-radius:50%;background:color-mix(in srgb,var(--st-info) 30%,var(--tm-sand-fl));flex:none}
.teamapp .an-hist i.gr{background:var(--green)}
.teamapp .an-hist i.rd{background:var(--crit)}
.teamapp .an-hist i.bl{background:color-mix(in srgb,var(--st-info) 80%,var(--lila))}
.teamapp .an-hist i.or{background:color-mix(in srgb,var(--akzent) 80%,var(--tm-bordeaux))}
.teamapp .an-hist b{font-weight:var(--fw-text)}
.teamapp .an-hist span{color:var(--tx-muted)}
.teamapp .an-tx{padding:0 var(--sp-5)}
.teamapp .an-acts{gap:var(--sp-2)}
.teamapp .an-acts .grow{flex:1}
.teamapp .btn.bad{color:var(--crit);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--st-gefahr) 25%,var(--tm-bordeaux-fl))}
.teamapp .an-note{display:flex;gap:var(--sp-2);align-items:center;margin:0 var(--sp-5) 20px;padding:10px var(--sp-3);border-radius:var(--sp-3);background:var(--head);color:var(--tx-muted);font-size:var(--fs-md)}
.teamapp .an-note svg{width:var(--sp-4);height:var(--sp-4);flex:none}
.teamapp .steps .no{color:var(--crit)}
.teamapp .steps .no i{background:var(--crit)}
.teamapp .steps .q{color:color-mix(in srgb,var(--akzent) 60%,var(--tm-bordeaux))}
.teamapp .steps .q i{background:color-mix(in srgb,var(--akzent) 80%,var(--tm-bordeaux))}
.teamapp .an-acts{display:grid;grid-template-columns:1fr 1fr;gap:var(--sp-2);padding:6px var(--sp-5) 18px}
.teamapp .an-acts .btn{display:inline-flex;gap:6px;align-items:center;justify-content:center;height:var(--tap);border-radius:var(--sp-3);font-size:var(--fs-lg)}
.teamapp .an-acts .btn svg{width:18px;height:18px}
.teamapp .an-sec{grid-column:1/-1;display:flex;gap:22px;justify-content:center;padding-top:var(--sp-1)}
.teamapp .an-sec button{font-size:var(--fs-md);font-weight:var(--fw-text);color:var(--green-d)}
.teamapp .an-tx{padding:var(--sp-1) var(--sp-5) 0}
.teamapp .daypill{position:static}
.teamapp .req .rh small{white-space:nowrap;overflow:hidden;text-overflow:clip}
.teamapp .av.gimg{background-size:cover;background-position:center;background-color:var(--linie)}
.teamapp .gi-edit{position:relative;border-radius:50%;display:block;margin:0 auto}
.teamapp .gi-edit>.gi-ov{position:absolute;inset:0;border-radius:50%;background:color-mix(in srgb,var(--tm-nacht) 55%,transparent);color:var(--tm-auf-nacht);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:var(--sp-1);font-size:var(--fs-sm);font-weight:var(--fw-text);opacity:0;transition:opacity .15s;text-transform:uppercase;letter-spacing:.04em}
.teamapp .gi-edit>.gi-ov svg{width:26px;height:26px}
.teamapp .gi-edit:hover>span,.teamapp .gi-edit:focus-visible>span{opacity:1}
.teamapp .gi-db{gap:14px}
.teamapp .gi-prev{display:flex;gap:14px;align-items:center}
.teamapp .gi-prev .av{--s:72px}
.teamapp .gi-prev b{display:block;font-size:var(--fs-lg)}
.teamapp .gi-prev small{display:block;color:var(--tx-muted);font-size:var(--fs-md);margin-top:2px}
.teamapp .gi-up{display:flex;gap:var(--sp-3);align-items:center;padding:14px;border-radius:14px;border:1.5px dashed color-mix(in srgb,var(--st-ok-fl) 40%,var(--nacht-dunst));cursor:pointer;background:var(--flaeche)}
.teamapp .gi-up:hover{border-color:var(--green);background:color-mix(in srgb,var(--flaeche) 55%,var(--st-ok-fl))}
.teamapp .gi-up>svg{width:28px;height:28px;color:var(--green-d);flex:none}
.teamapp .gi-up b{display:block;font-size:var(--fs-lg)}
.teamapp .gi-up small{display:block;color:var(--tx-muted);font-size:var(--fs-sm)}
.teamapp .gi-h{font-size:var(--fs-sm);font-weight:var(--fw-text);letter-spacing:.06em;text-transform:uppercase;color:var(--tx-muted)}
.teamapp .gi-grid{display:grid;grid-template-columns:repeat(6,1fr);gap:10px}
.teamapp .gi-p{display:flex;flex-direction:column;align-items:center;gap:5px;font-size:var(--fs-xs);color:var(--tx-muted)}
.teamapp .gi-p img{width:52px;height:52px;border-radius:50%;box-shadow:0 0 0 2px var(--flaeche),0 0 0 3px transparent;transition:box-shadow .15s}
.teamapp .gi-p:hover img{box-shadow:0 0 0 2px var(--flaeche),0 0 0 3px color-mix(in srgb,var(--st-ok-fl) 40%,var(--nacht-dunst))}
.teamapp .gi-p.on img{box-shadow:0 0 0 2px var(--flaeche),0 0 0 var(--sp-1) var(--green)}
.teamapp .gi-del{display:inline-flex;gap:6px;align-items:center;color:var(--crit);font-weight:500;font-size:var(--fs-lg);align-self:flex-start}
.teamapp .gi-del svg{width:18px;height:18px}
.teamapp .bub .rq-one{flex-wrap:wrap}
.teamapp .rq-one b,.teamapp .rq-one i,.teamapp .rq-one button{white-space:nowrap}
@media (max-width:520px){
 .teamapp .gi-grid{grid-template-columns:repeat(3,1fr)}
}
.teamapp .aufg-l{display:flex;align-items:center;gap:var(--sp-2);width:100%;margin:var(--sp-2) 0 2px;padding:7px 10px;border-radius:10px;background:var(--tm-sand-fl);color:var(--green-d);font-size:var(--fs-md);font-weight:var(--fw-text);text-align:left}
.teamapp .aufg-l:hover{background:var(--st-ok-fl)}
.teamapp .aufg-l>svg{width:var(--sp-4);height:var(--sp-4)}
.teamapp .aufg-l .ast{font-size:var(--fs-xs);padding:2px var(--sp-2)}
.teamapp .as-hint{display:inline-flex;align-items:center;gap:5px;font-size:var(--fs-sm);color:var(--tx-muted);padding:0 var(--sp-1);white-space:nowrap}
.teamapp .as-hint svg{width:15px;height:15px}
.teamapp .as-hint.on{color:var(--green-d);font-weight:var(--fw-text)}
.teamapp .au-db{gap:var(--sp-3)}
.teamapp .au-mod{display:flex;align-items:center;gap:var(--sp-2);padding:var(--sp-2) 10px var(--sp-2) var(--sp-3);border-radius:var(--sp-3);background:var(--head);font-size:var(--fs-md);color:var(--tx-muted)}
.teamapp .au-mod svg{width:var(--sp-4);height:var(--sp-4);color:var(--green-d)}
.teamapp .au-mod b{color:var(--ink)}
.teamapp .au-mod button{margin-left:auto;color:var(--green-d);font-weight:var(--fw-text);font-size:var(--fs-md)}
.teamapp .au-t{font-size:var(--fs-xl);font-weight:var(--fw-text);line-height:1.35}
.teamapp .au-chips{display:flex;flex-wrap:wrap;gap:6px}
.teamapp .au-chips .ast{display:inline-flex;align-items:center;gap:var(--sp-1)}
.teamapp .au-chips svg{width:13px;height:13px}
.teamapp .au-kv{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;font-size:var(--fs-lg)}
.teamapp .au-kv span{color:var(--tx-muted)}
.teamapp .au-kv b{font-weight:500}
.teamapp .au-jump{margin-left:6px;color:var(--link);font-size:var(--fs-md);font-weight:500}
.teamapp .au-steps{display:grid;grid-template-columns:repeat(4,1fr);gap:var(--sp-1);font-size:var(--fs-sm);color:var(--faint)}
.teamapp .au-steps span{display:flex;flex-direction:column;gap:6px}
.teamapp .au-steps i{height:var(--sp-1);border-radius:2px;background:color-mix(in srgb,var(--st-info-fl) 95%,var(--tm-gold-mitte))}
.teamapp .au-steps .on{color:var(--green-d);font-weight:var(--fw-text)}
.teamapp .au-steps .on i{background:var(--green)}
.teamapp .au-steps .q{color:color-mix(in srgb,var(--akzent) 60%,var(--tm-bordeaux))}
.teamapp .au-steps .q i{background:color-mix(in srgb,var(--akzent) 80%,var(--tm-bordeaux))}
.teamapp .au-steps .off{color:var(--faint)}
.teamapp .au-steps .off i{background:color-mix(in srgb,var(--grund) 80%,var(--st-info))}
.teamapp .au-row{display:flex;align-items:center;gap:10px;width:100%;padding:10px var(--sp-1);border-top:1px solid var(--line);text-align:left}
.teamapp .au-row:first-of-type{border-top:0}
.teamapp .au-row:hover{background:var(--hover)}
.teamapp .au-row b{display:block;font-weight:500;font-size:var(--fs-lg)}
.teamapp .au-row small{display:block;color:var(--tx-muted);font-size:var(--fs-sm)}
.teamapp .au-src{display:inline-flex;gap:var(--sp-1);align-items:center;font-size:var(--fs-xs);font-weight:var(--fw-text);color:var(--green-d);background:var(--tm-sand-fl);padding:3px var(--sp-2);border-radius:999px}
.teamapp .au-src svg{width:13px;height:13px}
.teamapp .au-sm{display:block;color:var(--tx-muted);font-size:var(--fs-sm);font-weight:400}
.teamapp .au-wait{color:color-mix(in srgb,var(--akzent) 60%,var(--tm-bordeaux));font-weight:500}
.teamapp .au-prow .nm{font-weight:500}.teamapp .au-prow+.btn{display:block;box-sizing:border-box;height:auto;min-height:var(--tap,44px);max-width:calc(100% - 92px - var(--sp-4));margin:var(--sp-1) var(--sp-4) var(--sp-3) 92px;padding:var(--sp-2) var(--sp-4);font-size:var(--fs-md);line-height:1.3;text-align:center;white-space:normal}
.teamapp .rail{width:80px;padding:14px 0 var(--sp-3);gap:2px;background:var(--grund)}
.teamapp .rail .rb{width:72px;height:auto;border-radius:14px;display:flex;flex-direction:column;align-items:center;gap:var(--sp-1);padding:6px 0 var(--sp-2);color:color-mix(in srgb,var(--lila-fl) 20%,var(--tm-tinte2))}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .rail .rb{background:none}
.teamapp .rail .rb .rpill{position:relative;width:52px;height:var(--sp-6);border-radius:999px;display:grid;place-items:center;transition:background .18s,color .18s}
.teamapp .rail .rb:hover .rpill{background:color-mix(in srgb,var(--tm-nacht) 6%,transparent)}
.teamapp .rail .rb[aria-current="true"] .rpill{background:var(--akzent-weich);color:color-mix(in srgb,var(--akzent-tx) 30%,var(--st-warn))}
.teamapp .rail .rb .lb{font-size:var(--fs-xxs);font-weight:500;color:var(--tx-muted);white-space:nowrap;letter-spacing:.01em;line-height:1}
.teamapp .rail .rb[aria-current="true"] .lb{color:var(--tm-nacht);font-weight:var(--fw-text)}
.teamapp .rail svg.ro{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.teamapp .rail .rb[aria-current="true"] svg.ro{stroke-width:2.1}
.teamapp .rail .rb .c{top:-4px;right:0;left:auto;min-width:18px;height:18px;padding:0 5px;font-size:var(--fs-xxs);font-weight:var(--fw-stark);border:2px solid var(--grund);background:color-mix(in srgb,var(--akzent) 55%,var(--st-warn));letter-spacing:0;box-shadow:none}
.teamapp .rail .rb .c.k{background:var(--tm-nacht)}
.teamapp .rail .rb .c[data-r]{background:var(--st-gefahr)}
.teamapp .rail .rsep{width:28px;height:1px;background:var(--linie);margin:6px 0}
.teamapp .rail .rb.sm{padding:var(--sp-1) 0}
.teamapp .rail .rb.sm .rpill{width:var(--tap);height:36px;border-radius:var(--sp-3)}
.teamapp .rail .rb.me{padding:6px 0 2px}
.teamapp .rail .rb.me .av{box-shadow:0 0 0 2px var(--flaeche),0 0 0 3px var(--linie-stark)}
.teamapp .rail .rb.me[aria-current="true"] .av{box-shadow:0 0 0 2px var(--flaeche),0 0 0 3px color-mix(in srgb,var(--akzent) 55%,var(--st-warn))}
.teamapp.embed{background:var(--flaeche);overflow:hidden}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .embed .host, .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .embed #app, .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .embed .phcap, .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .embed .hw, .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .embed .ph-sb, .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .embed .phoneWrap>:not(.device){display:none}
.teamapp .embed .shell{height:100vh;height:100dvh}
.teamapp .embed .phoneWrap{position:fixed;inset:0;background:var(--flaeche);display:block}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .embed .phoneWrap{padding:0}
.teamapp .embed .device{max-width:none}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .embed .device{width:100%;height:100vh;height:100dvh;min-height:0;padding:0;border-radius:0;box-shadow:none;background:none}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .embed .device::before, .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .embed .device::after{display:none}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .embed .device .phone{border-radius:0;border:0;box-shadow:none;width:100%;height:100%;min-height:0}
.teamapp .embed .ph-nav.top{border:0;background:transparent;padding:0 14px var(--sp-2);gap:6px;justify-content:flex-start;flex:none}
.teamapp .embed .ph-nav.top button{flex:1;flex-direction:row;justify-content:center;gap:6px;height:38px;padding:0 10px;border-radius:999px;background:var(--grund);font-size:var(--fs-md);font-weight:var(--fw-text);color:var(--icon)}
.teamapp .embed .ph-nav.top button svg{width:20px;height:20px;padding:0}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .embed .ph-nav.top button svg{background:none}
.teamapp .embed .ph-nav.top button[aria-current="true"]{background:color-mix(in srgb,var(--akzent) 20%,var(--akzent-weich));color:var(--green-d)}
.teamapp .embed .ph-nav.top .c{position:static;margin-left:2px}
.teamapp .embed .plusw.fab{position:absolute;right:var(--sp-4);bottom:18px;z-index:30;flex-direction:row;gap:var(--sp-2);height:54px;padding:0 20px 0 14px;border-radius:20px;background:color-mix(in srgb,var(--st-ok) 85%,var(--st-ok-fl));color:var(--tm-auf-nacht);font-size:var(--fs-lg);font-weight:var(--fw-stark);box-shadow:0 10px var(--sp-5) -8px color-mix(in srgb,color-mix(in srgb,var(--st-ok) 85%,var(--nacht-dunst)) 60%,transparent)}
.teamapp .embed .plusw.fab .plus{width:30px;height:30px;border-radius:10px}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .embed .plusw.fab .plus{background:color-mix(in srgb,var(--tm-auf-nacht) 18%,transparent);box-shadow:none}
.teamapp .embed .plusw.fab .plus svg{width:22px;height:22px}
.teamapp .embed .plusw.fab span:not(.plus){color:var(--tm-auf-nacht)}
.teamapp .embed .list{padding-bottom:90px}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .embed .phone::after{display:none}
.teamapp .wide2{display:grid;grid-template-columns:400px minmax(0,1fr);flex:1;min-height:0}
.teamapp .wl{display:flex;flex-direction:column;min-height:0;border-right:1px solid var(--line);position:relative;overflow:hidden}
.teamapp .wl .list{flex:1;min-height:0;overflow-y:auto}
.teamapp .wr{display:flex;flex-direction:column;min-height:0;position:relative}
.teamapp .wr .ph-ch .ib[data-a="w-back"]{display:none}
.teamapp .wempty{margin:auto;max-width:380px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px;color:var(--tx-muted);padding:var(--sp-5)}
.teamapp .wempty .sh-ic{width:56px;height:56px;border-radius:18px}
.teamapp .wempty b{color:var(--ink);font-size:var(--fs-xl)}
.teamapp .embed .plusw.fab,.teamapp .plusw.fab{align-items:center;white-space:nowrap;z-index:9;margin:0}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .embed .plusw.fab, .teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .plusw.fab{display:inline-flex;width:auto}
.teamapp .embed .ph-nav.top{overflow-x:auto;scrollbar-width:none}
.teamapp .embed .ph-nav.top button{flex:none;white-space:nowrap;padding:0 14px}
.teamapp .embed .ph-nav.top button br{display:none}
@media (min-width:761px){
 .teamapp .embed .ph-sheet{align-items:center;justify-content:center;padding:var(--sp-5)}
 .teamapp .embed .ph-sheet .sh{max-width:560px;border-radius:var(--sp-5);max-height:86%}
}
.teamapp .embed .ph-top{height:64px;padding:0 10px 0 20px}
.teamapp .embed .ph-top>b{font-size:var(--fs-4xl);letter-spacing:-.02em;flex:1}
.teamapp .embed .ph-nav.top{display:flex;gap:6px;padding:0 var(--sp-4) var(--sp-3);overflow:visible}
.teamapp .embed .ph-nav.top button{flex:1 1 auto;min-width:0;height:36px;padding:0 10px;gap:5px;font-size:var(--fs-md);font-weight:var(--fw-text);background:var(--grund);color:color-mix(in srgb,var(--lila-fl) 20%,var(--tm-tinte2));transition:background .15s}
.teamapp .embed .ph-nav.top button:hover{background:color-mix(in srgb,var(--akzent) 5%,var(--st-info-fl))}
.teamapp .embed .ph-nav.top button svg{flex:none}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .embed .ph-nav.top button svg{width:17px;height:17px}
.teamapp .embed .ph-nav.top button[aria-current="true"]{background:color-mix(in srgb,var(--akzent) 20%,var(--akzent-weich));color:color-mix(in srgb,var(--st-ok) 75%,var(--tm-nacht3))}
.teamapp .embed .ph-nav.top button[aria-current="true"] svg{color:color-mix(in srgb,var(--st-ok) 75%,var(--tm-nacht3))}
.teamapp .embed .ph-nav.top .c{position:static;min-width:19px;height:19px;padding:0 5px;font-size:var(--fs-xs);margin:0}
.teamapp .embed .ph-note{margin:0 var(--sp-4) var(--sp-3);padding:var(--sp-2) 6px var(--sp-2) var(--sp-2);gap:10px;border-radius:var(--sp-4);background:color-mix(in srgb,var(--flaeche) 40%,var(--st-info-fl));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--st-info) 10%,var(--st-info-fl));font-size:var(--fs-md)}
.teamapp .embed .ph-note>svg{padding:var(--sp-2);background:var(--flaeche);border-radius:50%;box-shadow:0 1px 3px color-mix(in srgb,color-mix(in srgb,var(--st-info) 55%,var(--lila)) 18%,transparent)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .embed .ph-note>svg{width:34px;height:34px}
.teamapp .embed .ph-note span{line-height:1.35;color:color-mix(in srgb,var(--auf-akzent) 55%,var(--st-info))}
.teamapp .embed .ph-note button[data-a="w-enable"]{height:30px;padding:0 var(--sp-3);border-radius:999px;background:color-mix(in srgb,var(--st-info) 80%,var(--lila));color:var(--tm-auf-nacht);font-size:var(--fs-sm);font-weight:var(--fw-text);flex:none}
.teamapp .embed .ph-note .ib{width:30px;height:30px;color:color-mix(in srgb,var(--st-info) 35%,var(--tm-wm-we))}
.teamapp .plusw.hdr{flex-direction:row;align-items:center;gap:6px;height:38px;margin:0 var(--sp-1) 0 0;padding:0 15px 0 9px;border-radius:999px;background:color-mix(in srgb,var(--st-ok) 85%,var(--st-ok-fl));color:var(--tm-auf-nacht);font-size:var(--fs-md);font-weight:var(--fw-stark);white-space:nowrap;box-shadow:0 6px 14px -6px color-mix(in srgb,color-mix(in srgb,var(--st-ok) 85%,var(--nacht-dunst)) 55%,transparent)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .plusw.hdr{display:inline-flex;width:auto}
.teamapp .plusw.hdr .plus{width:22px;height:22px}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .plusw.hdr .plus{background:none;box-shadow:none}
.teamapp .plusw.hdr .plus svg{width:20px;height:20px}
.teamapp .plusw.hdr:hover{filter:brightness(1.05)}
.teamapp .embed .plusw.fab{height:50px;padding:0 18px 0 var(--sp-3);border-radius:18px;font-size:var(--fs-lg);right:14px;bottom:14px}
.teamapp .embed .wl .list{padding-bottom:var(--sp-4)}
.teamapp .embed .wr .ph-ch{border-left:0}
.teamapp .ph-note span b{display:block;font-weight:var(--fw-text);font-size:var(--fs-md)}
.teamapp .ph-note span small{display:block;color:var(--tx-muted);font-size:var(--fs-sm)}
.teamapp .embed .ph-note span b{color:var(--tm-nacht)}
@media (max-width:440px){
 .teamapp .embed .ph-nav.top button svg{display:none}
 .teamapp .embed .ph-nav.top button{padding:0 var(--sp-2);gap:6px}
}
.teamapp .embed .ph-top .plusw.hdr{margin-right:2px}
@media (max-width:440px){
 .teamapp .embed .ph-note>svg{display:none}
 .teamapp .embed .ph-note{padding-left:14px}
 .teamapp .embed .ph-note span b,.teamapp .embed .ph-note span small{white-space:nowrap;overflow:hidden;text-overflow:clip}
}
@media (min-width:761px){
 .teamapp .embed .ph-sheet .sh-grab{display:none}
 .teamapp .embed .ph-sheet .sh{padding-top:10px}
}
.teamapp .embed .wide2{grid-template-columns:420px minmax(0,1fr)}
.teamapp .phone .ph-comp.wa{position:relative;background:transparent;border-top:0;padding:6px 6px 10px 6px;gap:6px;align-items:flex-end}
.teamapp .wa-pill{flex:1;min-width:0;display:flex;align-items:flex-end;background:var(--flaeche);border-radius:26px;box-shadow:0 1px 1px color-mix(in srgb,var(--tm-nacht) 10%,transparent);min-height:var(--sp-7);padding:0 var(--sp-1)}
.teamapp .wa-pill .ib{width:40px;height:var(--sp-7);color:color-mix(in srgb,var(--lila-fl) 20%,var(--tm-tinte2));flex:none;border-radius:50%}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .wa-pill .ib{margin:0}
.teamapp .wa-pill .ib svg{width:var(--sp-5);height:var(--sp-5)}
.teamapp .wa-pill .ib[aria-pressed="true"]{color:var(--green-d)}
.teamapp .wa-pill textarea{flex:1;min-width:0;border:0;outline:0;background:none;resize:none;padding:14px var(--sp-1) 13px;max-height:110px;line-height:21px;font-size:var(--fs-lg);font-family:inherit;color:var(--ink)}
.teamapp .wa-pill textarea::placeholder{color:color-mix(in srgb,var(--tm-nacht3) 15%,var(--tm-blass))}
.teamapp .wa-pill.typing .wcam{display:none}
.teamapp .phone .ph-comp.wa .sendc.big{width:var(--sp-7);height:var(--sp-7);flex:none;box-shadow:0 1px 2px color-mix(in srgb,var(--tm-nacht) 18%,transparent)}
.teamapp .phone .ph-comp.wa .sendc.big svg{width:var(--sp-5);height:var(--sp-5)}
.teamapp .wa-emo{position:absolute;left:var(--sp-2);right:var(--sp-2);bottom:100%;margin-bottom:var(--sp-1);display:grid;grid-template-columns:repeat(6,1fr);gap:2px;padding:var(--sp-2);background:var(--flaeche);border-radius:18px;box-shadow:0 var(--sp-2) var(--sp-5) -8px color-mix(in srgb,var(--tm-nacht) 30%,transparent);animation:shUp .15s ease-out}
.teamapp .wa-emo button{height:42px;font-size:var(--fs-3xl);border-radius:var(--sp-3)}
.teamapp .wa-emo button:hover{background:var(--grund)}
.teamapp .embed .ph-comp.wa{padding-bottom:10px}
.teamapp .flab i{color:var(--crit);font-style:normal}
.teamapp .wpk{display:flex;flex-direction:column;gap:var(--sp-2)}
.teamapp .wpk button{display:flex;gap:var(--sp-3);align-items:flex-start;text-align:left;width:100%;padding:var(--sp-3) var(--sp-3) var(--sp-3) 14px;border-radius:14px;background:var(--panel);box-shadow:inset 0 0 0 1px var(--linie-stark);transition:box-shadow .12s,background .12s}
.teamapp .wpk button[aria-checked="true"]{box-shadow:inset 0 0 0 2px var(--green);background:color-mix(in srgb,var(--flaeche) 55%,var(--akzent-weich))}
.teamapp .pk-r{width:20px;height:20px;border-radius:50%;box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--linie) 70%,var(--st-info));flex:none;margin-top:1px;transition:box-shadow .12s}
.teamapp .wpk button[aria-checked="true"] .pk-r{box-shadow:inset 0 0 0 6px var(--green)}
.teamapp .pk-t{flex:1;min-width:0}
.teamapp .pk-t b{display:block;font-size:var(--fs-lg);font-weight:var(--fw-text);color:var(--ink)}
.teamapp .pk-t small{display:block;color:var(--tx-muted);font-size:var(--fs-sm);margin-top:2px;line-height:1.35}
.teamapp .pk-c{display:flex;flex-wrap:wrap;gap:var(--sp-1);margin-top:7px}
.teamapp .pk-c .ast{font-size:var(--fs-xs);padding:2px var(--sp-2);font-style:normal}
.teamapp .pk-dis{margin-top:var(--sp-2);font-size:var(--fs-md);color:var(--tx-muted)}
.teamapp .pk-dis summary{cursor:pointer;font-weight:var(--fw-text);padding:var(--sp-1) 2px;list-style-position:inside}
.teamapp .pk-dis div{padding:6px 2px 0 18px}
.teamapp .pk-dis b{display:block;color:var(--ink);font-weight:500;font-size:var(--fs-md)}
.teamapp .pk-dis small{font-size:var(--fs-sm)}
.teamapp .pk-empty{display:flex;gap:10px;align-items:flex-start;padding:14px;border-radius:14px;background:color-mix(in srgb,var(--flaeche) 25%,var(--akzent-weich));color:color-mix(in srgb,var(--fokus) 90%,var(--tm-bordeaux))}
.teamapp .pk-empty>svg{flex:none;width:20px;height:20px;margin-top:1px}
.teamapp .pk-empty b{display:block;color:var(--ink);font-size:var(--fs-lg)}
.teamapp .pk-empty small{display:block;color:var(--tx-muted);font-size:var(--fs-sm);margin-top:2px;line-height:1.4}
.teamapp .pk-go{margin-top:var(--sp-2);height:var(--sp-6);padding:0 14px;border-radius:999px;background:var(--flaeche);color:color-mix(in srgb,var(--akzent) 60%,var(--tm-bordeaux));font-weight:var(--fw-text);font-size:var(--fs-md);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--akzent) 45%,var(--akzent-weich))}
.teamapp .ckx{display:flex;flex-wrap:wrap;gap:6px}
.teamapp .ckx button{display:inline-flex;align-items:center;gap:6px;height:38px;padding:0 14px 0 10px;border-radius:999px;font-size:var(--fs-lg);color:var(--ink);box-shadow:inset 0 0 0 1px var(--linie-stark)}
.teamapp .ckx button svg{width:var(--sp-4);height:var(--sp-4);opacity:.25}
.teamapp .ckx button[aria-pressed="true"]{background:var(--akzent-weich);box-shadow:inset 0 0 0 1.5px var(--green);color:var(--green-d);font-weight:var(--fw-text)}
.teamapp .ckx button[aria-pressed="true"] svg{opacity:1}
.teamapp .fld-note{flex:1 1 100%;margin:-4px 0 0;font-size:var(--fs-sm);color:var(--tx-muted);line-height:1.4}
.teamapp .fld-note:empty{display:none}
.teamapp .sh-go:disabled{opacity:.45;cursor:not-allowed}
.teamapp .sh-x{margin:var(--sp-1) 0 0;padding:10px var(--sp-3);border-radius:var(--sp-3);background:color-mix(in srgb,var(--flaeche) 25%,var(--akzent-weich));color:color-mix(in srgb,var(--st-gefahr) 10%,var(--st-warn));font-size:var(--fs-md);line-height:1.4}
.teamapp .an-note.au{background:var(--akzent-weich);color:color-mix(in srgb,var(--fokus) 90%,var(--tm-bordeaux));justify-content:space-between}
.teamapp .an-note.au span{flex:1}
.teamapp .an-note.au .btn{height:34px;padding:0 14px}
.teamapp .an-acts .btn:disabled{opacity:.4;cursor:not-allowed}
.teamapp .fld>label.sh-file{display:flex;margin:0;color:var(--green-d);font-size:var(--fs-lg);font-weight:var(--fw-text)}
.teamapp .fld>label.sh-file.has{color:var(--ink);font-weight:500}
.teamapp .sh-file svg{flex:none;width:22px;height:22px}
.teamapp .has-fab{position:relative}
.teamapp .newfab{position:absolute;right:var(--sp-4);bottom:var(--sp-4);z-index:9;width:56px;height:56px;border-radius:var(--sp-4);display:grid;place-items:center;background:color-mix(in srgb,var(--akzent) 15%,var(--st-ok));color:var(--tm-auf-nacht);box-shadow:0 6px var(--sp-4) -4px color-mix(in srgb,var(--tm-nacht) 35%,transparent),0 2px var(--sp-1) color-mix(in srgb,var(--tm-nacht) 12%,transparent);transition:transform .12s,filter .12s}
.teamapp .newfab svg{width:var(--sp-5);height:var(--sp-5)}
.teamapp .newfab:hover{filter:brightness(1.06)}
.teamapp .newfab:active{transform:scale(.95)}
.teamapp .has-fab .list{padding-bottom:84px}
.teamapp .embed .newfab{right:var(--sp-4)}
.teamapp .sh-grp{margin:0 var(--sp-4);border-radius:20px;background:var(--panel);box-shadow:0 1px 2px color-mix(in srgb,var(--tm-nacht) 5%,transparent),inset 0 0 0 1px var(--tm-wm-linie);overflow:hidden}
.teamapp .ar{display:flex;align-items:center;gap:14px;width:100%;padding:var(--sp-3) var(--sp-3) var(--sp-3) 14px;text-align:left;position:relative;transition:background .12s}
.teamapp .ar+.ar::before{content:'';position:absolute;left:68px;right:0;top:0;height:1px;background:var(--flaeche-tief)}
.teamapp .ar:hover{background:var(--flaeche)}
.teamapp .ar:active{background:color-mix(in srgb,var(--flaeche) 80%,var(--nacht-dunst))}
.teamapp .ar .ai{width:42px;height:42px;border-radius:13px;display:grid;place-items:center;flex:none;background:color-mix(in srgb,var(--c) 18%,var(--flaeche));color:var(--c);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--c) 16%,var(--flaeche))}
.teamapp .ar .ai svg{width:22px;height:22px}
.teamapp .ar .at{flex:1;min-width:0}
.teamapp .ar .at b{display:block;font-size:var(--fs-lg);font-weight:var(--fw-text);color:var(--ink);letter-spacing:-.01em}
.teamapp .ar .at small{display:block;font-size:var(--fs-sm);color:var(--tx-muted);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:clip}
.teamapp .ar .chv{width:18px;height:18px;color:color-mix(in srgb,var(--st-info) 35%,var(--tm-sand-fl));flex:none}
.teamapp .sh-foot{margin:14px var(--sp-5) var(--sp-1);font-size:var(--fs-sm);color:var(--tx-muted);line-height:1.4;text-align:center}
.teamapp .phone .m{position:relative}
.teamapp .wrx-b{position:absolute;top:50%;transform:translateY(-50%);width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,var(--tm-auf-nacht) 92%,transparent);color:color-mix(in srgb,var(--lila-fl) 20%,var(--tm-tinte2));box-shadow:0 1px 3px color-mix(in srgb,var(--tm-nacht) 15%,transparent);opacity:0;pointer-events:none;transition:opacity .12s}
.teamapp .wrx-b svg{width:18px;height:18px}
.teamapp .phone .m:not(.me) .wrx-b{left:calc(100% - var(--sp-1))}
.teamapp .phone .m .bub{max-width:calc(100% - var(--tap))}
.teamapp .phone .m.me .wrx-b{right:auto;left:auto}
.teamapp .phone .m.me{flex-direction:row-reverse}
.teamapp .phone .m.me .wrx-b{position:static;transform:none;align-self:center;margin-right:6px}
.teamapp .phone .m:not(.me){display:flex;align-items:center}
.teamapp .phone .m:not(.me) .wrx-b{position:static;transform:none;margin-left:6px}
@media (hover:hover){
 .teamapp .phone .m:hover .wrx-b{opacity:1;pointer-events:auto}
}
.teamapp .phone .reacts{cursor:pointer;font:inherit}
.teamapp .phone .reacts.mine{box-shadow:0 0 0 1.5px color-mix(in srgb,var(--akzent) 20%,var(--akzent-weich)),0 1px 2px color-mix(in srgb,var(--tm-nacht) 20%,transparent)}
.teamapp .bub.rx-on{position:relative;z-index:31;box-shadow:0 0 0 2px color-mix(in srgb,color-mix(in srgb,var(--st-ok) 80%,var(--st-ok-fl)) 35%,transparent),0 var(--sp-1) 14px color-mix(in srgb,var(--tm-nacht) 18%,transparent)}
.teamapp .wrx-s{position:absolute;inset:0;z-index:30;background:color-mix(in srgb,var(--tm-nacht) 18%,transparent)}
.teamapp .wrx{position:absolute;z-index:32;background:var(--flaeche);border-radius:999px;padding:5px 6px;box-shadow:0 10px 30px -8px color-mix(in srgb,var(--tm-nacht) 35%,transparent),0 2px 6px color-mix(in srgb,var(--tm-nacht) 12%,transparent);animation:rxIn .16s ease-out}
.teamapp .wrx.more{border-radius:22px}
@keyframes rxIn{from{opacity:0;transform:scale(.85) translateY(6px)}to{opacity:1;transform:none}}
.teamapp .wrx-q{display:flex;gap:2px;align-items:center}
.teamapp .wrx button{width:42px;height:42px;border-radius:50%;font-size:var(--fs-4xl);line-height:1;display:grid;place-items:center;transition:transform .1s,background .1s}
.teamapp .wrx button:hover{transform:scale(1.18)}
.teamapp .wrx button.on{background:var(--st-ok-fl)}
.teamapp .wrx .wrx-p{width:36px;height:36px;font-size:0;background:var(--grund);color:color-mix(in srgb,var(--lila-fl) 20%,var(--tm-tinte2));margin-left:2px}
.teamapp .wrx .wrx-p svg{width:20px;height:20px}
.teamapp .wrx-all{display:grid;grid-template-columns:repeat(6,42px);gap:2px;padding:6px 0 2px;border-top:1px solid var(--flaeche-tief);margin-top:5px}
.teamapp .wrx-all[hidden]{display:none}
.teamapp .fh{display:flex;align-items:center;gap:var(--sp-3);padding:6px var(--sp-2) 6px 6px;position:sticky;top:0;z-index:2;background:var(--panel)}
.teamapp .fh .ib{flex:none}
.teamapp .fh-ic{width:42px;height:42px;border-radius:13px;display:grid;place-items:center;flex:none;background:var(--c);color:var(--tm-auf-nacht);box-shadow:0 var(--sp-2) var(--sp-4) -8px var(--c)}
.teamapp .fh-ic svg{width:23px;height:23px}
.teamapp .fh-t{flex:1;min-width:0}
.teamapp .fh-t b{display:block;font-size:var(--fs-xl);font-weight:var(--fw-text);letter-spacing:-.015em;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:clip}
.teamapp .fh-t small{display:block;font-size:var(--fs-sm);color:var(--tx-muted);margin-top:1px}
.teamapp .fh-route{display:flex;gap:var(--sp-2);align-items:flex-start;margin:2px 20px var(--sp-1);padding:10px var(--sp-3);border-radius:14px;background:color-mix(in srgb,var(--grund) 45%,var(--st-info-fl));color:color-mix(in srgb,var(--lila-fl) 20%,var(--tm-tinte2));font-size:var(--fs-sm);line-height:1.45}
.teamapp .fh-route svg{flex:none;width:var(--sp-4);height:var(--sp-4);margin-top:1px;opacity:.8}
.teamapp .sh-form.f2{display:flex;flex-direction:column;gap:var(--sp-3);padding:10px var(--sp-4) 0}
.teamapp .f2 .fx{display:flex;flex-direction:column;gap:var(--sp-1);padding:10px 14px var(--sp-3);border-radius:var(--sp-4);background:var(--flaeche);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--st-info-fl) 95%,var(--tm-gold-mitte));transition:box-shadow .12s}
.teamapp .f2 .fx:focus-within{box-shadow:inset 0 0 0 2px var(--green)}
.teamapp .f2 .fx.bare{padding:0;background:none;box-shadow:none;gap:var(--sp-2)}
.teamapp .f2 .fx-l{font-size:var(--fs-sm);font-weight:var(--fw-text);color:var(--tx-muted);letter-spacing:.01em}
.teamapp .f2 .fx.bare>.fx-l{padding-left:var(--sp-1)}
.teamapp .f2 .fx-l i{color:var(--crit);font-style:normal;margin-left:2px}
.teamapp .f2 .fx input,.teamapp .f2 .fx textarea,.teamapp .f2 .fx select{width:100%;border:0;outline:0;background:none;padding:0;font:inherit;font-size:var(--fs-xl);color:var(--ink);height:auto;box-shadow:none}
.teamapp .f2 .fx textarea{resize:none;min-height:46px;line-height:1.4}
.teamapp .f2 .fx input::placeholder,.teamapp .f2 .fx textarea::placeholder{color:color-mix(in srgb,var(--st-ok-fl) 65%,var(--tm-nacht3))}
.teamapp .f2 .fx-in{display:flex;align-items:center;gap:var(--sp-2)}
.teamapp .f2 .fx-in.eur input{font-size:var(--fs-3xl);font-weight:var(--fw-text);letter-spacing:-.01em}
.teamapp .f2 .fx-in b{font-size:var(--fs-xl);color:color-mix(in srgb,var(--tm-nacht3) 15%,var(--tm-blass));font-weight:var(--fw-text)}
.teamapp .f2 .fx-sel{position:relative;display:flex;align-items:center}
.teamapp .f2 .fx-sel select{appearance:none;-webkit-appearance:none;padding-right:26px;cursor:pointer}
.teamapp .f2 .fx-sel svg{position:absolute;right:0;width:22px;height:22px;color:color-mix(in srgb,var(--tm-nacht3) 15%,var(--tm-blass));pointer-events:none}
.teamapp .f2 .fx.pair{flex-direction:row;align-items:stretch;gap:0;padding:0;overflow:hidden}
.teamapp .f2 .fx-d{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px;padding:10px 14px 11px;position:relative;cursor:pointer}
.teamapp .f2 .fx-d input[type=date]{font-size:var(--fs-xl);font-weight:var(--fw-text);letter-spacing:-.01em;color:var(--ink);min-height:var(--sp-5);cursor:pointer}
.teamapp .f2 .fx-d input[type=date]::-webkit-calendar-picker-indicator{opacity:.45;cursor:pointer}
.teamapp .f2 .fx-wd{font-size:var(--fs-sm);font-weight:var(--fw-text);color:var(--green-d)}
.teamapp .f2 .fx-wd.empty{display:none}
.teamapp .f2 .fx-sep{display:grid;place-items:center;width:28px;color:color-mix(in srgb,var(--st-info) 35%,var(--tm-sand-fl));flex:none;border-left:1px solid var(--flaeche-tief);border-right:1px solid var(--flaeche-tief);background:var(--flaeche)}
.teamapp .f2 .fx-sep svg{width:var(--sp-4);height:var(--sp-4)}
.teamapp .f2 .fx.pair.single .fx-d{padding-right:14px}
.teamapp .f2 .fx-d:focus-within{background:color-mix(in srgb,var(--flaeche) 55%,var(--akzent-weich))}
.teamapp .f2 .fx-sum{margin:-4px var(--sp-1) 0;font-size:var(--fs-sm);font-weight:var(--fw-text);color:var(--green-d)}
.teamapp .f2 .fx-sum.bad{color:var(--crit)}
.teamapp .f2 .seg2{display:grid;gap:6px}
.teamapp .f2 .seg2.n2{grid-template-columns:1fr 1fr}
.teamapp .f2 .seg2.n3{grid-template-columns:repeat(3,1fr)}
.teamapp .f2 .seg2.n4{grid-template-columns:1fr 1fr}
.teamapp .f2 .seg2.n5{grid-template-columns:repeat(3,1fr)}
.teamapp .f2 .seg2 button{height:var(--tap);padding:0 10px;border-radius:13px;background:var(--flaeche);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--st-info-fl) 95%,var(--tm-gold-mitte));font-size:var(--fs-lg);font-weight:500;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:clip;transition:all .12s}
.teamapp .f2 .seg2 button[aria-checked="true"]{background:var(--akzent-weich);box-shadow:inset 0 0 0 2px var(--green);color:color-mix(in srgb,var(--st-ok) 75%,var(--tm-nacht3));font-weight:var(--fw-text)}
.teamapp .f2 .fx-file{display:flex;align-items:center;gap:var(--sp-3);padding:var(--sp-3) var(--sp-3) var(--sp-3) var(--sp-3);border-radius:var(--sp-4);background:var(--flaeche);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--fokus) 5%,var(--st-info-fl));cursor:pointer;transition:box-shadow .12s,background .12s}
.teamapp .f2 .fx-file:hover{box-shadow:inset 0 0 0 1.5px var(--c)}
.teamapp .f2 .ff-ic{width:42px;height:42px;border-radius:13px;display:grid;place-items:center;flex:none;background:color-mix(in srgb,var(--c) 12%,var(--flaeche));color:var(--c)}
.teamapp .f2 .ff-ic svg{width:22px;height:22px}
.teamapp .f2 .ff-t{flex:1;min-width:0}
.teamapp .f2 .ff-t b{display:block;font-size:var(--fs-lg);font-weight:var(--fw-text);color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:clip}
.teamapp .f2 .ff-t small{display:block;font-size:var(--fs-sm);color:var(--tx-muted);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:clip}
.teamapp .f2 .ff-p{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--grund);color:color-mix(in srgb,var(--lila-fl) 20%,var(--tm-tinte2));flex:none}
.teamapp .f2 .ff-p svg{width:18px;height:18px}
.teamapp .f2 .fx-file.has{background:color-mix(in srgb,var(--flaeche) 55%,var(--akzent-weich));box-shadow:inset 0 0 0 1.5px var(--green)}
.teamapp .f2 .fx-file.has .ff-ic{background:var(--green);color:var(--tm-auf-nacht)}
.teamapp .f2 .fx-tip{display:flex;gap:var(--sp-2);align-items:flex-start;margin:0 var(--sp-1);font-size:var(--fs-sm);color:var(--tx-muted);line-height:1.45}
.teamapp .f2 .fx-tip svg{flex:none;width:var(--sp-4);height:var(--sp-4);margin-top:1px;color:color-mix(in srgb,var(--tm-nacht3) 15%,var(--tm-blass))}
.teamapp .f2 .fld-note{margin:-6px var(--sp-1) 0}
.teamapp .f2 .fx-foot{position:sticky;bottom:-28px;margin:var(--sp-1) -16px 0;padding:var(--sp-3) var(--sp-4) 28px;background:color-mix(in srgb,color-mix(in srgb,var(--flaeche) 90%,var(--nacht-dunst)) 0%,transparent);display:flex;flex-direction:column;gap:var(--sp-2);z-index:2}
.teamapp .f2 .sh-go{width:100%;height:54px;border-radius:var(--sp-4);margin:0;background:var(--green);box-shadow:0 10px 20px -10px color-mix(in srgb,color-mix(in srgb,var(--st-ok) 85%,var(--nacht-dunst)) 60%,transparent);font-size:var(--fs-lg);font-weight:var(--fw-text);letter-spacing:-.005em}
.teamapp .f2 .sh-go svg{width:20px;height:20px}
.teamapp .f2 .sh-err{margin:0;padding:10px var(--sp-3);border-radius:var(--sp-3);font-size:var(--fs-md);line-height:1.4}
.teamapp .f2 .wpk button{border-radius:var(--sp-4)}
.teamapp .ph-sheet .sh{overflow-x:hidden}
.teamapp .sh-form.f2{min-width:0}
.teamapp .f2 .fx,.teamapp .f2 .fx-d,.teamapp .f2 .fx-sel,.teamapp .f2 .fx-in{min-width:0;max-width:100%}
.teamapp .f2 .fx-d input[type=date]{width:100%;min-width:0;max-width:100%;-webkit-appearance:none;appearance:none;display:block}
.teamapp .f2 .fx-sel select{min-width:0;max-width:100%}
.teamapp .f2 .wpk,.teamapp .f2 .ckx,.teamapp .f2 .seg2{min-width:0}
.teamapp .sh-form.f2{flex-wrap:nowrap}
.teamapp .f2>*{max-width:100%;min-width:0}
.teamapp .f2>.fx-foot{position:sticky;bottom:0;max-width:none;width:auto;margin:6px -16px 0;padding:14px var(--sp-4) calc(var(--sp-4) + env(safe-area-inset-bottom,0px));background:color-mix(in srgb,color-mix(in srgb,var(--flaeche) 90%,var(--nacht-dunst)) 0%,transparent)}
.teamapp .ph-sheet .sh:has(.f2){padding-bottom:0}
.teamapp .f2>*{flex-shrink:0}
.teamapp .f2 .sh-go{flex:none;min-height:54px}
.teamapp .ph-sheet .sh>.sh-form.f2{flex-shrink:0}
.teamapp .av.pimg{background-position:center}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .av.pimg{background-size:cover;color:transparent}
.teamapp .tp{display:inline-block;font-style:normal;font-size:var(--fs-xs);font-weight:var(--fw-stark);letter-spacing:.02em;color:var(--tc,color-mix(in srgb,var(--st-info) 85%,var(--lila)));background:color-mix(in srgb,var(--tc,color-mix(in srgb,var(--st-info) 85%,var(--lila))) 12%,var(--flaeche));border-radius:999px;padding:1px 7px;margin-right:5px;vertical-align:1px}
.teamapp .lockbar{justify-content:center;gap:var(--sp-2);color:var(--tx-muted);font-size:var(--fs-lg);text-align:center;line-height:1.4}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .lockbar{padding:var(--sp-4) 18px}
.teamapp .lockbar svg{width:18px;height:18px;flex:none}
.teamapp .rolesel{max-width:100%}
.teamapp .rolesel select{max-width:220px}
.teamapp .pf-role{display:flex;align-items:center;gap:10px;padding:var(--sp-1) 20px 0;flex-wrap:wrap}
.teamapp .pf-role small{color:var(--tx-muted)}
.teamapp .pf-h{display:flex;align-items:center;gap:10px;padding:14px var(--sp-4) 6px;border-top:1px solid var(--line);background:var(--panel)}
.teamapp .pf-h b{display:block;font-size:var(--fs-lg)}
.teamapp .pf-h small{display:block;color:var(--tx-muted);font-size:var(--fs-sm)}
.teamapp .pf-akte{display:flex;align-items:center;gap:var(--sp-1);font-size:var(--fs-md);font-weight:var(--fw-text);color:var(--green-d);padding:6px 10px;border-radius:999px;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--akzent-weich) 30%,var(--tm-sand))}
.teamapp .pf-akte svg{width:var(--sp-4);height:var(--sp-4)}
.teamapp .row.pf-t{padding-left:22px}
.teamapp .pf-foto{display:grid;place-items:center;gap:var(--sp-3);padding:var(--sp-5) var(--sp-4);background:var(--rail);text-align:center}
.teamapp .pf-foto small{color:var(--tx-muted);max-width:300px}
.teamapp .pf-fa{display:flex;gap:var(--sp-2);flex-wrap:wrap;justify-content:center}
.teamapp .pf-fa .btn{display:inline-flex;align-items:center;gap:6px;cursor:pointer}
.teamapp .pf-fa svg{width:18px;height:18px}
.teamapp .gn-f{padding:0 var(--sp-5);display:flex;flex-direction:column;gap:var(--sp-3)}
.teamapp .gtyp{display:flex;flex-direction:column;gap:6px}
.teamapp .gtyp button{display:flex;flex-direction:column;align-items:flex-start;text-align:left;padding:9px var(--sp-3);border-radius:10px;box-shadow:inset 0 0 0 1px var(--line)}
.teamapp .gtyp button small{color:var(--tx-muted);font-size:var(--fs-sm)}
.teamapp .gtyp button[aria-checked="true"]{box-shadow:inset 0 0 0 2px var(--green);background:color-mix(in srgb,var(--flaeche) 55%,var(--akzent-weich))}
.teamapp .g-row{display:flex;align-items:center;gap:10px;padding:var(--sp-1) 0}
.teamapp .g-row .t{flex:1;min-width:0;display:flex;flex-direction:column}
.teamapp .g-row .t small{color:var(--tx-muted)}
.teamapp .g-row .btn svg,.teamapp .g-lese svg{width:var(--sp-4);height:var(--sp-4)}
.teamapp .g-why{display:flex;gap:6px;align-items:flex-start;margin:6px 0}
.teamapp .g-why svg{width:15px;height:15px;flex:none;margin-top:2px}
.teamapp .g-lese{display:inline-flex;align-items:center;gap:6px;margin:var(--sp-2) 0}
.teamapp .rs h4 .g-add{margin-left:auto;display:inline-flex;align-items:center;gap:3px;color:var(--green-d);font-weight:var(--fw-text);font-size:var(--fs-md)}
.teamapp .g-add svg{width:var(--sp-4);height:var(--sp-4)}
.teamapp .g-mem{display:flex;align-items:center;gap:6px}
.teamapp .g-mem>.ri{flex:1;min-width:0}
.teamapp .g-mem>.av{margin:6px 0}
.teamapp .g-mem>.t{display:flex;flex-direction:column;padding:6px var(--sp-2)}
.teamapp .g-mem>.t small{color:var(--tx-muted)}
.teamapp .g-del{color:var(--faint)}
.teamapp .rq-ge{color:color-mix(in srgb,var(--fokus) 90%,var(--tm-bordeaux));font-size:var(--fs-md)}
.teamapp .rq-ans{background:var(--flaeche);border-radius:6px;padding:5px var(--sp-2);margin:var(--sp-1) 0;font-size:var(--fs-md)}
.teamapp .rq-dok{display:flex;gap:6px;margin:6px 0}
.teamapp .rq-edit{display:inline-flex;align-items:center;gap:5px;margin-top:6px;font-size:var(--fs-md);font-weight:var(--fw-text);color:color-mix(in srgb,var(--flaeche) 5%,var(--lila))}
.teamapp .rq-edit svg{width:15px;height:15px}
.teamapp .ak-db{gap:10px}
.teamapp .ak-h{font-size:var(--fs-sm);font-weight:var(--fw-stark);letter-spacing:.06em;color:var(--tx-muted);margin-top:6px}
.teamapp .ak-ck{display:flex;align-items:center;gap:10px;padding:var(--sp-2) 10px;border-radius:10px;background:color-mix(in srgb,var(--flaeche) 90%,var(--nacht-dunst));flex-wrap:wrap}
.teamapp .ak-ck .grow{min-width:0;flex:1 1 180px}
.teamapp .ak-ck b{display:block;font-size:var(--fs-lg)}
.teamapp .ak-ck small{color:var(--tx-muted);font-size:var(--fs-sm)}
.teamapp .ak-acts{display:flex;flex-direction:column;gap:var(--sp-2)}
.teamapp .ak-acts>div{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.teamapp .ak-acts small{color:var(--tx-muted);font-size:var(--fs-sm)}
.teamapp .ak-lock{display:inline-flex;align-items:center;gap:var(--sp-1);font-size:var(--fs-sm)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .ak-lock{color:var(--faint)}
.teamapp .ak-lock svg{width:13px;height:13px}
.teamapp .btn[disabled]{opacity:.5;cursor:not-allowed}
.teamapp .sc-ma{display:flex;flex-wrap:wrap;gap:6px}
.teamapp .sc-ma label{display:inline-flex;align-items:center;gap:5px;padding:var(--sp-1) var(--sp-2);border-radius:999px;box-shadow:inset 0 0 0 1px var(--line);font-size:var(--fs-md)}
.teamapp .sc-warn{display:flex;gap:var(--sp-2);align-items:flex-start;color:color-mix(in srgb,var(--fokus) 90%,var(--tm-bordeaux))}
.teamapp .sc-warn svg{width:18px;height:18px;flex:none}
.teamapp .sc-g{display:flex;gap:var(--sp-2);align-items:center;font-size:var(--fs-lg)}
.teamapp .wtopic{display:flex;gap:6px;overflow-x:auto;padding:6px 10px 0;scrollbar-width:none;align-items:center;flex-wrap:nowrap;background:transparent}
.teamapp .wtopic::-webkit-scrollbar{display:none}
.teamapp .wtopic span{font-size:var(--fs-sm);color:var(--tx-muted);flex:none}
.teamapp .wtopic button{flex:none;font-size:var(--fs-sm);font-weight:var(--fw-text);padding:5px 10px;border-radius:999px;background:var(--flaeche);color:var(--tc);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--tc) 30%,var(--flaeche))}
.teamapp .wtopic button[aria-checked="true"]{background:var(--tc);color:var(--tm-auf-nacht);box-shadow:none}
.teamapp .tq-card{margin:6px var(--sp-3);padding:10px var(--sp-3);border-radius:var(--sp-3);background:color-mix(in srgb,var(--flaeche) 60%,var(--st-info-fl));box-shadow:inset 3px 0 0 color-mix(in srgb,var(--akzent) 15%,var(--st-info));display:flex;flex-direction:column;gap:3px;font-size:var(--fs-lg)}
.teamapp .tq-card small{color:var(--tx-muted)}
.teamapp .tq-g{font-size:var(--fs-md)}
.teamapp .tq-hint{font-size:var(--fs-sm);color:var(--tx-muted)}
.teamapp .tq-ok{color:var(--green-d);font-weight:var(--fw-text);font-size:var(--fs-md)}
.teamapp .tq-no{color:var(--crit);font-weight:var(--fw-text);font-size:var(--fs-md)}
.teamapp .tans{margin-top:var(--sp-1);font-size:var(--fs-md);color:var(--ink);font-style:italic}
.teamapp .wzur{margin-left:6px;font-size:var(--fs-lg)}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .wzur{padding:0 10px;flex:0 0 auto;color:var(--tx-muted)}
.teamapp .ph-big .ok.mut{color:var(--tx-muted);font-weight:500;font-size:var(--fs-md)}
.teamapp .mini-ctx{background:color-mix(in srgb,var(--flaeche) 90%,var(--nacht-dunst));border-radius:10px;padding:9px 11px;font-size:var(--fs-md);color:var(--tx-muted);display:flex;flex-direction:column;gap:2px}
.teamapp .mini-ctx .b{color:var(--ink);font-weight:var(--fw-text)}
.teamapp .sc-tel{font-size:var(--fs-sm);font-weight:var(--fw-text);color:color-mix(in srgb,var(--st-info) 80%,var(--lila));margin:var(--sp-1) 0}
.teamapp .sc-g{font-size:var(--fs-md);color:var(--ink);margin:3px 0}
.teamapp .sc-g.q{color:color-mix(in srgb,var(--akzent) 70%,var(--tm-bordeaux));font-weight:var(--fw-text)}
.teamapp .sc-wait{font-size:var(--fs-sm);font-weight:var(--fw-stark);letter-spacing:.04em;color:color-mix(in srgb,var(--akzent) 70%,var(--tm-bordeaux));margin:var(--sp-1) 0}
.teamapp .t-row+.sc-tel,.teamapp .t-row+.sc-g,.teamapp .t-row+.sc-wait,.teamapp .t-row+.ph-big{margin-left:60px;margin-right:var(--sp-3)}
.teamapp .gi-sh{display:flex;flex-direction:column;align-items:center;gap:var(--sp-1);padding:var(--sp-2) 0 var(--sp-1);text-align:center}
.teamapp .gi-sh small{color:var(--tx-muted)}
.teamapp .gi-mem{display:flex;flex-direction:column}
.teamapp .gi-mem>div{display:flex;align-items:center;gap:10px;padding:7px var(--sp-4)}
.teamapp .gi-mem b{flex:1;font-size:var(--fs-lg)}
.teamapp .gi-mem small{color:var(--tx-muted);font-size:var(--fs-sm)}
.teamapp .sh-sec.danger{color:var(--crit)}
.teamapp .wrx-del{display:flex;align-items:center;gap:6px;justify-content:center;width:100%;padding:var(--sp-2);color:var(--crit);font-size:var(--fs-md);font-weight:var(--fw-text);border-top:1px solid var(--line)}
.teamapp .wrx-del svg{width:var(--sp-4);height:var(--sp-4)}
.teamapp .fld-note.warn{color:color-mix(in srgb,var(--fokus) 90%,var(--tm-bordeaux));background:color-mix(in srgb,var(--flaeche) 30%,var(--akzent-weich));border-radius:var(--sp-2);padding:7px 10px;font-size:var(--fs-md)}
.teamapp .fld-note.uk{color:var(--green-d);font-weight:var(--fw-text)}
.teamapp .fld-note.uk.bad{color:var(--crit)}
.teamapp .txt.del em{color:var(--tx-muted)}
.teamapp .xs{scrollbar-width:none;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain}
.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp.teamapp .xs{overflow-x:auto;overflow-y:hidden;text-overflow:clip}
.teamapp .xs::-webkit-scrollbar{display:none}
.teamapp .xs.ovf{-webkit-mask-image:var(--tinte);mask-image:var(--tinte)}
.teamapp .xs.ovf.mid{-webkit-mask-image:transparent;mask-image:transparent}
.teamapp .xs.ovf.end{-webkit-mask-image:transparent;mask-image:transparent}
.teamapp h1,.teamapp h2,.teamapp h3,.teamapp h4,.teamapp b{hyphens:auto;-webkit-hyphens:auto}
@media (max-height:520px) and (max-width:1000px){
 .teamapp .host{height:40px}
 .teamapp .left{overflow-y:auto}
 .teamapp .left .list{flex:none;overflow:visible;min-height:auto}
 .teamapp .mobnav{position:sticky;bottom:0;z-index:5}
 .teamapp .banner{display:none}
}
`;
