// C2-PS-INTERIEURS-3 · 22.12.2026 — la feuille de la Einsatzleitung. Jetons de la ville (NACHT de host/PlanspielTor.jsx) ; rem seulement,
// chaque règle porte « .el » devant : la ville remet ses boutons à zéro (.ps1215 button) ; 1px pour les traits ; largeur mesurée sur le CONTENEUR (la couche de la ville n'a pas la largeur de la fenêtre).
export const EL_CSS = `
.el{container:el/inline-size;color:var(--tinte,#F2F7FA);font-size:var(--fs-md,.875rem);line-height:1.4;--el-rot:var(--st-gefahr,#FF6B5E);--el-warn:var(--st-warn,#FFB547);--el-ok:var(--st-ok,#3DDC97);--el-cy:var(--ps-cyan,#9FEAFF);--el-tx:var(--tx-body,#B9CEDC);--el-leise:var(--tx-muted,#8FA6B8);--el-rand:var(--ps-rand2,#2A4A61);--el-kn:var(--ps-kn,#13283A)}
:where(.el) *{box-sizing:border-box}
:where(.el) :is(button,a){font:inherit;color:inherit}
.pli:has(.pi-innen[data-einsatzmodell]){scroll-margin-bottom:4.75rem}
.pi-innen[data-einsatzmodell] .pi-leiste{z-index:7}
.pi-innen[data-einsatzmodell] .pi-rahmen{max-width:92rem}
.el h3:focus{outline:0}
.el :is(button,a):focus-visible{outline:.1875rem solid var(--el-cy);outline-offset:.125rem}
:where(.el) :is(h2,h3,h4,p,ul,ol,dl,dd){margin:0;padding:0}
:where(.el) :is(ul,ol){list-style:none}
.el .el-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.el .el-kopf{margin:0 0 .875rem}
.el .el-kopf h2{font-size:var(--fs-2xl,1.5rem);line-height:1.2;font-weight:750;text-wrap:balance}
.el .el-kopf p{color:var(--el-tx);margin-top:.25rem}
.el .el-block{display:flex;flex-wrap:wrap;gap:.5rem;margin:0 0 1rem}
.el .el-fall{display:grid;align-content:start;grid-template-columns:auto 1fr;gap:0 .5rem;text-align:left;padding:.5rem .875rem .5rem .625rem;min-height:2.75rem;max-width:21rem;border:1px solid var(--el-rot);border-radius:.75rem;background:var(--st-gefahr-fl,rgba(255,107,94,.14));cursor:pointer}
.el .el-fall[data-schwere=offen]{border-color:var(--el-warn);background:var(--st-warn-fl,rgba(255,181,71,.14))}
.el .el-fall b{font-weight:700}.el .el-fall i{font-style:normal;font-weight:800;color:var(--el-rot);grid-row:span 2}
.el .el-fall[data-schwere=offen] i{color:var(--el-warn)}
.el .el-fall span{grid-column:2;color:var(--el-tx);font-size:var(--fs-sm,.8125rem)}
.el .el-mehr{min-height:2.75rem;padding:0 1rem;border:1px solid var(--el-rand);border-radius:999rem;background:var(--el-kn);cursor:pointer;color:var(--tinte,#F2F7FA)}
.el .el-kette{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));margin:0 0 1.25rem;position:relative}
.el .el-kette li{position:relative;padding:1.25rem .25rem 0 0;min-width:0}
.el .el-kette li::before{content:"";position:absolute;top:.375rem;left:0;right:0;height:.1875rem;background:var(--el-rand)}
.el .el-kette li:last-child::before{right:auto;width:.875rem}
.el .el-kette li::after{content:"";position:absolute;top:0;left:0;width:.9375rem;height:.9375rem;border-radius:50%;background:var(--ps-nacht,#08121B);border:.1875rem solid var(--el-leise)}
.el .el-kette li[data-z=ja]::after{background:var(--el-ok);border-color:var(--el-ok)}
.el .el-kette li[data-z=offen]::after{border-color:var(--el-warn)}
.el .el-kette li[data-z=nein]::after{border-color:var(--el-rot);background:var(--el-rot)}
.el .el-kette li[data-z=ng]::after{border-style:dotted}
.el .el-kette b{display:block;font-weight:650;font-size:var(--fs-sm,.8125rem);overflow-wrap:anywhere}
.el .el-kette span{display:block;color:var(--el-tx);font-size:var(--fs-sm,.8125rem);font-variant-numeric:tabular-nums}
.el .el-kette em{display:inline-block;font-style:normal;font-weight:700;font-size:var(--fs-xs,.75rem);color:#1B1404;background:var(--el-warn);border-radius:.25rem;padding:0 .375rem;margin-top:.125rem}
.el .el-kette small{display:block;color:var(--el-leise);font-size:var(--fs-xs,.75rem)}
.el .el-raum{display:grid;gap:1.25rem;grid-template-columns:minmax(0,1fr);align-items:start}
.el .el-buehne{position:relative;min-width:0}
.el .el-linien{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible;z-index:3;display:none}
.el .el-linien path{fill:none;stroke:var(--el-cy);stroke-width:.125rem;opacity:.7}
.el .el-linien path[data-art=gefahr]{stroke:var(--el-rot);stroke-dasharray:.375rem .3125rem}
.el .el-woche{border:1px solid var(--ps-rand,#1D3549);border-radius:1rem;overflow:hidden;background:var(--ps-nacht2,#0B1722)}
.el .el-rolle{overflow-x:auto}
.el .el-woche{min-width:56.5rem}
.el .el-zeile{display:grid;grid-template-columns:9.25rem var(--el-spalten)}
.el .el-zeile+.el-zeile{border-top:1px solid var(--ps-rand,#1D3549)}
.el .el-tag{min-height:3rem;padding:.375rem .5rem;border:0;border-left:1px solid var(--ps-rand,#1D3549);background:transparent;text-align:left;cursor:pointer;color:var(--el-tx)}
.el .el-tag b{display:block;color:var(--tinte,#F2F7FA)}
.el .el-tag span{font-size:var(--fs-xs,.75rem);font-variant-numeric:tabular-nums;white-space:nowrap}
.el .el-tag[data-heute]{background:rgba(255,210,122,.16)}
.el .el-tag[data-heute] b{color:var(--ps-gold,#FFD27A)}
.el .el-tag i{font-style:normal;color:var(--el-rot);font-weight:800}
.el .el-schild{display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-end;padding:.625rem .375rem 0 .5rem;border:0;background:transparent;text-align:left;cursor:pointer;min-width:0}
.el .el-schild b{display:block;max-width:100%;padding:.25rem .5rem;border-radius:.25rem;background:var(--ps-gold,#FFD27A);color:#1B1404;font-weight:750;line-height:1.2;overflow-wrap:break-word;hyphens:auto}
.el .el-schild::after{content:"";width:.25rem;height:1.25rem;margin-left:1rem;background:#8FA6B8}
.el .el-zelle{position:relative;display:flex;flex-direction:column;justify-content:flex-end;gap:.375rem;border-left:1px solid var(--ps-rand,#1D3549);min-width:0;padding-top:.375rem}
.el .el-zelle[data-heute]{background:rgba(255,210,122,.06)}
.el .el-schild{position:sticky;left:0;z-index:2;background:var(--ps-nacht2,#0B1722)}
.el .el-gleis{height:.625rem;background:linear-gradient(#9FB3C2,#9FB3C2) 0 .0625rem/100% .125rem no-repeat,linear-gradient(#9FB3C2,#9FB3C2) 0 .4375rem/100% .125rem no-repeat,repeating-linear-gradient(90deg,#5B4636 0 .25rem,transparent .25rem .75rem)}
.el .el-schicht{display:flex;flex-direction:column;width:100%;flex:1;justify-content:flex-end;padding:0;border:0;background:linear-gradient(180deg,transparent 30%,rgba(124,192,255,.13));text-align:left;cursor:pointer;min-width:0}
.el .el-schicht[data-nacht]{background:linear-gradient(180deg,transparent,rgba(2,6,14,.75))}
.el .el-schicht[data-z=blockiert]{box-shadow:inset 0 .1875rem 0 var(--el-rot);background:linear-gradient(180deg,rgba(255,107,94,.24),rgba(255,107,94,.08))}
.el .el-schicht[data-z=offen]{box-shadow:inset 0 .1875rem 0 var(--el-warn)}
.el .el-text{padding:.4375rem .4375rem .25rem;min-width:0}
.el .el-text b,.el .el-text span{display:block;overflow-wrap:anywhere}
.el .el-text b{font-weight:700;font-variant-numeric:tabular-nums}
.el .el-text span{color:var(--el-tx);font-size:var(--fs-sm,.8125rem);line-height:1.3}
.el .el-text .el-wort{font-weight:650;color:var(--el-leise)}
.el [data-z=blockiert]>.el-text .el-wort{color:#FFB0A8}.el [data-z=offen]>.el-text .el-wort{color:var(--el-warn)}.el [data-z=bereit]>.el-text .el-wort{color:var(--el-ok)}
.el .el-bild{display:block;width:100%;max-width:11rem;height:auto}
.el .el-lager{display:grid;gap:1.25rem;margin-top:1.5rem}
.el .el-lager h3{font-size:var(--fs-lg,1rem);font-weight:700;margin-bottom:.5rem}
.el .el-lager h3 span{font-weight:450;color:var(--el-tx);font-size:var(--fs-sm,.8125rem)}
.el .el-dinge{display:flex;flex-wrap:wrap;gap:.5rem}
.el .el-ding{display:flex;align-items:center;gap:.5rem;min-height:3.25rem;padding:.3125rem .75rem .3125rem .5rem;border:1px solid var(--ps-rand,#1D3549);border-radius:.75rem;background:var(--ps-nacht2,#0B1722);text-align:left;cursor:pointer;max-width:100%}
.el .el-ding svg{flex:none;height:2.375rem;width:auto}
.el .el-ding b{display:block;font-weight:650;overflow-wrap:anywhere}
.el .el-ding span:not(.el-wo){display:block;color:var(--el-tx);font-size:var(--fs-sm,.8125rem)}
.el .el-ding[data-z=blockiert]{border-color:var(--el-rot)}.el .el-ding[data-z=blockiert] span{color:#FFB0A8}
.el .el-ding[data-z=offen]{border-color:var(--el-warn)}
.el .el-ding .el-wo{display:flex;gap:.1875rem;margin-top:.1875rem}
.el .el-wo i{flex:none;width:.75rem;height:.375rem;border-radius:.125rem;background:var(--el-kn);border:1px solid var(--el-rand)}
.el .el-wo i[data-w=da]{background:#FF8A3D;border-color:#FF8A3D}.el .el-wo i[data-w=weg]{border-color:var(--el-rot);background:repeating-linear-gradient(135deg,var(--el-rot) 0 .125rem,transparent .125rem .25rem)}
.el .el-schicht:hover,.el .el-schild:hover,.el .el-tag:hover,.el .el-ding:hover{filter:brightness(1.18)}
.el[data-wahl] [data-oid]:not([data-an]){opacity:.34}
.el[data-wahl] [data-oid]:not([data-an]):is(:hover,:focus-visible){opacity:1}
.el [data-oid][aria-pressed=true]{outline:.1875rem solid var(--el-cy);outline-offset:-.1875rem;border-radius:.5rem}
.el[data-wahl] .el-zelle>.el-gleis{opacity:.34}
.el .el-legende{display:flex;flex-wrap:wrap;gap:.25rem 1.125rem;margin-top:.625rem;color:var(--el-tx);font-size:var(--fs-sm,.8125rem)}
.el .el-legende li{display:flex;align-items:center;gap:.25rem}.el .el-legende svg{height:1.625rem;width:.9375rem}
.el .el-fuss{margin-top:1.5rem;padding-top:.75rem;border-top:1px solid var(--ps-rand,#1D3549);color:var(--el-leise);font-size:var(--fs-sm,.8125rem)}
.el .el-leer{padding:1rem;border:1px solid var(--ps-rand,#1D3549);border-radius:1rem;color:var(--el-tx)}
.el .el-fiche{border:1px solid var(--el-rand);border-radius:1rem;background:var(--el-kn);padding:1rem;min-width:0}
.el .el-fk{display:grid;grid-template-columns:1fr auto;gap:.5rem;align-items:start}
.el .el-fk h3{font-size:var(--fs-xl,1.25rem);line-height:1.2;font-weight:750;overflow-wrap:anywhere}
.el .el-fk p{color:var(--el-tx)}
.el .el-zu{padding:0;text-align:center;min-width:2.75rem;min-height:2.75rem;border:1px solid var(--el-rand);border-radius:999rem;background:transparent;cursor:pointer;font-size:1.25rem;line-height:1}
.el .el-stand{display:inline-block;margin-top:.5rem;font-weight:700}
.el .el-stand[data-z=blockiert]{color:#FFB0A8}.el .el-stand[data-z=offen]{color:var(--el-warn)}.el .el-stand[data-z=bereit]{color:var(--el-ok)}
.el .el-fiche h4{margin:1.125rem 0 .375rem;font-size:var(--fs-md,.875rem);font-weight:700}
.el .el-bef{padding:.625rem .75rem;margin-top:.625rem;border-radius:.625rem;border:1px solid var(--el-rot);background:var(--ps-nacht2,#0B1722)}
.el .el-bef[data-schwere=offen]{border-color:var(--el-warn)}
.el .el-bef p{color:var(--el-tx)}
.el .el-bef dl{display:grid;grid-template-columns:auto 1fr;gap:.125rem .75rem;margin-top:.375rem}
.el .el-bef dt{color:var(--el-leise)}.el .el-bef dd{font-variant-numeric:tabular-nums}
.el .el-gesten{display:grid;gap:.5rem;margin-top:.75rem}
.el .el-geste{display:flex;align-items:center;justify-content:space-between;gap:.5rem;min-height:2.75rem;padding:.375rem 1rem;border-radius:.75rem;background:var(--ps-hell,#E9FBFF);color:var(--ps-hell-tx,#06141D)!important;font-weight:700;text-decoration:none}
.el .el-geste:hover{background:#fff}
.el .el-geste+.el-geste,.el .el-geste[data-neben]{background:transparent;color:var(--tinte,#F2F7FA)!important;border:1px solid var(--el-rand);font-weight:600}
button.el-geste{width:100%;cursor:pointer}
.el .el-wer{color:var(--el-tx)}
.el .el-frage{margin-top:.625rem}
.el .el-frage dt{color:var(--el-leise)}.el .el-frage dd{margin:0}
.el .el-bed li{display:grid;grid-template-columns:1.25rem 1fr;gap:0 .25rem;padding:.3125rem 0;border-top:1px solid var(--ps-rand,#1D3549)}
.el .el-bed i{font-style:normal;font-weight:800;color:var(--el-leise)}
.el .el-bed li[data-z=ja] i{color:var(--el-ok)}.el .el-bed li[data-z=offen] i{color:var(--el-warn)}.el .el-bed li:is([data-z=fehlt],[data-z=nein]) i{color:var(--el-rot)}
.el .el-bed span{grid-column:2;color:var(--el-tx);font-size:var(--fs-sm,.8125rem)}
.el .el-links{display:flex;flex-wrap:wrap;gap:.375rem}
.el .el-links button{min-height:2.75rem;padding:.25rem .75rem;border:1px solid var(--el-rand);border-radius:.75rem;background:var(--ps-nacht2,#0B1722);cursor:pointer;text-align:left}
@container el (min-width:62rem){
.el .el-raum[data-fiche]{grid-template-columns:minmax(0,1fr) 22rem}
.el .el-fiche{position:sticky;top:0;max-height:calc(100vh - 2rem);overflow:auto}
.el .el-linien{display:block}
}
@container el (max-width:61.99rem){.el-fiche{position:absolute;left:0;right:0;bottom:0;z-index:8;max-height:60%;overflow:auto;border-radius:1.25rem 1.25rem 0 0;box-shadow:0 -1rem 3rem rgba(2,6,10,.7)}.el .el-raum[data-fiche] .el-buehne{padding-bottom:26rem}.el .el-fk{position:sticky;top:-1rem;margin:-1rem -1rem 0;padding:1rem 1rem .5rem;background:var(--el-kn)}}
@container el (max-width:47.99rem){
.el .el-kopf h2{font-size:var(--fs-xl,1.25rem)}
.el .el-woche{min-width:0}
.el .el-inhalt{display:flex;flex-direction:column}
.el .el-kette{order:2;grid-template-columns:repeat(3,minmax(0,1fr));row-gap:1rem;margin:1.5rem 0 0}
.el .el-fall{max-width:none;width:100%}
.el .el-zeile{grid-template-columns:minmax(0,1fr)}
.el .el-zeile[data-kopf]{grid-template-columns:repeat(7,minmax(0,1fr));border-bottom:1px solid var(--ps-rand,#1D3549)}
.el .el-zeile[data-kopf]>span{display:none}
.el .el-tag{padding:.375rem .125rem;text-align:center;min-width:0}
.el .el-tag:first-of-type{border-left:0}
.el .el-tag span em{display:none}
.el .el-tag[data-gewaehlt]{background:var(--ps-hell,#E9FBFF);color:#24465B}
.el .el-tag[data-gewaehlt] b{color:var(--ps-hell-tx,#06141D)}.el .el-tag[data-gewaehlt] i{color:#A3160A}
.el .el-schild{position:static}
.el .el-zelle:not([data-gewaehlt]),.el .el-zeile[data-ohne]:not([data-kopf]){display:none}
.el .el-zelle{border-left:0;padding-top:0}
.el .el-schild{padding:.625rem .625rem .125rem;min-height:2.75rem}.el .el-schild::after{display:none}
.el .el-text{padding:.375rem .75rem}
.el .el-schicht{display:grid;grid-template-columns:minmax(0,1fr) 9.5rem;align-items:end}
.el .el-schicht .el-gleis{grid-column:1/-1}
.el .el-ding{flex:1 1 9.5rem}
}
.el .el-tagleer{display:none;padding:1rem;color:var(--el-tx)}
@container el (max-width:47.99rem){.el-tagleer{display:block}}
@media (prefers-reduced-motion:no-preference){
.el [data-oid]{transition:opacity .18s ease-out}
.el .el-linien path{animation:el-zug .35s ease-out}
.el .el-fiche{animation:el-auf .18s ease-out}
}
@keyframes el-zug{from{opacity:0}}
@keyframes el-auf{from{opacity:0;transform:translateY(.5rem)}}
`;
