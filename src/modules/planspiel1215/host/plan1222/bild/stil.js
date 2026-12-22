// PLANSPIEL 1222 · bild/ — la feuille de la VILLE quand le plan est allumé : contrastes des étiquettes, panneaux qui ne recouvrent rien.
// Rem seulement (1px permis) ; les tailles dans le SVG sont celles de la carte. Rien n'est retiré.
const PL = ".ps1215 .pl.pl-in-app[data-plan1222]", SVG = `${PL} .pl-svg.plan1222`;
const TOR = ".ps1215-tor.ps1215-tor.ps1215-tor[data-ps-tor=planspiel]:has(.pl[data-plan1222])";
export const STIL = `
${SVG} .chip-r{fill:#0A1823;fill-opacity:1;stroke-opacity:.9;stroke-width:1.4}
${SVG} .chip-n{fill:#FFFFFF}
${SVG} .chip-z{fill:#C6D6E2}
${SVG} .chip-z.z-wert{fill:#F2F7FA}
${SVG} .chip-z.z-leer{fill:#B3C3D0;font-weight:600}
${SVG} .chip-z.z-leise{fill:#B9CBD8}
${SVG} .chip-z.z-rot{fill:#FFB0A8;font-weight:700}
${SVG} .chip-z.z-gelb{fill:#FFD08A;font-weight:700}
${SVG} .chip-z.z-ok{fill:#7FF0CC}
${SVG} .o-lohn .chip-n{fill:#D5DEE6}
${SVG} .plan-eng .chip-r{fill:#3A1210;stroke:#FF5A4E;stroke-opacity:1;stroke-width:2.6}
${SVG} .plan-rot .chip-r{stroke-width:1.8}
${SVG} .stiel{stroke-opacity:.95;stroke-width:1.6}
${TOR}{display:grid!important;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:0}
${TOR}>*{grid-column:1/-1;min-width:0}
${TOR}>.seg2{position:static!important;display:flex!important;flex-wrap:nowrap!important;width:max-content;grid-column:1;grid-row:1;margin:.5rem 0 .5rem .75rem!important}
${TOR}>.ps1215-platz{display:contents}
${TOR} .ps1215-platz>*{grid-column:1/-1;min-width:0}
${TOR} .ps1215-platz>.ps1215{grid-row:2}
${TOR} .ps1215-platz>:not(.ps1215):has(.ps-liste-tor){grid-column:2;grid-row:1}
${TOR} .ps1215-platz>:not(.ps1215):has(.ps-liste-tor[data-blick=liste]){grid-column:1/-1;grid-row:2}
${TOR} .ps-liste-tor{display:flex;flex-wrap:wrap;align-items:center;gap:.375rem .75rem;margin:.5rem .75rem}
${TOR} .ps-liste-tor>*{margin:0!important}
${TOR} .ps-liste-tor>:first-child{flex:1 1 14rem;min-width:0}
${TOR} .ps-liste-tor[data-blick=liste]>*{flex:1 1 100%}
${PL}[data-pl-design] .pl-kopf{left:.75rem}
${PL} .pl-seit-platz *{min-width:0;white-space:normal;overflow-wrap:anywhere}
.ps1215 .p22-unten{padding:.75rem;color:#DCE7EE}
.ps1215 .p22-unten:empty,.ps1215 .p22-fiche:empty{display:none}
.ps1215 .p22-teil+.p22-teil{margin-top:.75rem}
.ps1215 .p22-pfad{display:flex;flex-wrap:wrap;align-items:center;gap:.75rem;margin:.75rem 0;font-size:var(--fs-md,.9375rem)}
.ps1215 .p22-pfad button{min-height:2.75rem;padding:.375rem 1rem;border-radius:.75rem;border:1px solid #2E4A60;background:#101F2B;color:#F2F7FA;font:inherit;font-weight:700}
.ps1215 .p22-pfad button:focus-visible{outline:.125rem solid #9FEAFF;outline-offset:.125rem}
${PL} .pl-seite:has(.p22-fiche:not(:empty)){overflow:auto;overscroll-behavior:contain}
${PL} .p22-fiche{flex:none;padding:1rem 1rem 0}
@media (max-width:47.5rem){
${TOR} .ps1215-platz>.ps1215{grid-row:3}
${TOR} .ps1215-platz>:not(.ps1215):has(.ps-liste-tor:not([data-blick=liste])){display:contents}
${TOR} .ps-liste-tor:not([data-blick=liste]){display:contents}
${TOR} .ps-liste-tor:not([data-blick=liste])>*{grid-column:1/-1;grid-row:2;margin:.375rem .5rem!important}
${TOR} .ps-liste-tor:not([data-blick=liste])>.ps-liste-wahl{grid-column:2;grid-row:1;justify-self:end;margin:.5rem .5rem 0 0!important}
${TOR}>.seg2{margin:.5rem 0 0 .5rem!important}
${TOR} .ps-liste-tor>.ps-liste-band{padding:.25rem .625rem;font-size:var(--fs-sm,.8125rem);line-height:1.25}
${PL}[data-pl-design] .pl-kopf{display:flex!important;flex-wrap:wrap;align-items:center;justify-content:flex-start;gap:.375rem;left:.5rem}
${PL}[data-pl-design] .pl-kopf>*{position:static!important;margin:0!important}
${PL}[data-pl-design] .pl-kopf>.pl-titel{flex:1 1 100%!important;max-width:none!important;order:1;flex-direction:row;flex-wrap:wrap;align-items:center;justify-content:space-between!important;gap:.125rem .5rem;min-height:0;padding:.375rem .75rem}
${PL} .pl-kopf>.pl-zeit{order:2;flex:1 1 11rem;min-width:0}
${PL} .pl-kopf>.pl-werk{order:3;flex:none;display:flex!important}
${PL} .pl-kopf .pl-werk>*{position:static!important;margin:0!important}
${PL} .pl-kopf>.pl-seit-platz{order:4;flex:1 1 8rem;min-width:0;min-height:0}
${PL} .pl-seit-platz .ps-seit{position:static!important;padding:.375rem .625rem!important;font-size:var(--fs-sm,.8125rem);min-height:0}
${PL} .pl-seit-platz .ps-seit>*{min-height:0;padding-block:0;gap:0 .5rem;flex-wrap:wrap}
${PL} .pl-seit-platz .ps-seit :is(b,span,small,p,button){font-size:var(--fs-sm,.8125rem)}
}
`;
