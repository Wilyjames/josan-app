// PLANSPIEL 1222 · VILLE-PROGNOSE — la feuille : ambre de la Vorschau (maquette B2, #FFCF80), jetons de la ville, rem. Aucune animation.
export const PROGNOSE_CSS = `
.ps1215 .pl-zeit:has(>.vpg-platz){display:flex;flex-wrap:wrap;gap:.5rem;align-items:stretch}
.ps1215 .pl-zeit:has(>.vpg-platz)>:not(.vpg-platz){flex:1 1 0;min-width:0}
.ps1215 .vpg-platz{flex:none;display:flex;min-width:0}
.ps1215 .pl-zeit:has(>.vpg-platz){position:relative}
.ps1215 .vpg-start[aria-expanded=true]{border-color:#FFCF80;color:#FFCF80}
.ps1215 .vpg-platz .vpg-start,.ps1215 :is(.vpg,.vpg-platz) .vpg-knopf{min-height:2.75rem;padding:.25rem .875rem;border:1px solid var(--ps-rand,#223749);border-radius:.75rem;background:#0C1A28;color:#F3F8FC;font:inherit;font-size:var(--fs-md,.875rem);font-weight:600;cursor:pointer}
.ps1215 .vpg-start span,.vpg-kopf b span{color:#FFCF80}
.vpg-start:hover,.vpg-knopf:hover{border-color:#FFCF80}
.ps1215 :is(.vpg,.vpg-platz) .vpg-knopf.haupt{background:#FFCF80;border-color:#FFCF80;color:#1B1403}
.ps1215 :is(.vpg,.vpg-platz) .vpg-text{min-height:2.75rem;padding:0 .25rem;border:0;background:none;color:#FFCF80;font:inherit;font-weight:600;text-decoration:underline;text-underline-offset:.2em;cursor:pointer}
:is(.vpg,.vpg-platz) button:focus-visible{outline:.1875rem solid #FFCF80;outline-offset:.125rem}
.ps1215 .vpg-leiste{box-sizing:border-box;position:absolute;z-index:9;top:calc(100% + .5rem);right:0;width:26rem;max-width:calc(100vw - 2rem);padding:.75rem;border:1px solid #6B5730;border-radius:.75rem;background:#0A1928F2;color:#F3F8FC;font-size:var(--fs-md,.875rem);line-height:1.4}
.vpg-leiste p,.vpg p{margin:.25rem 0}
.vpg-kopf{display:flex;align-items:center;justify-content:space-between;gap:.5rem;margin-bottom:.25rem}
.vpg-kopf b{font-size:var(--fs-lg,1rem)}
.vpg-wann{font-weight:700;color:#FFCF80}
.vpg-leise{color:#A0B6C8;font-size:var(--fs-sm,.8125rem)}
.vpg-reihe{display:flex;flex-wrap:wrap;gap:.5rem;margin:.5rem 0 .25rem}
.vpg-strecke{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));margin:.25rem 0}
.ps1215 .vpg-strecke button,.vpg-strecke button{display:flex;flex-direction:column;align-items:center;gap:.125rem;min-width:0;min-height:2.75rem;padding:.125rem 0 .375rem;border:0;border-radius:.5rem;background:none;color:#A0B6C8;font:inherit;font-size:var(--fs-xs,.75rem);white-space:nowrap;cursor:pointer;font-variant-numeric:tabular-nums}
.vpg-strecke button:hover{background:#13263980}
.vpg-strecke button[aria-checked=true]{background:#132639;color:#F3F8FC;font-weight:700}
.vpg-strecke svg{display:block;width:100%;height:3.25rem}
.vpg-gleis{stroke:#3A5266;stroke-width:3;fill:none;vector-effect:non-scaling-stroke}
.vpg-halt{fill:#0C1A28;stroke:#A0B6C8;stroke-width:2}
.vpg-strecke [aria-checked=true] .vpg-halt{fill:#FFCF80;stroke:#FFCF80}
.vpg-erwartet{fill:#FFCF8038;stroke:#FFCF80;stroke-width:1.5;stroke-dasharray:3 2}
.vpg-offen{fill:#FF8974}.vpg-ist{fill:#DCE9F2}
.ps1215 .vpg .vpg-knopf[aria-pressed=true]{background:#132639;border-color:#FFCF80;color:#FFCF80}
.vpg-zahlen{display:flex;flex-wrap:wrap;gap:.25rem 1.25rem;margin:.5rem 0}.vpg-zahlen b{font-size:var(--fs-xl,1.25rem);font-variant-numeric:tabular-nums}
.vpg{color:#F3F8FC;font-size:var(--fs-md,.875rem);line-height:1.45;padding:1rem;min-width:0}
.vpg h3{margin:0 0 .75rem;font-size:var(--fs-xl,1.25rem)}
.vpg-strecke[data-gross]{grid-template-columns:repeat(auto-fit,minmax(4.5rem,1fr));row-gap:.5rem}
.vpg-strecke[data-gross] button{font-size:var(--fs-sm,.8125rem);padding:.375rem .125rem .5rem}
.vpg-strecke[data-gross] svg{height:4rem}.vpg-strecke[data-gross] button{white-space:normal}
.vpg-strecke small{font-size:var(--fs-xs,.75rem);font-weight:500;color:#FFCF80;overflow-wrap:anywhere}
.vpg-mehr{display:flex;flex-wrap:wrap;gap:0 1rem}.ps1215 .vpg-leiste .vpg-text{font-size:var(--fs-sm,.8125rem)}
.vpg-lehre{margin-top:1rem;padding:.75rem;border:1px solid var(--ps-rand,#223749);border-radius:.75rem}.vpg-lehre h4{margin:0 0 .25rem;font-size:var(--fs-lg,1rem)}
.vpg-legende{display:flex;flex-wrap:wrap;gap:.25rem .5rem;align-items:center;color:#A0B6C8;font-size:var(--fs-sm,.8125rem)}
.vpg-legende i{width:.875rem;height:.875rem;border-radius:.125rem;box-sizing:border-box}
.vpg-legende i[data-art=erwartet]{background:#FFCF8038;border:1px dashed #FFCF80}.vpg-legende i[data-art=offen]{background:#FF8974;margin-left:.5rem}.vpg-legende i[data-art=ist]{background:#DCE9F2;margin-left:.5rem}
.vpg .vpg-satz{font-size:var(--fs-lg,1rem);max-width:60ch}
.pl-svg .vpg-schein{stroke:#FFCF80;stroke-opacity:.16;stroke-linecap:round}
.pl-svg .vpg-weg{stroke:#FFCF80;stroke-linecap:round}
.pl-svg .vpg-faden{stroke:#FFCF80;stroke-opacity:.7;fill:none}.pl-svg .vpg-faden[data-art=offen]{stroke:#FF8974}
.pl-svg .vpg-uhr circle{fill:#0C1A28;stroke:#FFCF80;stroke-width:2}.pl-svg .vpg-uhr path{fill:none;stroke:#FFCF80;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.pl-svg .vpg-marke rect{fill:#0C1A28;stroke:#FFCF80;stroke-width:1.5;stroke-dasharray:3 2.5}
.pl-svg .vpg-marke text{fill:#FFCF80;font-size:var(--fs-md,.875rem);font-weight:700;font-variant-numeric:tabular-nums}
.pl-svg .vpg-marke[data-art=offen] rect{stroke:#FF8974;stroke-dasharray:none}.pl-svg .vpg-marke[data-art=offen] text{fill:#FFB5A6}
.pl-svg .vpg-marke[data-art=erwartet].haupt rect{fill:#FFCF80}.pl-svg .vpg-marke[data-art=erwartet].haupt text{fill:#1B1403}
@media (max-width:47.5rem){.vpg{padding:.75rem .5rem}.ps1215 .vpg-start{padding:.25rem .625rem}.ps1215 .vpg-leiste{left:0;width:auto;max-width:none;padding:.5rem .625rem}.ps1215 .vpg-leiste .vpg-reihe{flex-wrap:nowrap}.ps1215 .vpg-platz .vpg-leiste .vpg-reihe .vpg-knopf{flex:1 1 0;padding:.25rem .375rem;font-size:var(--fs-sm,.8125rem)}.vpg-leiste .vpg-strecke svg{height:2.75rem}.ps1215 .vpg-leiste .vpg-strecke button{letter-spacing:-.02em}.vpg-leiste .vpg-strecke{grid-template-columns:4fr 5fr 5fr 6fr 5fr 6fr 6fr}}
`;
