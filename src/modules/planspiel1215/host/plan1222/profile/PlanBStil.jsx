// PLANSPIEL · PLAN 1222 · profile/ — les quelques règles propres au plan B (le reste : design/). Aucune couleur en dur.
const CSS = `
.p22b{container-type:inline-size;--p22b-a:var(--psd-a4,1rem);display:block;min-width:0;padding:var(--p22b-a);background:var(--psd-flaeche);color:var(--psd-text);border:1px solid var(--psd-rand);border-radius:var(--psd-r-blatt);font-family:var(--jf);font-size:var(--psd-t-text);line-height:1.5}
.p22b[data-eingebettet]{padding:0;border:0;border-radius:0;background:none}
.p22-stadt{display:block;min-width:0;margin-block:var(--psd-a4)}
.p22-stadt>.p22b+.p22b{margin-top:var(--psd-a5);padding-top:var(--psd-a5);border-top:1px solid var(--psd-linie)}
.p22b-kopf{margin:0;font-size:var(--psd-t-blatt);line-height:1.2;letter-spacing:-.015em;color:var(--psd-tinte)}
.p22b-unter{margin:var(--psd-a1) 0 var(--psd-a3);color:var(--psd-leise)}
.p22b-inhalt{padding-top:var(--p22b-a);min-width:0}
.p22b-titel{margin:var(--psd-a2) 0;font-size:var(--psd-t-titel);line-height:1.3;color:var(--psd-tinte);overflow-wrap:anywhere}
.p22b .psd-werte,.p22b .psd-gesten{margin-block:var(--psd-a3)}
.p22b-zahlen{display:flex;flex-wrap:wrap;gap:var(--psd-a3) var(--psd-a6);margin-bottom:var(--psd-a3)}
.p22b-block{display:block}
.p22b-wahl{display:flex;flex-wrap:wrap;gap:var(--psd-a2);margin-bottom:var(--psd-a3)}
.p22b-wahl>button{min-height:var(--psd-ziel);padding:0 var(--psd-a3);border:1px solid var(--psd-linie);border-radius:var(--psd-r-knopf);background:transparent;color:var(--psd-text);font:500 var(--psd-t-neben)/1.25 var(--jf);cursor:pointer}
.p22b-wahl>button[aria-pressed="true"]{background:var(--psd-wahlfl);border-color:var(--psd-wahl);color:var(--psd-wahl);font-weight:700}
.p22b-suche{display:grid;gap:var(--psd-a1);margin-bottom:var(--psd-a3);font-size:var(--psd-t-neben);color:var(--psd-leise)}
.p22b-suche>input{box-sizing:border-box;width:100%;max-width:32rem;min-height:var(--psd-ziel);padding:0 var(--psd-a3);border:1px solid var(--psd-rand);border-radius:var(--psd-r-knopf);background:var(--psd-grund);color:var(--psd-tinte);font:400 1rem/1.4 var(--jf)}
.p22b-treffer{margin:0;color:var(--psd-leise);font-size:var(--psd-t-neben)}
.p22b-last .psd-zeile[aria-pressed="true"]{background:var(--psd-probefl);box-shadow:-.5rem 0 0 var(--psd-probefl),.5rem 0 0 var(--psd-probefl)}
.p22b .psd-zeile,.ps1215 .p22-stadt button.psd-zeile{box-sizing:border-box;padding:var(--psd-a3) 0}
.p22b .psd-zeile:not(:has(>.psd-zeichen)){grid-template-columns:minmax(0,1fr) auto}
.p22b .psd-zeile:not(:has(>.psd-zeichen))>.psd-zeile-text{grid-column:1}
.p22b .psd-zeile:not(:has(>.psd-zeichen))>.psd-zeile-wert{grid-column:2;text-align:end}
.p22b .p22b-last .psd-zeile{grid-template-columns:minmax(0,1fr) 3.5rem}
.p22b-last .psd-zeile:disabled{cursor:default;opacity:1}
.p22b-balken{display:flex;height:.375rem;margin-top:var(--psd-a1);border-radius:var(--psd-r-klein);background:var(--psd-druck);overflow:hidden}
.p22b-balken>*{flex:0 0 auto;width:calc(var(--w,0)*100%);transition:width var(--psd-ruhig) var(--psd-kurve)}
.p22b-balken>i{background:var(--psd-neutral)}.p22b-balken>b{background:var(--psd-probe)}
:is(.p22b-wahl>button,.p22b-suche>input):focus-visible{outline:.125rem solid var(--psd-wahl);outline-offset:.125rem}
/* dans la ville : ses règles générales sur « button » effacent cadre et espace ; ici on les rend aux composants communs */
.ps1215 .p22-stadt button:is(.psd-knopf,[aria-pressed]:not(.psd-zeile)){padding:var(--psd-a2) var(--psd-a3);border:1px solid var(--psd-rand);border-radius:var(--psd-r-knopf);min-height:var(--psd-ziel);font-size:var(--psd-t-neben)}
.ps1215 .p22-stadt button.psd-knopf[data-art="haupt"]{background:var(--psd-haupt);border-color:var(--psd-haupt);color:var(--psd-haupttx)}
.ps1215 .p22-stadt button.psd-knopf[data-art="still"]{padding-inline:0;border-color:transparent;color:var(--psd-wahl)}
.ps1215 .p22-stadt button[aria-disabled="true"]{background:var(--psd-hoch);border-color:var(--psd-linie);color:var(--psd-leise)}
.ps1215 .p22-stadt .p22b-wahl>button[aria-pressed="true"]{background:var(--psd-wahlfl);border-color:var(--psd-wahl);color:var(--psd-wahl)}
.ps1215 .p22-stadt .psd-reiter>button[role="tab"]{padding:0;border-bottom:.125rem solid transparent}
.ps1215 .p22-stadt .psd-reiter>button[aria-selected="true"]{border-bottom-color:var(--psd-wahl)}
@container (min-width:52rem){.p22b-inhalt[data-p22-reiter="profile"] .psd-liste,.p22b-inhalt[data-p22-reiter="funktionen"] .psd-liste,.p22b-last{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:var(--psd-a6)}.p22b :is(.p22b-inhalt[data-p22-reiter="profile"] .psd-liste,.p22b-inhalt[data-p22-reiter="funktionen"] .psd-liste,.p22b-last)>li:nth-child(2){border-top:0}.p22b .p22b-mein{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:var(--psd-a6)}
.p22b-mein>.psd-teil:nth-child(2){border-top:0;padding-top:var(--psd-a1)}}
@container (max-width:30rem){.p22b .psd-reiter{gap:var(--psd-a2);justify-content:space-between}.p22b-wahl{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:thin;padding:.1875rem}.p22b-wahl>button{flex:none}}
@media (prefers-reduced-motion:reduce){.p22b-balken>*{transition:none}}
`;
export default function PlanBStil() { return <style data-p22b="">{CSS}</style>; }
