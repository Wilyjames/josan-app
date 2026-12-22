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
.p22b .p22b-last .psd-zeile[aria-pressed="true"]{background:var(--psd-probefl);box-shadow:-.5rem 0 0 var(--psd-probefl),.5rem 0 0 var(--psd-probefl)}
.p22b .psd-zeile.psd-zeile,.ps1215 .p22-stadt button.psd-zeile{box-sizing:border-box;padding:var(--psd-a3) 0}
.p22b .psd-zeile.psd-zeile:not(:has(>.psd-zeichen)){grid-template-columns:minmax(0,1fr) auto}
.p22b .psd-zeile.psd-zeile:not(:has(>.psd-zeichen))>.psd-zeile-text{grid-column:1}
.p22b .psd-zeile.psd-zeile:not(:has(>.psd-zeichen))>.psd-zeile-wert{grid-column:2;text-align:end}
@container (max-width:30rem){.p22b button.psd-zeile[data-modul-zeile]>.psd-zeile-wert{white-space:normal;max-width:9rem;overflow-wrap:break-word}}
.p22b .p22b-last .psd-zeile.psd-zeile{grid-template-columns:minmax(0,1fr) 3.5rem}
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
/* la boucle dessinée : Soll et Abweichung en haut, Ist et Maßnahme en bas, la Störung entre dans l'Ist */
.p22k{min-width:0;margin-bottom:var(--psd-a3)}
.p22k-bild{display:grid;grid-template-columns:minmax(0,1fr) 1.75rem minmax(0,1fr);grid-template-areas:"soll a abweichung" "d . b" "ist c massnahme" "s . ." "stoerung stoerung stoerung"}
.p22k-schritt{display:flex;flex-direction:column;gap:.125rem;min-width:0;padding:var(--psd-a3);border:1px solid var(--psd-rand);border-radius:var(--psd-r-knopf);background:var(--psd-hoch)}
.p22k-schritt[data-schritt="soll"]{grid-area:soll}.p22k-schritt[data-schritt="abweichung"]{grid-area:abweichung}.p22k-schritt[data-schritt="massnahme"]{grid-area:massnahme}.p22k-schritt[data-schritt="ist"]{grid-area:ist}
.p22k-schritt[data-schritt="stoerung"]{grid-area:stoerung;border-style:dashed;background:none}
.p22k-schritt[data-psd-zustand]{border-color:var(--psd-z);background:var(--psd-zfl)}
.p22k-name{display:flex;align-items:center;gap:var(--psd-a2);font-size:var(--psd-t-neben);color:var(--psd-leise)}
.p22k-wert{font-size:var(--psd-t-titel);line-height:1.25;font-weight:700;color:var(--psd-tinte);font-variant-numeric:tabular-nums;overflow-wrap:break-word;hyphens:auto}
.p22k-neben{display:block;font-size:var(--psd-t-neben);line-height:1.4;color:var(--psd-leise)}
.p22k-pfeil{display:flex;align-items:center;justify-content:center;gap:var(--psd-a2);min-height:2.25rem;font-size:var(--psd-t-neben);line-height:1.2;color:var(--psd-leise)}
.p22k-pfeil[data-ort="a"]{grid-area:a}.p22k-pfeil[data-ort="b"]{grid-area:b}.p22k-pfeil[data-ort="c"]{grid-area:c}.p22k-pfeil[data-ort="d"]{grid-area:d}.p22k-pfeil[data-ort="s"]{grid-area:s}
.p22k-pfeil>svg{flex:none;width:.75rem;height:1.5rem;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
.p22k-pfeil>svg[data-quer]{width:1.5rem;height:.75rem}
.p22k-pfeil[data-ort="s"]>svg{stroke-dasharray:3 3}
.p22k-satz{margin:var(--psd-a3) 0 0;color:var(--psd-tinte);font-weight:600;line-height:1.4}
.p22k-tun{margin:0;padding:0;list-style:none}
.p22k-tun>li{padding:var(--psd-a3) 0;border-top:1px solid var(--psd-linie)}.p22k-tun>li:first-child{border-top:0;padding-top:0}
.p22k-tun>li>strong{display:block;color:var(--psd-tinte)}
.p22k-hand{margin-top:var(--psd-a3);padding:var(--psd-a3);border:1px solid var(--psd-linie);border-radius:var(--psd-r-knopf)}
.p22b details>summary{min-height:var(--psd-ziel);display:flex;align-items:center;color:var(--psd-wahl);cursor:pointer}
.p22b details>summary:focus-visible{outline:.125rem solid var(--psd-wahl);outline-offset:.125rem}
@media (prefers-reduced-motion:reduce){.p22b-balken>*{transition:none}}
`;
export default function PlanBStil() { return <style data-p22b="">{CSS}</style>; }
