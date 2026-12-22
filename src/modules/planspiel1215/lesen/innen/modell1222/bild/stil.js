// C2-PS-INTERIEURS-3 · 22.12.2026 — la feuille du bâtiment ouvert. Jetons de la ville (NACHT de host/PlanspielTor.jsx) ; rem seulement,
// chaque règle porte « .el » devant : la ville remet ses boutons à zéro (.ps1215 button) ; 1px pour les traits ; largeur du CONTENEUR.
export const BAU_CSS = `
.el{container:el/inline-size;color:var(--tinte,#F2F7FA);font-size:var(--fs-md,.875rem);line-height:1.4;--el-rot:var(--st-gefahr,#FF6B5E);--el-warn:var(--st-warn,#FFB547);--el-ok:var(--st-ok,#3DDC97);--el-cy:var(--ps-cyan,#9FEAFF);--el-tx:var(--tx-body,#B9CEDC);--el-leise:var(--tx-muted,#8FA6B8);--el-rand:var(--ps-rand2,#2A4A61);--el-kn:var(--ps-kn,#13283A)}
:where(.el) *{box-sizing:border-box}
:where(.el) :is(button,a){font:inherit;color:inherit}
.pli:has(.pi-innen[data-einsatzmodell]){scroll-margin-bottom:4.75rem;scroll-margin-top:4.75rem}
.pi-innen[data-einsatzmodell] .pi-leiste{z-index:7}
.pi-innen[data-einsatzmodell] .pi-rahmen{max-width:92rem}
.el .el-fk h3:focus{outline:0}
.el :is(button,a):focus-visible{outline:.1875rem solid var(--el-cy);outline-offset:.125rem}
:where(.el) :is(h2,h3,h4,p,ul,ol,dl,dd){margin:0;padding:0}
:where(.el) :is(ul,ol){list-style:none}
.el .el-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.el .el-fuss{margin-top:1.5rem;padding-top:.75rem;border-top:1px solid var(--ps-rand,#1D3549);color:var(--el-leise);font-size:var(--fs-sm,.8125rem)}
.el .el-leer{padding:1rem;border:1px solid var(--ps-rand,#1D3549);border-radius:1rem;color:var(--el-tx)}
.el .el-fiche{border:1px solid var(--el-rand);border-radius:1rem;background:var(--el-kn);padding:1rem;min-width:0}
.el .el-fk{display:grid;grid-template-columns:1fr auto;gap:.5rem;align-items:start}
.el .el-fk h3{font-size:var(--fs-xl,1.25rem);line-height:1.2;font-weight:750;overflow-wrap:anywhere}
.el .el-fk p{color:var(--el-tx)}
.el .el-zu{padding:0;text-align:center;min-width:2.75rem;min-height:2.75rem;border:1px solid var(--el-rand);border-radius:999rem;background:transparent;cursor:pointer;font-size:var(--fs-xl,1.25rem);line-height:1}
.el .el-fiche h4{margin:1.125rem 0 .375rem;font-size:var(--fs-md,.875rem);font-weight:700}
.el .el-bef{padding:.625rem .75rem;margin-top:.625rem;border-radius:.625rem;border:1px solid var(--el-rot);background:var(--ps-nacht2,#0B1722)}
.el .el-bef[data-schwere=offen]{border-color:var(--el-warn)}
.el .el-bef p{color:var(--el-tx)}
.el .el-bef dl{display:grid;grid-template-columns:auto 1fr;gap:.125rem .75rem;margin-top:.375rem}
.el .el-bef dt{color:var(--el-leise)}.el .el-bef dd{font-variant-numeric:tabular-nums}
.el .el-gesten{display:grid;gap:.5rem;margin-top:.75rem}
.el .el-geste{display:flex;align-items:center;justify-content:space-between;gap:.5rem;min-height:2.75rem;padding:.375rem 1rem;border-radius:.75rem;background:var(--ps-hell,#E9FBFF);color:var(--ps-hell-tx,#06141D)!important;font-weight:700;text-decoration:none}
.el .el-geste:hover{background:#fff}
.el .el-geste+.el-geste,.el button.el-geste[data-neben],.el .el-geste[data-neben]{background:transparent;color:var(--tinte,#F2F7FA)!important;border:1px solid var(--el-rand);font-weight:600}
.el button.el-geste{width:100%;cursor:pointer;border:1px solid transparent;text-align:left}
.el .el-gesten:empty{display:none}
.el .el-wer{color:var(--el-tx)}
.el .el-frage{margin-top:.625rem}
.el .el-frage dt{color:var(--el-leise)}.el .el-frage dd{margin:0}
.el .el-bed li{display:grid;grid-template-columns:1.25rem 1fr;gap:0 .25rem;padding:.3125rem 0;border-top:1px solid var(--ps-rand,#1D3549)}
.el .el-bed i{font-style:normal;font-weight:800;color:var(--el-leise)}
.el .el-bed li[data-z=ok] i{color:var(--el-ok)}.el .el-bed li[data-z=offen] i{color:var(--el-warn)}.el .el-bed li:is([data-z=blockiert]) i{color:var(--el-rot)}
.el .el-bed span{grid-column:2;color:var(--el-tx);font-size:var(--fs-sm,.8125rem)}
.el .el-links{display:flex;flex-wrap:wrap;gap:.375rem}
.el .el-links button{min-height:2.75rem;padding:.25rem .75rem;border:1px solid var(--el-rand);border-radius:.75rem;background:var(--ps-nacht2,#0B1722);cursor:pointer;text-align:left}
.el .el-bef h4{margin:0 0 .125rem}
.el .el-kopf{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:.5rem 1rem;margin:0 0 .75rem}
.el .el-kopf h2{font-size:var(--fs-2xl,1.5rem);line-height:1.2;font-weight:750;text-wrap:balance}
.el .el-kopf p{color:var(--el-tx)}
.el .gb-werkzeug{display:flex;flex-wrap:wrap;gap:.5rem}
.el :is(.gb-halt,.gb-zoom button,.gb-gestern){min-height:2.75rem;min-width:2.75rem;padding:0 1rem;border:1px solid var(--el-rand);border-radius:999rem;background:var(--el-kn);cursor:pointer;color:var(--tinte,#F2F7FA)}
.el .gb-halt{border-color:var(--el-rot);font-weight:650}
.el .gb-zoom{display:flex;gap:.25rem}
.el .gb-gestern{margin-top:.75rem}
.el .gb-platz{position:relative;display:grid;gap:1rem;grid-template-columns:minmax(0,1fr);align-items:start}
.el .gb-rahmen{overflow:auto;border:1px solid var(--ps-rand,#1D3549);border-radius:1rem;background:radial-gradient(ellipse at 50% 40%,#0E2232 0%,#08121B 70%);cursor:grab;outline:0;overscroll-behavior:contain;touch-action:pan-x pan-y}
.el .gb-rahmen:active{cursor:grabbing}
.el .gb-plan{position:relative}
.el .gb-haus{position:absolute}
.el .gb-striche{position:absolute;inset:0;pointer-events:none}.el .gb-striche path{fill:none;stroke:var(--el-leise);stroke-width:1.4}
.el .gb-svg{display:block;user-select:none}
.el .gb-boden{cursor:pointer;transition:none}.el .gb-boden:hover{filter:brightness(1.2)}
.el .gb-boden[data-wahl]{stroke:var(--el-cy);stroke-width:3}
.el .gb-ding{cursor:pointer}.el .gb-ding:hover{filter:brightness(1.2)}
.el .gb-ring[data-an]{stroke:var(--el-cy);stroke-width:4}
.el .gb-linie{fill:none;stroke:var(--el-cy);stroke-width:2.6;pointer-events:none}
.el .gb-linie[data-art=gefahr]{stroke:var(--el-rot);stroke-dasharray:7 5}
.el .gb-dach{opacity:0;pointer-events:none}
.el .gb-schild{position:absolute;transform:translate(-50%,calc(-100% - 2.5rem));display:grid;grid-template-columns:minmax(0,1fr);width:max-content;max-width:12.5rem;padding:.1875rem .4375rem .25rem;border:1px solid var(--el-rand);border-radius:.5rem;background:rgba(8,18,27,.9);text-align:left;cursor:pointer;line-height:1.2}
.el .gb-schild::after,.el .gb-raum::after,.el .gb-tor::after{content:"";position:absolute;inset:-.25rem 0;min-height:2.75rem}
.el .gb-schild:not([data-kurz],[data-eng]){z-index:1}
/* déplié au survol, le signe garde son pied : il ne quitte pas la souris au moment du clic */
.el .gb-schild:is([data-kurz],[data-eng]):is(:hover,:focus-visible){transform:translate(-50%,calc(-100% - var(--gb-kopf,2.5rem)));z-index:3}
.el .gb-schild i{font-style:normal;font-weight:800;margin-right:.3125rem;color:var(--el-leise)}
.el .gb-schild b{font-weight:700;font-size:var(--fs-sm,.8125rem);overflow-wrap:anywhere}
.el .gb-schild span{color:var(--el-tx);font-size:var(--fs-xs,.75rem);overflow-wrap:anywhere}
.el .gb-schild:is([data-kurz],[data-eng]):not(:hover,:focus-visible){padding:0;transform:translate(-50%,calc(-100% - var(--gb-kopf,2.5rem)));width:1.25rem;height:1.25rem;border-radius:50%;place-items:center;overflow:visible}
.el .gb-schild:is([data-kurz],[data-eng]):not(:hover,:focus-visible) b{display:none}
.el .gb-schild:is([data-kurz],[data-eng]):not(:hover,:focus-visible) span{font-size:0}
.el .gb-schild:is([data-kurz],[data-eng]):not(:hover,:focus-visible) i{margin:0;font-size:var(--fs-xs,.75rem);line-height:1}
.el .gb-schild[data-z=blockiert]{border-color:var(--el-rot);background:rgba(48,16,20,.94)}.el .gb-schild[data-z=blockiert] :is(i,span){color:#FFB0A8}
.el .gb-schild[data-z=offen]{border-color:var(--el-warn)}.el .gb-schild[data-z=offen] :is(i,span){color:var(--el-warn)}
.el .gb-schild[data-z=ok] i{color:var(--el-ok)}
.el .gb-gruppe{border-style:dashed}
.el .gb-raum{position:absolute;width:max-content;transform:translateY(calc(-100% - .375rem));display:grid;grid-template-columns:auto auto;justify-content:start;align-items:center;gap:0 .5rem;padding:.25rem .625rem .25rem .3125rem;border:1px solid var(--el-rand);border-radius:.625rem;background:rgba(8,18,27,.92);text-align:left;white-space:nowrap;cursor:pointer;line-height:1.2}
.el .gb-raum i{grid-row:span 2;display:grid;place-items:center;width:1.625rem;height:1.625rem;border-radius:.375rem;background:var(--ps-gold,#FFD27A);color:#1B1404;font-style:normal;font-weight:800}
.el .gb-raum b{font-weight:750;font-size:var(--fs-lg,1rem)}.el .gb-raum span{color:var(--el-tx);font-size:var(--fs-xs,.75rem)}
.el .gb-namen{display:flex;flex-wrap:wrap;gap:.375rem;margin-top:.75rem}.el .gb-namen button{display:inline-flex;align-items:center;gap:.375rem;padding:.25rem .625rem .25rem .3125rem;border:1px solid var(--el-rand);border-radius:.625rem;background:rgba(8,18,27,.92);color:inherit;font:inherit;font-size:var(--fs-sm,.8125rem);cursor:pointer}.el .gb-namen i{display:grid;place-items:center;width:1.375rem;height:1.375rem;border-radius:.375rem;background:var(--ps-gold,#FFD27A);color:#1B1404;font-style:normal;font-weight:800}.el .gb-namen [data-z=blockiert] i{background:var(--el-rot);color:#1B0503}
.el .gb-raum[data-z=blockiert] i{background:var(--el-rot);color:#1B0503}
.el .gb-tor{position:absolute;transform:translate(-72%,calc(-100% - 1rem));padding:.3125rem .75rem;border:1px solid var(--ps-gold,#FFD27A);border-radius:.625rem;background:rgba(8,18,27,.92);color:var(--ps-gold,#FFD27A);font-weight:700;text-align:left;cursor:pointer;line-height:1.2;width:max-content}
.el .gb-tor small{display:block;color:var(--el-tx);font-weight:450;font-size:var(--fs-xs,.75rem)}
/* l'app donne 2.75rem de haut à tout bouton : l'étiquette garde sa taille, sa surface à toucher vient de ::after */
.pi-innen .el :is(.gb-schild,.gb-raum,.gb-tor){min-height:0!important;min-width:0!important}
@media (max-width:30rem){.pi-innen[data-einsatzmodell] .pi-pfad{flex:1 1 max-content;flex-wrap:nowrap;max-width:100%}.pi-innen[data-einsatzmodell] .pi-krumel{padding:0 .125rem;overflow-wrap:normal}}
.el .gb-tor[data-nur]{cursor:default;border-style:dashed}
.el .gb-tor[data-aus]{transform:translate(-55%,.875rem)}
.el [data-oid]:hover,.el .gb-tor:not([data-nur]):hover{filter:brightness(1.2);z-index:3}
.el[data-wahl] [data-oid]:not([data-an]){opacity:.4}
.el[data-wahl] [data-oid]:not([data-an]):is(:hover,:focus-visible){opacity:1}
.el [data-oid][aria-pressed=true]{border-color:var(--el-cy);box-shadow:0 0 0 .125rem var(--el-cy);z-index:4}
.el[data-klein] .gb-raum span{display:none}.el[data-klein] .gb-raum{padding:0 .375rem 0 .125rem}.el[data-klein] .gb-raum b{font-size:var(--fs-sm,.8125rem)}.el[data-klein] .gb-raum i{grid-row:auto;width:1.375rem;height:1.375rem;font-size:var(--fs-sm,.8125rem)}.el[data-klein] .gb-tor small{display:none}
.el[data-winzig] .gb-raum b,.el[data-winzig] .gb-raum span,.el[data-winzig] .gb-tor small{display:none}.el[data-winzig] .gb-raum{display:block;padding:0;border:0}.el[data-winzig] .gb-raum i{width:1.25rem;height:1.25rem;font-size:var(--fs-xs,.75rem)}.el[data-winzig] .gb-tor{font-size:var(--fs-xs,.75rem);padding:.125rem .375rem}
.el[data-winzig] .gb-schild:is([data-kurz],[data-eng]):not(:hover,:focus-visible){width:.75rem;height:.75rem}.el[data-winzig] .gb-schild:is([data-kurz],[data-eng]):not(:hover,:focus-visible) i{font-size:.5625rem}
.el[data-winzig] .gb-raum[data-hoch]{margin-top:-1.75rem}.el[data-winzig] .gb-tor:not([data-aus]){transform:translate(-72%,calc(-100% - .25rem))}
.el[data-winzig] :is(.gb-gruppe[data-eng],.gb-schild[data-kurz][data-z=ok]):not(:focus-visible){display:none}
/* C2-PS-INNEN-W1 : au doigt, le survol simulé dépliait le signe juste avant le clic ; il sautait et le doigt touchait la porte dessous */
@media (hover:none){.el .gb-schild:is([data-kurz],[data-eng]):not(:focus-visible){padding:0;transform:translate(-50%,calc(-100% - var(--gb-kopf,2.5rem)));width:1.25rem;height:1.25rem;border-radius:50%;place-items:center;overflow:visible}.el .gb-schild:is([data-kurz],[data-eng]):not(:focus-visible) b{display:none}.el .gb-schild:is([data-kurz],[data-eng]):not(:focus-visible) span{font-size:0}.el .gb-schild:is([data-kurz],[data-eng]):not(:focus-visible) i{margin:0;font-size:var(--fs-xs,.75rem);line-height:1}.el[data-winzig] .gb-schild:is([data-kurz],[data-eng]):not(:focus-visible){width:.75rem;height:.75rem}.el[data-winzig] .gb-schild:is([data-kurz],[data-eng]):not(:focus-visible) i{font-size:.5625rem}}
.el .gb-mehr{margin-top:.75rem}.el .gb-mehr summary{min-height:2.75rem;display:flex;align-items:center;font-weight:700;cursor:pointer}.el .gb-mehr summary::before{content:"+";width:1.25rem;color:var(--el-leise)}.el .gb-mehr[open] summary::before{content:"−"}.el .gb-mehr summary:focus-visible{outline:.1875rem solid var(--el-cy)}
.el .gb-inhalte li{padding:.3125rem 0;border-top:1px solid var(--ps-rand,#1D3549)}.el .gb-inhalte b{font-weight:600}.el .gb-inhalte li>span{display:block;color:var(--el-tx);font-size:var(--fs-sm,.8125rem)}
.el .gb-inhalte a{display:flex;align-items:center;justify-content:space-between;min-height:2.75rem;font-weight:600;text-decoration:none;color:var(--tinte,#F2F7FA)}
.el .gb-weglein li{position:relative;padding:0 0 .5rem 1.5rem}
.el .gb-weglein li::before{content:"";position:absolute;left:.375rem;top:.5rem;bottom:-.5rem;width:.1875rem;background:var(--el-rand)}.el .gb-weglein li:last-child::before{display:none}
.el .gb-weglein li::after{content:"";position:absolute;left:0;top:.1875rem;width:.9375rem;height:.9375rem;border-radius:50%;background:var(--ps-nacht,#08121B);border:.1875rem solid var(--el-leise)}
.el .gb-weglein li[data-z=ja]::after{background:var(--el-ok);border-color:var(--el-ok)}.el .gb-weglein li[data-z=offen]::after{border-color:var(--el-warn)}.el .gb-weglein li[data-z=nein]::after{background:var(--el-rot);border-color:var(--el-rot)}.el .gb-weglein li[data-z=ng]::after{border-style:dotted}
.el .gb-weglein b{font-weight:650}.el .gb-weglein span{display:block;color:var(--el-tx);font-size:var(--fs-sm,.8125rem)}
.el .gb-mehr{margin-top:.75rem}
.el .el-ersatz{margin-top:.75rem;padding:.75rem;border:1px solid var(--el-cy);border-radius:.75rem}.el .el-ersatz h4:first-child{margin-top:0}.el .el-ersatz h5{margin:.625rem 0 .25rem;font-size:var(--fs-sm,.8125rem);font-weight:650;color:var(--el-leise)}
.el .el-ersatz>*+div{margin-top:.5rem}.el .el-ersatz>.el-wer{margin-top:.5rem}
.el .el-wahl{display:grid;gap:.25rem}.el .el-wahl :is(button,p){display:grid;width:100%;min-height:2.75rem;align-content:center;padding:.25rem .75rem;border:1px solid var(--el-rand);border-radius:.625rem;background:var(--ps-nacht2,#0B1722);text-align:left}.el .el-wahl button{cursor:pointer}.el .el-wahl button:hover{border-color:var(--el-cy)}
.el .el-wahl b{font-weight:650}.el .el-wahl span{color:var(--el-tx);font-size:var(--fs-sm,.8125rem)}
.el .el-geste[data-ersatz=noetig]{margin-top:.75rem}.el .el-geste[data-ersatz=noetig]~.el-gesten .el-geste{background:transparent;color:var(--tinte,#F2F7FA)!important;border:1px solid var(--el-rand);font-weight:600}
.el .el-hin{min-height:2.75rem;padding:0;border:0;background:transparent;color:var(--el-cy);font-weight:650;cursor:pointer;text-decoration:underline;text-underline-offset:.1875rem}
.el .el-wo{font-size:var(--fs-sm,.8125rem)}
.el .el-kurz{margin-top:.375rem;color:var(--el-tx)}.el .el-kurz[data-schwere=blockiert]{color:#FFB0A8}.el .el-kurz[data-schwere=offen]{color:var(--el-warn)}
.el .el-klapp{width:100%;min-height:2.75rem;margin-top:.25rem;border:0;background:transparent;color:var(--el-cy);font-weight:650;cursor:pointer}
.el .gb-tuer{border-style:solid}.el .gb-tuer b{font-weight:650}
.el .gb-raum[data-leer]{border-style:dashed}.el .gb-raum[data-leer=erledigt] span{color:var(--el-ok)}.el .gb-raum[data-leer=quelle] span{color:var(--el-warn)}
.el[data-hochkant] .gb-raum{transform:none;width:auto;max-width:66%;white-space:normal;grid-template-columns:auto minmax(0,1fr);justify-items:start;padding:.1875rem .5rem .1875rem .25rem}.el[data-hochkant] .gb-raum b{overflow-wrap:anywhere;min-width:0;width:100%}.el[data-hochkant] .gb-raum span{display:block}.el[data-hochkant]:not([data-winzig]) .gb-raum i{grid-row:span 2}.el[data-hochkant] .gb-schild{max-width:9.5rem}
.el[data-hochkant][data-winzig] .gb-raum{padding:0}.el[data-hochkant][data-winzig] .gb-raum span{display:none}
.el[data-klein]:not([data-winzig],[data-hochkant]) .gb-raum[data-leer]{grid-template-columns:auto auto auto}.el[data-klein]:not([data-winzig],[data-hochkant]) .gb-raum[data-leer] span{display:block;font-size:0}.el[data-klein]:not([data-winzig],[data-hochkant]) .gb-raum[data-leer] span::after{content:attr(data-wort);font-size:var(--fs-xs,.75rem)}
@container el (min-width:62rem){.el .gb-platz[data-fiche]{grid-template-columns:minmax(0,1fr) 22rem}.el .el-fiche{max-height:calc(100vh - 6rem);max-height:calc(100dvh - 6rem);overflow:auto;position:sticky;top:0}}
@container el (max-width:47.99rem){.el .el-kopf h2{font-size:var(--fs-xl,1.25rem)}.el .gb-rahmen{height:min(38rem,72vh)}.el .gb-platz[data-fiche]{gap:.5rem}.el .gb-platz[data-fiche] .gb-rahmen{height:min(26rem,46vh)}.el .el-fiche{padding:.75rem}}
@media (prefers-reduced-motion:no-preference){
.el .gb-dach{animation:gb-dach .9s cubic-bezier(.22,.8,.3,1)}
.el .gb-weg{animation:gb-weg 3.2s linear infinite}
.el .el-fiche{animation:el-auf .18s ease-out}
.el [data-oid]{transition:opacity .18s ease-out}
}
@keyframes gb-dach{0%,18%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-6rem)}}
@keyframes gb-weg{to{stroke-dashoffset:-44}}
@keyframes el-auf{from{opacity:0;transform:translateY(.5rem)}}
`;
