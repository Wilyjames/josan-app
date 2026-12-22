// PLANSPIEL 1222 · bild/ — la feuille de la SCÈNE et de la DISPOSITION (les composants communs : design/). Rem seulement (1px permis).
// La page n'a plus de panneau flottant : en-tête, onglets, scène, fiche sont des cases d'une grille, rien ne recouvre rien.
const PL = ".ps1215 .pl.pl-in-app[data-plan1222]";
const TOR = ".ps1215-tor.ps1215-tor.ps1215-tor[data-ps-tor=planspiel]:has(.pl[data-plan1222])";
export const STIL = `
${TOR}{display:grid!important;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:0 .75rem}
${TOR}>*{grid-column:1/-1;min-width:0}
${TOR}>.seg2{position:static!important;display:flex!important;flex-wrap:nowrap!important;width:max-content;grid-column:1;grid-row:1;margin:.625rem 0 0 .75rem!important}
${TOR}>.ps1215-platz{display:contents}
${TOR} .ps1215-platz>*{grid-column:1/-1;min-width:0}
${TOR} .ps1215-platz>.ps1215{grid-row:2}
${TOR} .ps1215-platz>:not(.ps1215):has(.ps-liste-tor){grid-column:2;grid-row:1}
${TOR} .ps1215-platz>:not(.ps1215):has(.ps-liste-tor[data-blick=liste]){grid-column:1/-1;grid-row:2}
${TOR} .ps-liste-tor{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem;margin:.625rem .75rem 0 0}
${TOR} .ps-liste-tor>*{margin:0!important}
${TOR} .ps-liste-tor>:first-child{flex:1 1 14rem;min-width:0}
${TOR} .ps-liste-tor[data-blick=liste]>*{flex:1 1 100%}
${PL} .pl-kopf>.pl-seit-platz{position:relative!important;flex:1 1 14rem;min-width:0;min-height:0}
${PL} .pl-seit-platz .ps-seit{position:static!important;box-shadow:none;padding:.5rem .75rem;font-size:.875rem}
${PL} .pl-seit-platz .ps-seit :is(b,span,small){font-size:.875rem;white-space:normal;overflow-wrap:anywhere;min-width:0}
${PL} .pl-seit-platz .ps-seit>:first-child{display:flex;flex-wrap:wrap;gap:0 .75rem;min-width:0}
${PL} .pl-titel{padding-block:.5rem}
${PL} .pl-titel .pl-eyebrow{display:none}
${PL}{display:flex;flex-direction:column;gap:.625rem;height:auto;min-height:0;overflow:visible;padding:.75rem;background:#07111A}
${PL}.pl-voll{height:100dvh;overflow:auto}
${PL} .pl-kopf{position:static!important;inset:auto;display:flex!important;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.625rem 1rem;padding:0;background:none;border:0;box-shadow:none;pointer-events:auto}
${PL} .pl-kopf>*{position:static!important;margin:0!important;max-width:100%!important}
${PL} .pl-werk{flex-wrap:wrap;height:auto!important}
${PL} .pl-werk>*{position:static!important;margin:0!important}
${PL} .pl-werk .pl-wk-g [data-z=aus],${PL} .pl-werk .pl-wk-g [data-z=ein],${PL} .pl-werk .pl-wk-g [data-z=ganz],${PL} .pl-zeichen,${PL} .pl-start{display:none!important}
${PL} .pl-buehne{position:relative!important;inset:auto!important;display:grid;grid-template-columns:minmax(0,1fr);grid-template-areas:"fragen" "platz";gap:.75rem;overflow:visible;background:none;border:0;border-radius:0}
${PL}[data-seite] .pl-buehne{grid-template-columns:minmax(0,1fr) minmax(20rem,24rem);grid-template-areas:"fragen fragen" "platz seite"}
${PL} .p22-platz{grid-area:platz;min-width:0}
${PL} .pl-fragen{grid-area:fragen;position:static!important;transform:none!important;width:auto!important;max-width:100%!important;justify-self:start;display:flex;flex-wrap:wrap;gap:.125rem;padding:.25rem;border-radius:.875rem;box-shadow:none;background:#0B1925;border:1px solid #1B3143}
${PL} .pl-fragen button{flex:0 0 auto;min-height:2.75rem;border-radius:.625rem}
${PL} .pl-seite{grid-area:seite;position:sticky!important;inset:auto!important;top:.75rem!important;width:auto!important;height:calc(100dvh - 6rem)!important;max-height:56rem;border-radius:1rem;box-shadow:none}
${PL} .pl-karte{position:absolute!important;inset:0 0 auto 0;height:40rem;visibility:hidden;pointer-events:none;content-visibility:hidden;contain:strict;z-index:-1}
${PL} .pl-spiel{position:sticky!important;bottom:.75rem!important;grid-column:1/-1;left:auto!important;transform:none!important;justify-self:center}
${PL}:has(.pl-innen:not([hidden])){height:calc(100dvh - 2.5rem)}
${PL}:has(.pl-innen:not([hidden])) .p22-platz{display:none}
.ps1215 .p22-fiche-platz:empty{display:none}
.ps1215 .p22-fiche-platz{flex:none;padding:1rem 1rem .5rem}
${PL} .pl-seite:has(.p22-fiche){display:block;overflow:auto;overscroll-behavior:contain}
${PL} .pl-seite:has(.p22-fiche) :is(.pl-blatt,.pl-blatt-i){display:block;height:auto!important;max-height:none!important;overflow:visible!important}
${PL} .pl-seite:has(.p22-fiche) .pl-blatt>.pl-blatt-k{display:none!important}
.ps1215 .p22-fh{display:flex;align-items:flex-start;justify-content:space-between;gap:.75rem}.ps1215 .p22-fh h2{display:flex;align-items:center;gap:.5rem;margin:0;font-size:1.25rem;line-height:1.25;font-weight:700}
.ps1215 .p22-zu{flex:none;width:2.75rem;height:2.75rem;text-align:center!important;font-size:1.25rem!important;border-radius:.75rem;background:#13283A!important}
.ps1215 .p22-mess{display:grid;grid-template-columns:repeat(auto-fit,minmax(8.5rem,1fr));gap:.625rem 1rem}.ps1215 .p22-mess>div{display:flex;flex-direction:column}.ps1215 .p22-mess dt{color:var(--t2)}.ps1215 .p22-mess dd{font-size:1.125rem;font-weight:700}.ps1215 .p22 .rot{color:#FF9187}
.ps1215 .p22-ewert b{font-size:1.125rem;margin-right:.375rem}
.ps1215 .p22-urs li,.ps1215 .p22-urs button{display:flex;align-items:center;justify-content:space-between;gap:.75rem}.ps1215 .p22-urs li{border-bottom:1px solid var(--l);min-height:2.75rem}.ps1215 .p22-urs button{width:100%;min-height:2.75rem}.ps1215 .p22-urs button:hover span{color:var(--c)}.ps1215 .p22-urs small{display:block}

.ps1215 .p22{container-type:inline-size;--g:#3DDC97;--a:#FFB547;--r:#FF6B5E;--c:#9FEAFF;--b:#7CC0FF;--gold:#FFD27A;--t:#F2F7FA;--t2:#B9CEDC;--t3:#8FA6B8;--l:#1D3549;--f:#0D1C28;
display:flex;flex-direction:column;gap:.75rem;color:var(--t);font-family:var(--jf,inherit);font-size:.875rem;line-height:1.35;font-variant-numeric:tabular-nums}
.ps1215 .p22 :is(ol,ul,dl,dd,h3,h4,p){margin:0;padding:0;list-style:none}
.ps1215 .p22 button{font:inherit;color:inherit;text-align:left;cursor:pointer;background:none;border:0;padding:0;-webkit-tap-highlight-color:transparent}
.ps1215 .p22 :is(button,[tabindex]):focus-visible{outline:.125rem solid var(--c);outline-offset:.125rem}
.ps1215 .p22 .nix{color:var(--t3);font-weight:500}
.ps1215 .p22-lampe{display:inline-block;flex:none;width:.625rem;height:.625rem;border-radius:50%;background:transparent;box-shadow:inset 0 0 0 .125rem #54697B}
.ps1215 .p22-lampe.z-gut{background:var(--g);box-shadow:none}.ps1215 .p22-lampe.z-achtung{background:var(--a);box-shadow:none;border-radius:.125rem;transform:rotate(45deg) scale(.9)}.ps1215 .p22-lampe.z-rot{background:var(--r);box-shadow:none;border-radius:.125rem}.ps1215 .p22-lampe.z-offen{background:var(--c);box-shadow:none}
.ps1215 .p22-leiste{margin:-.25rem 0;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.5rem 1rem}
.ps1215 .p22-pfad{display:flex;flex-wrap:wrap;align-items:center;font-size:1.0625rem}
.ps1215 .p22-pfad li{display:flex;align-items:center;min-height:2.75rem}
.ps1215 .p22-pfad li+li::before{content:"›";padding:0 .625rem;color:var(--t3)}
.ps1215 .p22-pfad button{min-height:2.75rem;color:var(--c)}.ps1215 .p22-pfad button:hover{text-decoration:underline;text-underline-offset:.25rem}
.ps1215 .p22-pfad span{font-weight:700}.ps1215 .p22-pfad small{font-size:.8125rem;font-weight:500;color:var(--t3);margin-right:.375rem}
.ps1215 .p22-um{display:flex;padding:.1875rem;border-radius:.75rem;background:#0B1925;border:1px solid #1B3143}
.ps1215 .p22-um button{min-height:2.5rem;padding:0 .875rem;border-radius:.5625rem;color:var(--t2);font-weight:600}
.ps1215 .p22-um button.an{background:#E9FBFF;color:#06141D}
.ps1215 .p22-kacheln{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.625rem}
.ps1215 .p22-kachel{display:flex!important;flex-direction:column;gap:.125rem;width:100%;height:100%;padding:.5rem .875rem!important;border-radius:.875rem;background:var(--f)!important;border:1px solid var(--l)!important}
.ps1215 button.p22-kachel:hover{border-color:#3A6280!important}
.ps1215 .p22-kachel span{display:flex;align-items:center;gap:.5rem;color:var(--t2)}
.ps1215 .p22-kachel b{font-size:1.5rem;line-height:1.2;font-weight:700;letter-spacing:-.01em}.ps1215 .p22-kachel.z-rot b:not(.nix){color:#FF9187}.ps1215 .p22-kachel.z-achtung b{color:var(--a)}
.ps1215 .p22-kachel b.nix{font-size:1.125rem;line-height:1.6}
.ps1215 .p22 small{font-size:.8125rem;color:var(--t3);font-weight:400}

.ps1215 .p22-karte{position:relative;isolation:isolate;padding:.75rem 1rem 1rem;border-radius:1.125rem;border:1px solid #16293A;background:radial-gradient(120% 60% at 50% 48%,#10283A 0,#0A1925 45%,#07111A 100%)}
.ps1215 .p22-svg{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:visible}
.ps1215 .p22-karte section{position:relative;z-index:1}
.ps1215 .p22-ebene{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 .625rem;font-size:1rem;font-weight:700;color:var(--t)}
.ps1215 .p22-kreis ol,.ps1215 .p22-kette ol{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));column-gap:1.75rem}
.ps1215 .p22-kette ol{column-gap:0}
.ps1215 .p22-kreis ol{margin-top:2.125rem}
.ps1215 .p22-kreis li,.ps1215 .p22-b{display:grid;grid-template-rows:subgrid;grid-row:span 3;align-content:start;min-width:0}
.ps1215 .p22-kreis ol,.ps1215 .p22-bed ul{row-gap:.375rem}
.ps1215 .p22-kn{position:relative;display:flex!important;flex-direction:column;gap:.0625rem;min-width:0;min-height:2.75rem;transition:border-color .15s,background .15s}
.ps1215 .p22-kn>span{display:flex;align-items:center;gap:.4375rem;font-weight:600;overflow-wrap:anywhere;hyphens:auto}
.ps1215 .p22-e .p22-kn,.ps1215 .p22-b .p22-kn{padding:.5rem .625rem!important;border-radius:.75rem;background:#0F2231!important;border:1px solid #2A4A61!important}
.ps1215 .p22-e.dazu .p22-kn{border:1px dashed var(--b)!important;background:#0C1E2D!important}
.ps1215 .p22-e .p22-kn b{font-size:1.0625rem}.ps1215 .p22-e .p22-kn.z-rot b{color:#FF9187}.ps1215 .p22-e .p22-kn b.nix,.ps1215 .p22-b .p22-kn b.nix{font-size:.875rem}
.ps1215 .p22-kn:hover{border-color:#5C8DB0!important}
.ps1215 .p22-kn.leise{opacity:.42}.ps1215 .p22-kn.mit{border-color:var(--c)!important}
.ps1215 .p22-kn.an{border-color:var(--c)!important;background:#17364A!important}
.ps1215 .p22-kette{margin-top:1.75rem}
.ps1215 .p22-kette .p22-ebene{margin-bottom:.75rem}
.ps1215 .p22-g{display:grid;grid-template-rows:subgrid;grid-row:span 5;min-width:0}
.ps1215 .p22-g>:is(.p22-profile,.p22-dinge),.ps1215 .p22-e>:is(.p22-profile,.p22-dinge),.ps1215 .p22-b>:is(.p22-profile,.p22-dinge){align-content:flex-start}
.ps1215 .p22-g .p22-kn{margin:0 .25rem;padding:.375rem .5rem!important;border-radius:.75rem;border:1px solid transparent!important;min-height:6rem}
.ps1215 .p22-g .p22-kn i{font-style:normal;color:var(--t3);font-weight:500}
.ps1215 .p22-g .p22-kn b{font-size:1.25rem;line-height:1.25}.ps1215 .p22-g .p22-kn b.nix{font-size:.9375rem;line-height:1.65}
.ps1215 .p22-g .p22-kn.z-rot b:not(.nix){color:#FF9187}.ps1215 .p22-g .p22-kn.z-achtung b{color:var(--a)}
.ps1215 .p22-quelle{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ps1215 .p22-g.engpass .p22-kn{padding-top:.5rem!important;background:rgba(255,107,94,.12)!important;border-color:var(--r)!important}
.ps1215 .p22-eng{position:absolute;left:.5rem;top:-.875rem;white-space:nowrap;padding:.0625rem .5rem;line-height:1.2;border-radius:.5rem;background:var(--r);color:#2A0704;font-style:normal;font-weight:700;font-size:.8125rem}
.ps1215 .p22-bahn{display:block;height:8.5rem}
.ps1215 .p22-ab{display:flex;flex-direction:column;gap:.125rem;min-height:2.75rem;padding:.125rem .25rem 0 .375rem}
.ps1215 .p22-verlust{color:#FF9187;font-weight:700}.ps1215 .p22-offen{color:#E3B563}
.ps1215 .p22-profile,.ps1215 .p22-dinge{display:flex;flex-wrap:wrap;gap:.25rem}
.ps1215 .p22-g .p22-profile,.ps1215 .p22-g .p22-dinge{padding:.25rem .625rem 0 .25rem}
.ps1215 .p22-prof{min-height:1.75rem;max-width:100%;padding:0 .5rem!important;border-radius:.5rem;background:#142C3D!important;color:var(--t2)!important;font-size:.8125rem!important;overflow-wrap:anywhere;hyphens:auto;line-height:1.2}
.ps1215 .p22-prof b{margin-left:.375rem;color:#FF9187}.ps1215 .p22-prof:hover{background:#1D3F56!important;color:var(--t)!important}.ps1215 .p22-prof.an{background:var(--c)!important;color:#06141D!important}
.ps1215 .p22-ding{display:inline-flex!important;align-items:center;gap:.375rem;min-height:1.75rem;padding:0 .5rem!important;border-radius:.5rem;border:1px solid var(--l)!important;background:#0B1925!important;font-size:.8125rem!important}
.ps1215 .p22-bed{margin-top:3.5rem}.ps1215 .p22-bed ul{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));column-gap:.5rem}
.ps1215 .p22-bed{display:flex;flex-direction:column-reverse;gap:.75rem}
.ps1215 .p22-b .p22-kn{min-height:5rem;justify-content:space-between}.ps1215 .p22-b .p22-kn>span{align-items:flex-start}.ps1215 .p22-b .p22-kn .p22-lampe{margin-top:.25rem}
.ps1215 .p22-b .p22-kn b{font-size:.875rem;font-weight:600;color:var(--t2)}.ps1215 .p22-b .p22-kn.z-rot{border-color:#8E4038!important}.ps1215 .p22-b .p22-kn.z-rot b{color:#FF9187}

.ps1215 .p22-svg path{fill:none}
.ps1215 .p22-svg .b-ist{fill:url(#p22-gold)}.ps1215 .p22-svg .b-offen{fill:url(#p22-weg)}.ps1215 .p22-svg .b-ungelesen{fill:rgba(143,166,184,.07);stroke:#5B7488;stroke-width:1;stroke-dasharray:5 5}
.ps1215 .p22-svg .b-verlust{fill:url(#p22-rot)}.ps1215 .p22-svg .b-soll{stroke:#E9FBFF;stroke-width:2;stroke-dasharray:2 4}
.ps1215 .p22-svg .b-strom{stroke:rgba(255,255,255,.75);stroke-width:2.5;stroke-linecap:round;stroke-dasharray:2 26;animation:p22-strom 2.6s linear infinite}
@keyframes p22-strom{from{stroke-dashoffset:28}to{stroke-dashoffset:0}}
.ps1215 .p22-svg :is(.w-ziel,.w-stell){stroke:#C5D8E4;stroke-width:1.5}.ps1215 .p22-svg .w-rueck{stroke:var(--b);stroke-width:1.5;stroke-dasharray:6 4}.ps1215 .p22-svg .w-dazu{stroke:var(--b);stroke-width:1.5;stroke-dasharray:4 4}.ps1215 .p22-svg .w-stoer{stroke:var(--r);stroke-width:1.5;stroke-dasharray:4 4}
.ps1215 .p22-svg .w-rohr{stroke:#3B5A70;stroke-width:3}.ps1215 .p22-svg .w-rohr.z-gut{stroke:#2FA877}.ps1215 .p22-svg .w-rohr.z-rot{stroke:var(--r);stroke-dasharray:3 5}.ps1215 .p22-svg .w-rohr.z-achtung{stroke:var(--a)}.ps1215 .p22-svg .w-rohr.steig{stroke:#7FA3BC}.ps1215 .p22-svg .w-rohr.z-nix{stroke-width:1.5;stroke-dasharray:3 4}
.ps1215 .p22-svg .w-bezug{stroke:var(--c);stroke-width:2}.ps1215 .p22-svg .w-bezug.str{stroke-dasharray:5 4}
.ps1215 .p22-svg marker path{fill:#C5D8E4}.ps1215 .p22-svg marker:is(.pf-dazu,.pf-rueck) path{fill:var(--b)}.ps1215 .p22-svg marker.pf-stoer path{fill:var(--r)}.ps1215 .p22-svg marker.pf-bezug path{fill:var(--c)}

.ps1215 .p22-block{display:flex;flex-direction:column;gap:.625rem}
.ps1215 .p22-gesamt{display:none;font-size:1.0625rem}.ps1215 .p22-gesamt b{color:#FF9187}
.ps1215 .p22-leer{color:var(--t2)}
.ps1215 .p22-projekte{display:grid;grid-template-columns:repeat(auto-fill,minmax(15rem,1fr));gap:.625rem}
.ps1215 .p22-proj{display:grid!important;grid-template-columns:1fr auto;gap:.25rem .75rem;width:100%;padding:.75rem .875rem!important;border-radius:.875rem;background:var(--f)!important;border:1px solid var(--l)!important}
.ps1215 .p22-proj:hover{border-color:#3A6280!important}.ps1215 .p22-proj>span:first-child{font-weight:600}.ps1215 .p22-proj b.rot{color:#FF9187}.ps1215 .p22-proj small{grid-column:1}
.ps1215 .p22-mini{display:flex;align-items:flex-start;gap:.125rem;width:5.5rem;height:2.25rem;grid-column:2;grid-row:1/4;align-self:center}
.ps1215 .p22-mini i{flex:1;background:#FFC65C;border-radius:.0625rem}.ps1215 .p22-mini i.nix{background:none;box-shadow:inset 0 0 0 1px #3B5A70}
.ps1215 .p22-schichten{display:grid;grid-template-columns:repeat(auto-fill,minmax(19rem,1fr));gap:.5rem}
.ps1215 .p22-sch{display:grid!important;grid-template-columns:auto 1fr;gap:.125rem .625rem;align-items:center;width:100%;min-height:3.5rem;padding:.625rem .75rem!important;border-radius:.75rem;background:var(--f)!important;border:1px solid var(--l)!important}
.ps1215 .p22-sch:hover{border-color:#3A6280!important}.ps1215 .p22-sch span{display:flex;justify-content:space-between;gap:.5rem;flex-wrap:wrap}.ps1215 .p22-sch em{grid-column:2;font-style:normal;color:var(--t2)}.ps1215 .p22-sch.z-rot em{color:#FF9187}
.ps1215 .p22-weg{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:.5rem}.ps1215 .p22-weg.acht{grid-template-columns:repeat(4,minmax(0,1fr))}
.ps1215 .p22-weg li,.ps1215 .p22-weg button{display:grid;grid-template-columns:auto 1fr;gap:.125rem .5rem;align-items:center}.ps1215 .p22-weg li{padding:.625rem .75rem;border-radius:.75rem;background:var(--f);border:1px solid var(--l)}
.ps1215 .p22-weg button{width:100%;min-height:2.75rem}.ps1215 .p22-weg span{grid-column:2;color:var(--t2)}.ps1215 .p22-weg .z-rot span{color:#FF9187}
.ps1215 .p22-profilkreis dl{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.625rem}.ps1215 .p22-profilkreis dl>div{display:flex;flex-direction:column;padding:.75rem .875rem;border-radius:.875rem;background:var(--f);border:1px solid var(--l)}
.ps1215 .p22-profilkreis dt{color:var(--t2)}.ps1215 .p22-profilkreis dd{font-size:1.375rem;font-weight:700}.ps1215 .p22-profilkreis dd.nix{font-size:1rem}
.ps1215 .p22-bez li{display:flex;flex-wrap:wrap;gap:.25rem .625rem;padding:.5rem 0;border-bottom:1px solid var(--l)}.ps1215 .p22-bez span{color:var(--t2)}.ps1215 .p22-ziele li{padding:.375rem 0}
.ps1215 .p22-fk{display:flex;flex-wrap:wrap;gap:.5rem}.ps1215 .p22-tu{min-height:2.75rem;padding:0 .875rem!important;border-radius:.75rem;background:#13283A!important;border:1px solid #25435A!important;font-weight:600}.ps1215 .p22-tu.haupt{background:#E9FBFF!important;color:#06141D!important}

@container (max-width:70rem){.ps1215 .p22-karte:not(.schmal) .p22-kette .p22-ebene small{display:none}.ps1215 .p22-karte:not(.schmal){padding-inline:.625rem;font-size:.8125rem}.ps1215 .p22-karte:not(.schmal) .p22-kreis ol{column-gap:1.125rem}.ps1215 .p22-karte:not(.schmal) .p22-g .p22-kn{margin:0;padding-inline:.375rem!important}.ps1215 .p22-karte:not(.schmal) .p22-kn>span{gap:.25rem}
.ps1215 .p22-karte:not(.schmal) .p22-e .p22-kn{padding:.375rem .5rem!important}.ps1215 .p22-karte:not(.schmal) .p22-e .p22-kn b{font-size:.9375rem}.ps1215 .p22-karte:not(.schmal) .p22-g .p22-kn b{font-size:1.125rem}.ps1215 .p22-karte:not(.schmal) .p22-prof{padding:0 .3125rem!important;font-size:.75rem!important}.ps1215 .p22-karte:not(.schmal) .p22-b .p22-kn{padding:.375rem!important}}

/* schmal : la Kette der Stunde d'abord, en hauteur ; l'artère descend à gauche */
.ps1215 .p22.schmal .p22-kacheln{grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem}.ps1215 .p22.schmal .p22-kachel{padding:.625rem .75rem!important}.ps1215 .p22.schmal .p22-kachel b{font-size:1.1875rem}
.ps1215 .p22-karte.schmal{display:flex;flex-direction:column;gap:1.5rem;padding:.875rem .75rem}
.ps1215 .p22-karte.schmal .p22-kette{order:0;margin:0}.ps1215 .p22-karte.schmal .p22-gesamt{display:block;margin:.25rem 0 .75rem}.ps1215 .p22-karte.schmal .p22-kacheln{position:relative;z-index:1}.ps1215 .p22-karte.schmal .p22-bed{order:1;margin:0;flex-direction:column}.ps1215 .p22-karte.schmal .p22-kreis{order:2}
.ps1215 .p22-karte.schmal .p22-kette ol{display:flex;flex-direction:column;gap:.5rem}
.ps1215 .p22-karte.schmal .p22-g.engpass{margin-top:.5rem}.ps1215 .p22-karte.schmal .p22-g{display:grid;grid-template-rows:none;grid-template-columns:5.5rem minmax(0,1fr);column-gap:.625rem;min-height:6rem}
.ps1215 .p22-karte.schmal .p22-bahn{grid-column:1;grid-row:1/5;height:auto}
.ps1215 .p22-karte.schmal .p22-g>*:not(.p22-bahn){grid-column:2}
.ps1215 .p22-karte.schmal .p22-g .p22-kn{margin:0;min-height:0}.ps1215 .p22-karte.schmal .p22-ab{min-height:0;flex-direction:row;gap:.75rem;padding:0 .5rem}.ps1215 .p22-karte.schmal .p22-g .p22-profile,.ps1215 .p22-karte.schmal .p22-g .p22-dinge{padding:.25rem .5rem 0}
.ps1215 .p22-karte.schmal .p22-prof,.ps1215 .p22-karte.schmal .p22-ding{min-height:2.25rem}
.ps1215 .p22-karte.schmal .p22-bed ul,.ps1215 .p22-karte.schmal .p22-kreis ol{grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem;margin:.625rem 0 0}
.ps1215 .p22-karte.schmal :is(.p22-b,.p22-kreis li){grid-row:auto;grid-template-rows:none;gap:.375rem}.ps1215 .p22-karte.schmal .p22-b .p22-kn{min-height:4.25rem}
.ps1215 .p22.schmal :is(.p22-weg,.p22-weg.acht){grid-template-columns:minmax(0,1fr)}.ps1215 .p22.schmal .p22-profilkreis dl{grid-template-columns:repeat(2,minmax(0,1fr))}.ps1215 .p22.schmal .p22-schichten{grid-template-columns:minmax(0,1fr)}
@media (max-width:60rem){${PL}[data-seite] .pl-buehne{grid-template-columns:minmax(0,1fr);grid-template-areas:"fragen" "platz"}
${PL} .pl-seite{position:fixed!important;inset:auto 0 0 0!important;top:auto!important;height:min(70dvh,38rem)!important;z-index:60;border-radius:1.25rem 1.25rem 0 0}}
@media (max-width:47.5rem){${TOR}{gap:.5rem}${TOR}>.seg2{margin:.5rem 0 0 .5rem!important}
${TOR} .ps1215-platz>:not(.ps1215):has(.ps-liste-tor):not(:has([data-blick=liste])),${TOR} .ps-liste-tor:not([data-blick=liste]){display:contents}
${TOR} .ps-liste-wahl{grid-column:2;grid-row:1;justify-self:end;margin:.5rem .5rem 0 0!important}${TOR} .ps-liste-tor>:first-child{grid-column:1/-1;grid-row:2;margin:0 .5rem!important;font-size:.8125rem;padding-block:.25rem}
${TOR} .ps1215-platz>.ps1215{grid-row:3}
${PL}{padding:.5rem}${PL} .pl-kopf{display:contents!important}${PL} .pl-buehne{order:3}${PL} .pl-kopf>*{order:2;max-width:100%!important}${PL} .pl-kopf>.pl-titel{order:1}${PL} .pl-kopf>.pl-werk{order:4;align-self:flex-start}${PL} .pl-kopf>.pl-seit-platz{order:5;flex:none}
${PL} .pl-fragen{width:100%!important;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));justify-self:stretch}}
@media (prefers-reduced-motion:reduce){.ps1215 .p22-svg .b-strom{animation:none}.ps1215 .p22-kn{transition:none}}
`;
