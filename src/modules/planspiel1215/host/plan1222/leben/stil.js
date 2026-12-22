// PLANSPIEL · PLAN 1222 · LEBEN — la feuille : la ligne du mode, et la ville au repos. Couleurs, tailles, espaces : jetons de design/ (--psd-*).
export const LEBEN_CSS = `
.ps1215 [data-leben] .pl-svg :is(.puls,.zug-puls,.welle,.bake,.dreh,.fluss-weg,.bz-linie){animation:none!important}
.ps1215 [data-leben] .pl-svg :is(.zug-puls,.welle){opacity:.55}
.ps1215 [data-leben] .fx-unten{pointer-events:none}
.ps1215 [data-leben] .sp-leben{stroke:var(--psd-wahl);stroke-opacity:.35;stroke-width:2}
.ps1215 .pl .pl-kopf .pl-modus{order:3;flex:1 1 100%;grid-column:2/-1;align-self:start;width:0;min-width:100%;pointer-events:auto}
.pl-modus.pl-modus{position:relative;color:var(--psd-text);font-size:var(--psd-t-neben);line-height:1.35}
.pl-modus.pl-modus{
.plm-zeile{display:flex;flex-wrap:wrap;align-items:center;gap:0 var(--psd-a3);width:fit-content;max-width:100%;padding:0 var(--psd-a3);background:var(--psd-grund);border:1px solid var(--psd-linie);border-radius:var(--psd-r-klein)}
.plm-modus{display:inline-flex;align-items:center;gap:var(--psd-a2);min-height:2.25rem;color:var(--psd-tinte);font-weight:650;white-space:nowrap}
.plm-modus>i{font-style:normal;color:var(--psd-ok)}
.plm-modus>span{font-weight:500;color:var(--psd-text);font-variant-numeric:tabular-nums}
&[data-modus="verlauf"] .plm-modus>i{color:var(--psd-stunde)}
&:is([data-modus="simulation"],[data-modus="vorschau"]) .plm-modus>i{color:var(--psd-probe)}
&[data-modus="simulation"] .plm-zeile{border:1px dashed var(--psd-probe)}
&[data-modus="vorschau"] .plm-zeile{border:1px dotted var(--psd-probe)}
&[data-modus="verlauf"] .plm-zeile{border-color:var(--psd-stunde)}
&[data-aus] .plm-modus>i{color:var(--psd-spaet)}
.plm-text{flex:1 1 8rem;min-width:0;max-width:44rem;margin:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.plm-text b{color:var(--psd-tinte);font-weight:600}
.plm-gesten{display:flex;flex-wrap:wrap;gap:0 var(--psd-a1);min-width:0}
button{flex:none;min-height:2.25rem;padding:0 var(--psd-a2);border:0;border-radius:var(--psd-r-klein);background:none;color:var(--psd-wahl);font:inherit;text-align:start;cursor:pointer;white-space:nowrap}
button:hover{background:var(--psd-hoch)}
button[aria-expanded="true"],button[aria-pressed="true"]{background:var(--psd-wahlfl);color:var(--psd-tinte)}
button[aria-disabled="true"]{color:var(--psd-leise);cursor:default}
button:focus-visible{outline:2px solid var(--psd-wahl);outline-offset:-2px}
.plm-alarm{color:var(--psd-blockiert);font-weight:650}
.plm-blatt{position:absolute;z-index:6;top:100%;left:0;width:min(100%,34rem);max-height:min(50vh,26rem);overflow-y:auto;overscroll-behavior:contain;margin-top:var(--psd-a1);padding:var(--psd-a3) var(--psd-a4);background:var(--psd-grund);border:1px solid var(--psd-rand);border-radius:var(--psd-r-klein);box-shadow:var(--psd-schatten)}
.plm-blatt :is(h3,p,ul,dl,dd){margin:0;padding:0}
.plm-blatt h3{color:var(--psd-tinte);font-size:var(--psd-t-titel)}
.plm-blatt ul{list-style:none}
.plm-blatt li+li{border-top:1px solid var(--psd-linie)}
.plm-blatt li>button{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 var(--psd-a3);width:100%;min-height:var(--psd-ziel);align-items:center;padding:var(--psd-a1) 0;color:var(--psd-text);white-space:normal;overflow-wrap:anywhere}
.plm-blatt li small{color:var(--psd-leise);font-size:inherit;text-align:end}
.plm-blatt dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:var(--psd-a1) var(--psd-a4);padding-block:var(--psd-a2)}
.plm-blatt dt{color:var(--psd-leise)}
.plm-blatt dd{color:var(--psd-tinte);overflow-wrap:anywhere}
.plm-fuss{display:flex;flex-wrap:wrap;gap:var(--psd-a1) var(--psd-a2)}
.plm-fuss button{min-height:var(--psd-ziel);padding:0 var(--psd-a3);border:1px solid var(--psd-rand)}
}
@media (max-width:47.5rem){
.pl-modus.pl-modus .plm-zeile{width:100%;padding:0 var(--psd-a2)}
.pl-modus.pl-modus .plm-text{flex-basis:0}
.pl-modus.pl-modus .plm-gesten{flex:1 1 100%;gap:0 var(--psd-a2)}
.pl-modus.pl-modus[data-quelle="woche"]{display:none}
.pl-modus.pl-modus .plm-gesten button{padding:0 var(--psd-a1)}
.pl-modus.pl-modus .plm-blatt li>button{grid-template-columns:minmax(0,1fr)}
.pl-modus.pl-modus .plm-blatt li small{text-align:start}
.pl-modus.pl-modus:not([data-offen]) .plm-gesten{display:none}
.pl-modus.pl-modus .plm-gesten button,.pl-modus.pl-modus .plm-mehr{min-height:var(--psd-ziel)}
}
@media (min-width:47.5625rem){.pl-modus.pl-modus .plm-mehr{display:none}}
`;
