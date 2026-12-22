// EINSTELLEN EINFACH 1222 — la feuille (jetons communs --psd-*, plan1222/design). Un cadre par panneau, dedans des filets.
export const E22_STIL_ID = "ps1215-einfach1222";
export const E22_CSS = `
.e22{color:var(--psd-text);font-family:var(--jf);font-size:var(--psd-t-text);line-height:1.45;min-width:0}
.e22 :is(h3,h4,p,ul,dl,dd,fieldset){margin:0;padding:0}
.e22 ul{list-style:none}
.e22 h3{font-size:var(--psd-t-blatt);line-height:1.2;letter-spacing:-.015em;color:var(--psd-tinte);text-wrap:balance;margin-bottom:var(--psd-a3)}
.e22-ort>h3{font-size:var(--psd-t-titel);margin-bottom:0}
.e22 h4{font-size:var(--psd-t-text);font-weight:700;color:var(--psd-tinte)}
.e22-inhalt{padding:var(--psd-a5) 0 var(--psd-a4)}
.e22-neben{font-size:var(--psd-t-neben);color:var(--psd-leise)}
.e22-fehler{color:var(--psd-blockiert)}
.e22-nur-vorlesen{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.e22 .e22-link{appearance:none;border:0;background:none;padding:var(--psd-a2) 0;min-height:var(--psd-ziel);color:var(--psd-wahl);font-size:var(--psd-t-neben);font-weight:600;cursor:pointer;text-align:start}
.e22-zwischen{margin:var(--psd-a5) 0 var(--psd-a1)}

/* la ville pose « .ps1215 button{font:inherit;color:inherit} », plus fort qu'une classe seule : les boutons communs, redits ici */
.e22.e22 .psd-knopf{padding:var(--psd-a2) var(--psd-a4);border:1px solid var(--psd-rand);font:600 var(--psd-t-text)/1.25 var(--jf);color:var(--psd-tinte);text-align:center}
.e22.e22 .psd-knopf[data-art="haupt"]{border-color:var(--psd-haupt);background:var(--psd-haupt);color:var(--psd-haupttx)}
.e22.e22 .psd-knopf[data-art="still"]{padding-inline:0;border-color:transparent;color:var(--psd-wahl)}
.e22.e22 .psd-knopf[aria-disabled="true"]{border-color:var(--psd-linie);background:var(--psd-hoch);color:var(--psd-leise)}
.e22 .psd-reiter{gap:var(--psd-a2) var(--psd-a3)}
.e22 .psd-reiter>[role="tab"]{font:600 var(--psd-t-neben)/1.2 var(--jf);color:var(--psd-leise)}
.e22 .psd-reiter>[role="tab"][aria-selected="true"]{color:var(--psd-tinte)}

/* le tiroir de la ville quand il porte ces réglages : la barre touche le bas, plus haut sur le téléphone */
/* mêmes côtés que plan1222/design/altbau (a3 a4) ; en bas rien : la barre touche le bord, l'espace est sous le dernier bloc */
.ps1215.ps1215.ps1215 .pl-in-app .pl-blatt-i:has(.e22){--e22-rand:var(--psd-a4);padding:var(--psd-a3) var(--e22-rand) 0!important}
.ps1215 .pl-in-app .pl-blatt-i:has(.e22)>:last-child{margin-bottom:var(--psd-a5)}
.ps1215 .pl-in-app :is(.pl-blatt,.pl-frage):has(.e22) .pl-blatt-k{padding-bottom:var(--psd-a2)}

/* les buts */
.e22-ziele>li+li,.e22-profile>li+li,.e22-wege>li+li,.e22-verlauf>li+li,.e22-reglerliste>li+li{border-top:1px solid var(--psd-linie)}
.e22 :is(.e22-ziele,.e22-profile)>li>button{font-family:inherit;appearance:none;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:var(--psd-a3);width:100%;min-height:3.5rem;padding:var(--psd-a3) 0;border:0;background:none;color:var(--psd-tinte);font-size:var(--psd-t-text);line-height:1.35;text-align:start;cursor:pointer}
.e22 em{font-style:normal;font-variant-numeric:tabular-nums}
.e22-ziele small{display:block;font-size:var(--psd-t-neben);color:var(--psd-leise);font-weight:400}
.e22-ziele em[data-e22-stand="knapp"]{color:var(--psd-blockiert);font-weight:600}
.e22-option .e22-beispiel{display:block}
.e22-ziele em{color:var(--psd-leise);font-size:var(--psd-t-neben);white-space:nowrap}
.e22-ziele em b{color:var(--psd-stunde);font-size:var(--psd-t-titel);font-weight:700}
.e22 .e22-ziele button[data-e22-erst]{font-size:var(--psd-t-titel);font-weight:700}
.e22-ziele button[data-e22-erst] em b{font-size:var(--psd-t-zahl);letter-spacing:-.02em}
.e22-profile b{display:block;font-weight:600}
.e22-profile small{display:block;font-size:var(--psd-t-neben);color:var(--psd-leise)}
.e22-profile em{color:var(--psd-text);font-size:var(--psd-t-neben);text-align:end}
.e22-profile em[data-e22-neu]{color:var(--psd-wahl);font-weight:600}
.e22-profile>li[data-e22-auf]{padding-bottom:var(--psd-a4)}
.e22-profile>li[data-e22-auf]>.e22,.e22-profile>li[data-e22-auf]>.e22-reglerliste{padding-inline-start:var(--psd-a4);box-shadow:inset .125rem 0 0 var(--psd-wahl)}

/* un but ouvert */
.e22-inhalt:has(>.e22-ziel){padding-top:var(--psd-a2)}
.e22-lage{display:flex;gap:var(--psd-a6)}
.e22-lage+.e22-zwischen{margin-block-start:var(--psd-a5)}
.e22-lage dt{font-size:var(--psd-t-neben);color:var(--psd-leise)}
.e22-lage dd{font-size:var(--psd-t-zahl);font-weight:700;letter-spacing:-.02em;color:var(--psd-tinte);font-variant-numeric:tabular-nums}
.e22-lage dd[data-e22-leer]{font-size:var(--psd-t-text,1rem);font-weight:500;letter-spacing:0;color:var(--psd-leise)}
.e22-lage div+div dd:not([data-e22-leer]){color:var(--psd-stunde)}
.e22-balken{position:relative;height:.625rem;margin:var(--psd-a3) 0 2rem;border-radius:var(--psd-r-klein);background:var(--psd-druck)}
.e22-balken>i,.e22-balken>u{position:absolute;inset-block:0}
.e22-balken>i{left:0;border-radius:var(--psd-r-klein) 0 0 var(--psd-r-klein);background:var(--psd-stunde)}
.e22-balken>u{background:repeating-linear-gradient(115deg,var(--psd-stunde) 0 .125rem,transparent .125rem .3125rem)}
.e22-balken>p{position:absolute;inset:calc(100% + .25rem) 0 auto;display:flex;justify-content:space-between;font-size:var(--psd-t-neben);color:var(--psd-leise)}
.e22-weg{padding:var(--psd-a3) 0}
.e22-weg>label{display:grid;grid-template-columns:auto minmax(0,1fr);gap:var(--psd-a3);align-items:start;min-height:var(--psd-ziel);cursor:pointer}
.e22-weg>:is(label,.e22-ohne) b{display:block;color:var(--psd-tinte);font-weight:600}
.e22-weg>:not(label){margin-inline-start:2.25rem}
.e22-weg[data-e22-fertig]{display:grid;gap:var(--psd-a1)}
.e22-weg[data-e22-fertig]>*{margin-inline-start:0}
.e22-weg[data-e22-fertig] b{color:var(--psd-tinte)}
.e22-vonzu{color:var(--psd-text);font-variant-numeric:tabular-nums}
.e22-weg[data-e22-an] .e22-vonzu{color:var(--psd-wahl);font-weight:600}
.e22 :is(input[type=checkbox],input[type=radio]){appearance:auto;flex:none;width:1.375rem;height:1.375rem;margin:.0625rem 0 0;align-self:start;accent-color:var(--psd-wahl)}

/* un réglage */
.e22-regler{display:grid;gap:var(--psd-a2);padding:var(--psd-a4) 0}
.e22-satz{max-width:52ch}
.e22-zahl{display:grid;grid-template-columns:3rem minmax(0,1fr) 3rem;align-items:center;max-width:20rem;border:1px solid var(--psd-rand);border-radius:var(--psd-r-knopf)}
.e22 .e22-pm{appearance:none;height:3rem;border:0;background:none;color:var(--psd-tinte);font-size:var(--psd-t-blatt);line-height:1;text-align:center;cursor:pointer}
.e22 .e22-pm:disabled{color:var(--psd-rand);cursor:not-allowed}
.e22-wert{text-align:center;color:var(--psd-tinte);font-size:var(--psd-t-titel);font-weight:700;font-variant-numeric:tabular-nums}
.e22 .e22-wahl{appearance:none;display:flex;justify-content:space-between;align-items:center;gap:var(--psd-a3);width:100%;min-height:3rem;padding:var(--psd-a2) var(--psd-a3);border:1px solid var(--psd-rand);border-radius:var(--psd-r-knopf);background:none;color:var(--psd-tinte);font-size:var(--psd-t-text);font-weight:600;text-align:start;cursor:pointer}
.e22-wahl b{color:var(--psd-wahl);font-size:var(--psd-t-neben)}
.e22-regler[data-e22-neu] :is(.e22-zahl,.e22-wahl){border-color:var(--psd-wahl);background:var(--psd-wahlfl)}
.e22-liste{border:0;min-width:0}
.e22-option{display:flex;gap:var(--psd-a3);align-items:flex-start;min-height:var(--psd-ziel);padding:var(--psd-a2) 0;color:var(--psd-tinte);cursor:pointer}
.e22-option small{color:var(--psd-leise);font-size:var(--psd-t-neben)}
.e22-fest b{display:block;color:var(--psd-tinte)}
.e22-fest span{font-size:var(--psd-t-neben);color:var(--psd-leise)}
.e22-nurfuer{display:grid;gap:var(--psd-a2);padding-inline-start:var(--psd-a4);box-shadow:inset .125rem 0 0 var(--psd-wahl)}
.e22-reihe{display:flex;flex-wrap:wrap;gap:var(--psd-a2)}
.e22.e22 .psd-knopf[aria-pressed="true"]{border-color:var(--psd-wahl);background:var(--psd-wahlfl)}
.e22-namen{display:grid;gap:var(--psd-a2)}
.e22-vorschlag{display:grid;gap:var(--psd-a2);justify-items:start;padding:var(--psd-a3);border-radius:var(--psd-r-knopf);background:var(--psd-hoch)}
.e22-vorschlag b{color:var(--psd-tinte)}
.e22-wirkung{color:var(--psd-text)}
.e22-wirkung[data-e22-berechenbar]>p:first-child{color:var(--psd-tinte)}
.e22-grund{display:grid;gap:var(--psd-a1);font-size:var(--psd-t-neben)}
.e22-grund input{min-height:var(--psd-ziel);padding:0 var(--psd-a3);border:1px solid var(--psd-rand);border-radius:var(--psd-r-knopf);background:var(--psd-grund);color:var(--psd-tinte);font:inherit;font-size:1rem}
.e22-verlauf>li{display:grid;gap:var(--psd-a1);justify-items:start;padding:var(--psd-a4) 0}
.e22-verlauf b,.e22-gemessen{color:var(--psd-tinte)}
.e22 .e22-proben{display:grid;gap:var(--psd-a2);margin:var(--psd-a2) 0;padding:var(--psd-a3);border-radius:var(--psd-r-knopf);background:var(--psd-hoch)}
.e22-proben dt{color:var(--psd-leise);font-size:var(--psd-t-neben);font-weight:600}
.e22 .e22-proben dd{margin:0;color:var(--psd-tinte)}
.e22-proben>div:not([data-e22-gemessen]) dd{color:var(--psd-leise)}
.e22-weite{display:flex;flex-wrap:wrap;gap:var(--psd-a2)}
.e22 .e22-weite button{appearance:none;min-height:var(--psd-ziel);padding:var(--psd-a2) var(--psd-a3);border:1px solid var(--psd-rand);border-radius:var(--psd-r-knopf);background:var(--psd-grund);color:var(--psd-text);font:inherit;font-size:var(--psd-t-neben);text-align:start;overflow-wrap:anywhere;cursor:pointer}
.e22 .e22-weite button[aria-pressed="true"]{border-color:var(--psd-wahl);background:var(--psd-wahlfl);color:var(--psd-tinte);font-weight:600}
.e22-alle.e22-woher{margin-top:0;border-top:0}
.e22-regeln{display:grid;gap:var(--psd-a1);font-size:var(--psd-t-neben)}
.e22 .e22-regeln>li{position:relative;padding-inline-start:1.25rem}
.e22-regeln>li::before{content:"–";position:absolute;inset-inline-start:0;color:var(--psd-leise)}
.e22-regeln>li[data-e22-ok="ja"]::before{content:"✓"}
.e22-verlauf .psd-knopf{margin-top:var(--psd-a2)}

/* les réglages d'avant, repliés */
.e22-alle{margin-top:var(--psd-a5);border-top:1px solid var(--psd-linie);color:var(--psd-text)}
.e22-alle>summary{min-height:var(--psd-ziel);display:flex;align-items:center;color:var(--psd-leise);font-size:var(--psd-t-neben);font-weight:600;cursor:pointer}

/* la barre : toujours visible, en bas du panneau */
.e22-leiste{position:sticky;bottom:0;z-index:2;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--psd-a2) var(--psd-a4);margin-inline:calc(-1*var(--e22-rand,0rem));padding:var(--psd-a3) var(--e22-rand,0rem);border-top:1px solid var(--psd-rand);background:var(--psd-flaeche);color:var(--psd-text)}
.e22-leiste>p{flex:1 1 12rem;min-width:0;font-variant-numeric:tabular-nums}
.e22-leiste>p b{color:var(--psd-tinte)}
.e22-leiste>div:not(.e22-getan){display:flex;gap:var(--psd-a2)}
.e22-getan{flex:1 1 12rem;min-width:0}
.e22 :is(button,input):focus-visible{outline:.125rem solid var(--psd-wahl);outline-offset:.125rem}
@media (hover:hover){:is(.e22-ziele,.e22-profile)>li>button:hover>span,.e22-link:hover{text-decoration:underline;text-underline-offset:.2em;text-decoration-thickness:1px}.e22-pm:not(:disabled):hover,.e22-wahl:hover{background:var(--psd-hoch)}}
@media (max-width:30rem){.e22 .psd-reiter{display:grid;grid-template-columns:auto 1fr;column-gap:var(--psd-a5);row-gap:0}.e22 .psd-reiter>[role="tab"]{justify-self:start}.e22-leiste .psd-knopf[data-art="haupt"]{flex:1 1 auto}.e22-leiste>div:not(.e22-getan){flex:1 1 100%}.e22-zahl{max-width:none}}
`;
export function stilSetzen(dok = typeof document !== "undefined" ? document : null) {
  if (!dok || !dok.head || dok.getElementById(E22_STIL_ID)) return;
  const s = dok.createElement("style"); s.id = E22_STIL_ID; s.textContent = E22_CSS; dok.head.appendChild(s);
}
