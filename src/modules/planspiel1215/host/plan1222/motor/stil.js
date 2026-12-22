//  PLANSPIEL 1222 · MOTOR — le style de la planche, sur les jetons de la ville. Portée .ps-motor. Le morceau design/ peut le
//  remplacer : aucune autre feuille n'en dépend. Rem seulement (1px pour les traits), aucune animation.
export const MOTOR_CSS = `
.ps-motor{color:var(--tinte,#F2F7FA);font-size:var(--fs-sm,.875rem);line-height:1.45;min-width:0;container-type:inline-size}
.ps-motor :is(h3,h4,h5,p,ul,ol){margin:0;padding:0}.ps-motor :is(ul,ol){list-style:none}
.ps-motor h3{font-size:var(--fs-lg,1.125rem)}.ps-motor h4{font-size:var(--fs-md,1rem)}.ps-motor h5{font-size:var(--fs-sm,.875rem);margin:.75rem 0 .375rem;color:var(--tx-body,#B9CEDC)}
.ps-motor .pm-kopf{display:flex;flex-wrap:wrap;gap:.25rem 1rem;align-items:baseline;margin:0 0 .75rem}
.ps-motor .pm-gitter{display:grid;align-items:start;grid-template-columns:minmax(0,1fr);gap:.75rem}
.ps-motor .pm-teil{min-width:0;background:var(--ps-nacht2,#0B1722);border:1px solid #1C3345;border-radius:.75rem;padding:1rem}
.ps-motor .pm-satz{margin:.25rem 0 .5rem}
.ps-motor .pm-unter,.ps-motor .pm-leer{color:var(--tx-body,#B9CEDC);overflow-wrap:anywhere}
.ps-motor .pm-hinweis{color:#FFD08A;margin:.375rem 0}
.ps-motor .pm-liste{display:grid}
.ps-motor .pm-liste li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:.125rem .75rem;align-items:baseline;padding:.5rem 0;border-top:1px solid #1C3345}
.ps-motor .pm-bau>summary{min-height:2.75rem;display:flex;align-items:center;cursor:pointer;color:#9AD0FF;text-decoration:underline;text-underline-offset:.2em}
.ps-motor .pm-liste li:first-child{border-top:0}
.ps-motor .pm-liste b{font-weight:600;overflow-wrap:anywhere}
.ps-motor .pm-liste .pm-unter{grid-column:1/-1}.ps-motor .pm-neben{color:var(--tx-body,#B9CEDC);text-align:right;font-variant-numeric:tabular-nums}
.ps-motor button{font:inherit;color:inherit;cursor:pointer;min-height:2.75rem}
.ps-motor :is(button,a,summary,input):focus-visible{outline:.125rem solid #7CC0FF;outline-offset:.125rem}
.ps-motor .pm-mehr,.ps-motor .pm-link{color:#9AD0FF;background:none;border:0;padding:.375rem 0;text-align:left;text-decoration:underline;text-underline-offset:.2em}
.ps-motor .pm-mehr{display:block}.ps-motor .pm-link{display:inline-block}
.ps-motor .pm-reiter{display:flex;flex-wrap:wrap;gap:.375rem;margin:.5rem 0}
.ps-motor :is(.pm-reiter,.pm-stufen) button,.ps-motor .pm-platz,.ps-motor .pm-organe button{background:#13283A;border:1px solid #25435A;border-radius:.5rem;padding:.375rem .75rem;text-align:left}
.ps-motor button[aria-pressed="true"],.ps-motor .pm-organe button[aria-expanded="true"]{background:#E9FBFF;color:#06141D;border-color:#E9FBFF}
.ps-motor .pm-reiter span,.ps-motor .pm-stufen span{font-variant-numeric:tabular-nums;font-weight:700}
.ps-motor .pm-kette{display:grid;grid-template-columns:repeat(auto-fit,minmax(8rem,1fr));gap:.375rem}
.ps-motor .pm-platz{width:100%;height:100%;display:grid;align-content:start;gap:.125rem;border-bottom-width:.25rem}
.ps-motor .pm-platz[data-ton="rot"]{border-bottom-color:#FF6B6B}.ps-motor .pm-platz[data-ton="orange"]{border-bottom-color:#FFB454}.ps-motor .pm-platz[data-ton="voraus"]{border-bottom-color:#7CC0FF}.ps-motor .pm-platz[data-ton="ruhig"]{border-bottom-color:#3E8E6A}
.ps-motor .pm-platz[data-ton="teil"],.ps-motor .pm-platz[data-ton="ungelesen"],.ps-motor .pm-platz[data-ton="laedt"]{border-bottom-style:dotted;border-bottom-color:#8FA6B8}
.ps-motor .pm-tun{grid-column:1/-1;justify-self:start;display:inline-flex;align-items:center;min-height:2.75rem;padding:0 .875rem;color:#F2F7FA;background:#13283A;border:1px solid #3A5A72;border-radius:.5rem;text-decoration:none}
.ps-motor .pm-tun:hover{border-color:#9AD0FF}
.ps-motor .pm-stufen{display:grid;grid-template-columns:repeat(auto-fit,minmax(9rem,1fr));gap:.375rem;margin:.5rem 0}
.ps-motor .pm-stufen button{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:.5rem;align-items:center}.ps-motor .pm-stufen i{font-style:normal;opacity:.75}
.ps-motor .pm-motoren{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr));gap:.5rem}
.ps-motor .pm-motoren li{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:auto 1fr auto;gap:.25rem .75rem;align-items:start;padding:.75rem;background:#08121B;border:1px solid #1C3345;border-radius:.5rem}
.ps-motor .pm-motoren :is(.pm-unter,.pm-hinweis){grid-column:1/-1}.ps-motor .pm-motoren .pm-tun{background:#13283A}
.ps-motor .pm-stand{color:var(--tx-body,#B9CEDC)}.ps-motor [data-zustand="laeuft"]>.pm-stand{color:#59D6A2}.ps-motor .pm-liste li[data-ergebnis="fehler"] .pm-unter:last-child{color:#FFB454}
.ps-motor .pm-nur-hoeren{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.ps-motor .pm-suche{display:grid;gap:.25rem;margin:.5rem 0;color:var(--tx-body,#B9CEDC)}
.ps-motor .pm-suche input{font:inherit;font-size:var(--fs-lg,1rem);color:#F2F7FA;background:#08121B;border:1px solid #3A5A72;border-radius:.5rem;padding:.5rem .75rem;min-height:2.75rem;width:100%;box-sizing:border-box}
.ps-motor .pm-organe{display:grid;grid-template-columns:repeat(auto-fit,minmax(13rem,1fr));gap:.5rem}
.ps-motor .pm-organe button{width:100%;height:100%;display:grid;align-content:start;gap:.25rem}.ps-motor .pm-organe button[data-aktiv]{border-color:#59D6A2}
.ps-motor .pm-organe small{font-size:inherit;opacity:.8}
.ps-motor .pm-organe button[data-weg]{border-left-width:.25rem}.ps-motor .pm-organe button[data-weg="aktiv"]{border-left-color:#59D6A2}.ps-motor .pm-organe button:is([data-weg="unvollstaendig"],[data-weg="ungelesen"]){border-left-style:dotted;border-left-color:#FFB454}
.ps-motor .pm-kreis li{display:grid;grid-template-columns:7rem minmax(0,1fr);gap:.125rem .75rem;padding:.5rem 0 .5rem .75rem;border-left:.25rem solid #7CC0FF;overflow-wrap:anywhere}.ps-motor .pm-kreis :is(.pm-unter,.pm-tun){grid-column:2}
.ps-motor .pm-kreis li[data-linie="gestrichelt"]{border-left-style:dashed}.ps-motor .pm-kreis li[data-linie="gepunktet"]{border-left-style:dotted;border-left-color:#8FA6B8}
.ps-motor .pm-legende{display:flex;flex-wrap:wrap;gap:.25rem 1.25rem;margin:.5rem 0;color:var(--tx-body,#B9CEDC)}.ps-motor .pm-legende span{padding-left:.5rem;border-left:.25rem solid #7CC0FF}.ps-motor .pm-legende [data-linie="gestrichelt"]{border-left-style:dashed}.ps-motor .pm-legende [data-linie="gepunktet"]{border-left-style:dotted;border-left-color:#8FA6B8}
.ps-motor [data-motor-teil="kreis"] p[data-anpassen]{margin:.75rem 0 .5rem}
.ps-motor .pm-innen{margin:.75rem 0 0;padding:.75rem;background:#08121B;border-radius:.5rem}
.ps-motor .pm-anschluesse li{border-top:1px solid #1C3345}.ps-motor .pm-anschluesse li:first-child{border-top:0}
.ps-motor .pm-anschluesse summary{display:grid;grid-template-columns:3rem minmax(0,1fr) auto;gap:.25rem .75rem;align-items:center;min-height:2.75rem;cursor:pointer;list-style:none}
.ps-motor .pm-anschluesse summary::-webkit-details-marker{display:none}
.ps-motor .pm-anschluesse i{border-top:.25rem solid #59D6A2}.ps-motor .pm-anschluesse [data-strich="gepunktet"] i{border-top:.25rem dotted #FFB454}.ps-motor .pm-anschluesse [data-urteil="nicht"] i{border-top-color:#8FA6B8}
.ps-motor .pm-anschluesse details>p{padding:0 0 .5rem}
.ps-motor .pm-alarm{border:1px solid #2E6B54;border-radius:.75rem;padding:.75rem 1rem;margin:0 0 .75rem;background:#0C2019}
.ps-motor .pm-alarm[data-zustand="alarm"]{background:#7A1420;border-color:#FF8A8A;color:#fff}.ps-motor .pm-alarm[data-zustand="alarm"] :is(.pm-neben,.pm-unter,.pm-link){color:#fff}.ps-motor .pm-alarm[data-zustand="alarm"] li{border-color:#B4505A}
.ps-motor .pm-alarm[data-zustand="ungelesen"]{background:#2A2110;border-color:#8A6A2C}
.ps1215-tor:has(.pl[data-pl-design]) .ps1215-platz>:first-child>.ps-motor[data-motor-kopf]{margin-top:3.75rem}
[data-alarm-voll],[data-alarm-oben]{position:absolute;left:0;right:0;max-height:35dvh;overflow:auto;box-sizing:border-box;padding:.5rem .75rem}
[data-alarm-voll]{top:calc(-1*var(--pm-kopf-h,0rem));z-index:60}[data-alarm-oben]{top:0}
.ps1215-tor :is([data-alarm-voll],[data-alarm-oben])>.ps-motor[data-motor-kopf][data-motor-kopf]{margin-top:0!important}:is([data-alarm-voll],[data-alarm-oben]) .pm-alarm{margin:0}
@media (max-width:47.5rem){.ps1215-tor[data-pm-kopf]::before{content:"";grid-column:1/-1;grid-row:2}}
div.ps1215-tor.ps1215-tor[data-pm-kopf][data-pm-kopf]{position:relative;padding-top:var(--pm-kopf-h)!important}
.ps1215-tor .ps1215 .pl.pl-in-app.pl-voll[data-pm-kopf]{border-top:var(--pm-kopf-h) solid #050D14;box-sizing:border-box;overflow:visible}
.ps-motor .pm-alarm-kopf{display:flex;flex-wrap:wrap;gap:.25rem .75rem}
@container (max-width:34rem){.ps-motor .pm-liste li{grid-template-columns:minmax(0,1fr)}.ps-motor .pm-neben{text-align:left}}
@container (min-width:60rem){.ps-motor :is(.pm-organe,ul.pm-kette){grid-template-columns:repeat(4,minmax(0,1fr))}.ps-motor .pm-gitter{grid-template-columns:repeat(2,minmax(0,1fr))}.ps-motor [data-motor-teil="stoerungen"]{grid-column:1/-1;grid-row:1}.ps-motor :is([data-motor-teil="organ"],[data-motor-teil="anschluesse"],.pm-teil:only-child,[data-motor-teil="durchgang"]:last-child,[data-motor-teil="sicht"]){grid-column:1/-1}.ps-motor .pm-zwei{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 1.5rem}.ps-motor :is([data-motor-teil="organe"],[data-motor-teil="motoren"],[data-motor-teil="kreis"]){grid-column:1/-1}.ps-motor [data-motor-teil="anschluesse"]{grid-column:1/-1}}
`;
