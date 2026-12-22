// ============================================================
//  PLANSPIEL · PLAN 1222 · DINGE — la feuille du morceau : SEULEMENT la grille des objets et les silhouettes. Boutons, listes, états,
//  fiches : design/ (classes psd-, jetons --psd-). Aucune unité px sauf 1px. Posée à la première vue montée (clé AN seulement).
// ============================================================
export const DINGE_STIL_ID = "ps1215-plan1222-dinge";
export const DINGE_CSS = `
.pdg{container-type:inline-size;min-width:0;color:var(--psd-text);font-family:var(--jf);font-size:var(--psd-t-text);line-height:1.5}
.pdg-kopf{display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--psd-a1) var(--psd-a4);margin-bottom:var(--psd-a3)}
.pdg-kopf>h2{margin:0;font-size:var(--psd-t-titel);line-height:1.3;color:var(--psd-tinte);overflow-wrap:anywhere}
.pdg-kopf>h2:has(>.pdg-form){display:flex;gap:var(--psd-a2)}
.pdg-kopf>p{margin:0;font-size:var(--psd-t-neben);color:var(--psd-leise);font-variant-numeric:tabular-nums}
.pdg-weg{display:flex;flex-wrap:wrap;align-items:center;gap:0 var(--psd-a1);margin:0 0 var(--psd-a2);padding:0;list-style:none;font-size:var(--psd-t-neben);color:var(--psd-leise)}
.pdg-weg>li+li::before{content:"›";margin-inline:var(--psd-a1);color:var(--psd-rand)}
.pdg-weg button{appearance:none;border:0;background:none;color:var(--psd-wahl);font:inherit;min-height:var(--psd-ziel);padding:0 var(--psd-a1);cursor:pointer}

.pdg-form{flex:none;width:1.5rem;height:1.5rem;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.pdg-arten{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1px;margin:0 0 var(--psd-a4);padding:0;list-style:none;background:var(--psd-linie);border-block:1px solid var(--psd-linie)}
.pdg-arten>li{display:grid;background:var(--psd-grund)}
.pdg-arten button{appearance:none;display:grid;grid-template-columns:auto 1fr auto;align-items:center;align-content:start;gap:0 var(--psd-a2);min-height:var(--psd-ziel);padding:var(--psd-a2);border:0;background:none;color:var(--psd-text);font:inherit;text-align:start;cursor:pointer}
.pdg-arten b{font-size:var(--psd-t-titel);color:var(--psd-tinte);font-variant-numeric:tabular-nums}
.pdg-arten small{grid-column:1/-1;font-size:var(--psd-t-klein);line-height:1.35;color:var(--psd-leise);overflow-wrap:anywhere;hyphens:auto}
.pdg-arten button[aria-pressed="true"]{background:var(--psd-wahlfl)}
.pdg-arten [data-leer] b{font-size:var(--psd-t-klein);font-weight:500;color:var(--psd-leise)}

.pdg-gitter{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:var(--psd-a1)}
.pdg-ecke{display:none}
.pdg-tag{padding:var(--psd-a1) 0;text-align:center;font-size:var(--psd-t-klein);line-height:1.3;color:var(--psd-leise);font-variant-numeric:tabular-nums}
.pdg-tag>b{display:block;color:var(--psd-text)}
.pdg-tag>span{display:none}
.pdg-tag[data-heute]>b{color:var(--psd-wahl)}
.pdg-zeile{grid-column:1/-1;display:grid;grid-template-columns:subgrid;gap:var(--psd-a1);padding-block:var(--psd-a2);border-top:1px solid var(--psd-linie)}
.pdg-name{grid-column:1/-1;appearance:none;display:flex;flex-wrap:wrap;align-items:center;gap:0 var(--psd-a2);min-width:0;min-height:var(--psd-ziel);padding:0;border:0;background:none;color:var(--psd-tinte);font:600 var(--psd-t-text)/1.3 var(--jf);text-align:start;overflow-wrap:anywhere}
button.pdg-name{cursor:pointer}
.pdg-name>small{font-weight:400;font-size:var(--psd-t-neben);color:var(--psd-leise);font-variant-numeric:tabular-nums}
.pdg-zelle{display:grid;align-content:start;gap:var(--psd-a1);min-width:0;min-height:var(--psd-ziel)}
.pdg-zelle:empty{background:linear-gradient(var(--psd-linie),var(--psd-linie)) center/.75rem 1px no-repeat}
.pdg-kachel{appearance:none;position:relative;display:grid;justify-items:center;align-content:center;gap:.125rem;min-width:0;min-height:var(--psd-ziel);padding:var(--psd-a1);border:1px solid var(--psd-z,var(--psd-rand));border-radius:var(--psd-r-klein);background:var(--psd-zfl,var(--psd-hoch));color:var(--psd-tinte);font:600 var(--psd-t-neben)/1.2 var(--jf);font-variant-numeric:tabular-nums;cursor:pointer;transition:opacity var(--psd-schnell) var(--psd-kurve)}
.pdg-kachel>b{display:flex;align-items:center;gap:.25rem}
.pdg-kachel .pdg-bis,.pdg-kachel .pdg-lang{display:none}
.pdg-kachel[data-licht="nein"],.pdg-zeile[data-licht="nein"]>.pdg-name{opacity:.34}
.pdg-kachel[data-licht="ja"]{outline:.125rem solid var(--psd-wahl);outline-offset:1px}
.pdg-anteil{display:flex;gap:1px;width:100%;height:.25rem}
.pdg-anteil>i{flex:var(--n) 1 0;min-width:.1875rem;background:var(--psd-z)}
.pdg-posten{display:flex;flex-wrap:wrap;justify-content:center;gap:.1875rem}
.pdg-posten>i{width:.4375rem;height:.4375rem;border:1px solid currentColor;border-radius:50%}
.pdg-posten>i[data-da]{background:currentColor}
.pdg-doppelt{position:absolute;top:-.4375rem;right:-.4375rem;width:1rem;height:1rem;border-radius:50%;background:var(--psd-blockiert);color:var(--psd-grund);font:700 var(--psd-t-klein)/1rem var(--jf);text-align:center}
:is(.pdg-kachel,.pdg-leiste button,.pdg-konflikt>button,.pdg-name,.pdg-arten button,.pdg-weg button,.pdg-glied):focus-visible{outline:.125rem solid var(--psd-wahl);outline-offset:.125rem}
@media (hover:hover){.pdg-kachel:hover{border-color:var(--psd-wahl)}button.pdg-name:hover{text-decoration:underline;text-underline-offset:.2em}.pdg-arten button:hover{background:var(--psd-hoch)}}

.pdg-bezug path{fill:none;vector-effect:non-scaling-stroke}
.pdg-bezug .pdg-l{stroke-width:.1875rem;stroke-linecap:round}
.pdg-bezug .pdg-ls{stroke:#08121B;stroke-width:.4375rem;stroke-opacity:.7}
.pdg-bezug text{font:600 1rem/1 var(--jf);fill:#F2F7FA;paint-order:stroke;stroke:#08121B;stroke-width:.3125rem;stroke-linejoin:round;text-anchor:middle}
.pdg-bezug [data-z="rot"]{stroke:#FF857A}.pdg-bezug [data-z="offen"]{stroke:#FFB547;stroke-dasharray:.625rem .375rem}.pdg-bezug [data-z="ok"]{stroke:#4FDDA0;stroke-opacity:.75}.pdg-bezug [data-z="unbekannt"]{stroke:#A3B5C4;stroke-dasharray:.125rem .4375rem}
.pdg-bezug .pdg-haus{stroke:#9FEAFF;stroke-width:.1875rem}
.pdg-oben{display:flex;flex-wrap:wrap;gap:var(--psd-a2);justify-content:space-between;align-items:center}
.pdg-wahl{margin-bottom:var(--psd-a4);padding:var(--psd-a3);border:1px solid var(--psd-wahl);border-radius:var(--psd-r-knopf);background:var(--psd-hoch)}
.pdg-kette{display:grid;grid-template-columns:minmax(0,1fr);margin:0;padding:0;list-style:none}
.pdg-glied{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:.125rem var(--psd-a3);padding:var(--psd-a2) 0 var(--psd-a2) var(--psd-a3);border-left:.1875rem solid var(--psd-z,var(--psd-rand))}
.pdg-glied+.pdg-glied{border-top:1px solid var(--psd-linie)}
.pdg-glied>b{color:var(--psd-tinte)}
.pdg-glied>span{color:var(--psd-tinte);font-variant-numeric:tabular-nums;white-space:nowrap}
.pdg-glied>small{grid-column:1/-1;font-size:var(--psd-t-klein);line-height:1.4;color:var(--psd-leise)}
.pdg-glied[data-engpass]>b::after{content:"Engpass";margin-left:var(--psd-a2);padding:0 var(--psd-a1);border-radius:var(--psd-r-klein);background:var(--psd-blockiertfl);color:var(--psd-blockiert);font-size:var(--psd-t-klein)}
.pdg-licht{display:flex;flex-wrap:wrap;gap:var(--psd-a1);margin:0;padding:0;list-style:none}
.pdg-licht>li{display:inline-flex;align-items:center;gap:.375rem;padding:.125rem var(--psd-a2);border:1px solid var(--psd-linie);border-radius:var(--psd-r-klein);font-size:var(--psd-t-neben);color:var(--psd-leise)}
.pdg-licht>li[data-wie]{border-color:var(--psd-rand);color:var(--psd-text)}
.pdg-licht>li[data-wie="selbst"]{border-color:var(--psd-wahl);background:var(--psd-wahlfl);color:var(--psd-tinte)}
.pdg-leiste{display:grid;gap:var(--psd-a1);margin:var(--psd-a2) 0 0;padding:0;list-style:none}
.pdg-leiste button{appearance:none;display:grid;width:100%;gap:.125rem;min-height:var(--psd-ziel);align-content:center;padding:0;border:0;background:none;color:var(--psd-text);font:var(--psd-t-neben)/1.35 var(--jf);text-align:start;cursor:pointer}
.pdg-leiste i{display:block;height:.5rem;margin-left:calc(var(--l)*100%);width:calc(var(--b)*100%);border-radius:var(--psd-r-klein);background:var(--psd-blockiert)}
.pdg-konflikt{padding:var(--psd-a3) 0;border-top:1px solid var(--psd-linie)}
.pdg-konflikt>button{appearance:none;display:flex;align-items:center;gap:var(--psd-a2);min-height:var(--psd-ziel);padding:0;border:0;background:none;color:var(--psd-tinte);font:600 var(--psd-t-text)/1.3 var(--jf);text-align:start;cursor:pointer}
.pdg-legende{display:flex;flex-wrap:wrap;gap:var(--psd-a1) var(--psd-a4);margin:var(--psd-a3) 0 0;padding:0;list-style:none;font-size:var(--psd-t-klein);line-height:1.4;color:var(--psd-leise)}
.pdg-legende>li{display:inline-flex;align-items:center;gap:.375rem}
.pdg-legende .pdg-doppelt{position:static}
.psd-satz+.pdg-lv{margin-top:var(--psd-a3)}
.pdg-lv{display:grid;gap:var(--psd-a1);padding:var(--psd-a2) 0;border-top:1px solid var(--psd-linie)}
.pdg-lv>p{margin:0;display:flex;align-items:baseline;gap:var(--psd-a2);color:var(--psd-tinte);overflow-wrap:anywhere}
.pdg-lv>small{font-size:var(--psd-t-klein);line-height:1.4;color:var(--psd-leise);font-variant-numeric:tabular-nums}
.pdg-antwort{margin:0 0 var(--psd-a3);font-size:var(--psd-t-titel);line-height:1.4;color:var(--psd-tinte);max-width:62ch;overflow-wrap:anywhere}
.pdg-spalten{display:grid;grid-template-columns:minmax(0,1fr);gap:0 var(--psd-a5)}
.pdg-spalten>*{min-width:0}
.pdg-spalten>.psd-teil,.pdg-antwort+.psd-teil{border-top:1px solid var(--psd-linie);padding-top:var(--psd-a4)}
.pdg details>summary{min-height:var(--psd-ziel);display:flex;align-items:center;color:var(--psd-wahl);cursor:pointer}

@container (min-width:44rem){
.pdg-arten{grid-template-columns:repeat(5,minmax(0,1fr))}
.pdg-gitter{grid-template-columns:minmax(11rem,1.6fr) repeat(7,minmax(0,1fr))}
.pdg-gitter>.pdg-ecke{display:block}
.pdg-tag>span{display:block}
.pdg-name{grid-column:1;align-content:center;padding-right:var(--psd-a2)}
.pdg-kachel .pdg-bis,.pdg-kachel .pdg-lang{display:inline}
.pdg-spalten{grid-template-columns:repeat(2,minmax(0,1fr))}
.pdg-kette[data-quer]{grid-template-columns:repeat(auto-fit,minmax(7.5rem,1fr));gap:0}
.pdg-kette[data-quer]>.pdg-glied{grid-template-columns:minmax(0,1fr);align-content:start;border-left:0;border-top:.1875rem solid var(--psd-z,var(--psd-rand));padding:var(--psd-a2) var(--psd-a3) var(--psd-a2) 0}
}
@media (prefers-reduced-motion:reduce){.pdg-kachel{transition:none}}
@media (forced-colors:active){.pdg-anteil>i,.pdg-posten>i[data-da]{background:CanvasText}}
`;
export function dingeStilSetzen(dok = typeof document !== "undefined" ? document : null) {
  if (!dok || !dok.head || dok.getElementById(DINGE_STIL_ID)) return;
  const s = dok.createElement("style"); s.id = DINGE_STIL_ID; s.textContent = DINGE_CSS; dok.head.appendChild(s);
}
