// PLANSPIEL 1222 · bild/ — la feuille de la VILLE quand le plan est allumé : contrastes des étiquettes, panneaux qui ne recouvrent rien.
// La porte, l'en-tête et le téléphone : design/altbau.css.js, une seule feuille pour la mise en page.
// Rem seulement (1px permis) ; les tailles dans le SVG sont celles de la carte. Rien n'est retiré.
const PL = ".ps1215 .pl.pl-in-app[data-plan1222]", SVG = `${PL} .pl-svg.plan1222`;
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
${SVG} .weg-voll{opacity:1;stroke:#FFDC8F}
${SVG} .ln-dienst{opacity:.5}
${SVG} .plan-weiter rect{fill:#04101A;fill-opacity:.92;stroke:#FFDC8F;stroke-opacity:.8;stroke-width:1.2}
${SVG} .plan-weiter-t{fill:#FFE9B8;font-weight:700}
${SVG} .plan-weiter{pointer-events:none}
${SVG} .stiel{stroke-opacity:.95;stroke-width:1.6}
${PL} .pl-seit-platz *{min-width:0;white-space:normal;overflow-wrap:anywhere}
.ps1215 .p22-unten{padding:.75rem;color:#DCE7EE}
.ps1215 .p22-unten:empty,.ps1215 .p22-fiche:empty{display:none}
.ps1215 .p22-teil+.p22-teil{margin-top:.75rem}
.ps1215 .p22-pfad{display:flex;flex-wrap:wrap;align-items:center;gap:.75rem;margin:.75rem 0;font-size:var(--fs-md,.9375rem)}
.ps1215 .p22-pfad button{min-height:2.75rem;padding:.375rem 1rem;border-radius:.75rem;border:1px solid #2E4A60;background:#101F2B;color:#F2F7FA;font:inherit;font-weight:700}
.ps1215 .p22-pfad button:focus-visible{outline:.125rem solid #9FEAFF;outline-offset:.125rem}
${PL} .p22-fiche{margin:0 0 1rem;padding:0 0 1rem;border-bottom:1px solid #22394B}
`;
