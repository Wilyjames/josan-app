// PLANSPIEL 1222 · K12 ville-modi — la feuille des modes (jetons de l'app, rem ; posée clé AN seulement).
export const STIL = `
.ps1215 .vm-leiste{flex:1 1 100%;order:9;grid-column:1/-1;min-width:0;display:flex}
@container (min-width:62rem){.ps1215 .pl-seit-platz~.vm-leiste{margin-left:calc(13.5rem + var(--psd-a2))}}
.ps1215 .vm-modi{display:flex;gap:.25rem;max-width:100%;overflow-x:auto;scrollbar-width:none;border:1px solid var(--psd-rand,var(--linie));border-radius:var(--psd-r-knopf,.75rem);background:var(--psd-flaeche,var(--flaeche))}
.ps1215 .vm-modi::-webkit-scrollbar{display:none}
.ps1215 .vm-modi button{flex:none;min-height:2.75rem;padding:0 .875rem;border:0;border-radius:var(--psd-r-knopf,.75rem);background:transparent;color:var(--tx-body);font:inherit;font-size:var(--fs-md,.875rem);font-weight:600;cursor:pointer}
.ps1215 .vm-modi button:hover{background:var(--flaeche-hoch)}
.ps1215 .vm-modi button[aria-pressed="true"]{background:var(--akzent-weich);color:var(--akzent-tx);font-weight:800;box-shadow:inset 0 0 0 1px var(--akzent)}
.ps1215 .vm{display:grid;grid-template-columns:minmax(0,1fr);gap:1rem;margin-bottom:1.5rem;padding-bottom:1.5rem;border-bottom:1px solid var(--linie);color:var(--tinte)}
.ps1215 .vm h3{margin:0;font-size:var(--fs-xl,1.125rem);font-weight:800}.ps1215 .vm h4{margin:0 0 .5rem;font-size:var(--fs-lg,.9375rem);font-weight:800}.ps1215 .vm p{margin:0;overflow-wrap:anywhere}
.ps1215 .vm-leise{color:var(--tx-muted);font-size:var(--fs-sm,.8125rem)}
.ps1215 .vm-kopf{display:grid;gap:.25rem}.ps1215 .vm-kopf b{font-size:var(--fs-3xl,1.375rem);line-height:1.2;font-weight:800;letter-spacing:-.02em}
.ps1215 .vm-reihe{display:flex;flex-wrap:wrap;gap:.375rem;align-items:center}
.ps1215 .vm-wahl{min-height:2.75rem;padding:.25rem .75rem;border:1px solid var(--linie);border-radius:.75rem;background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-sm,.8125rem);font-weight:600;text-align:left;cursor:pointer}
.ps1215 .vm-wahl small{display:block;font-weight:500;color:var(--tx-muted)}
.ps1215 .vm-wahl:hover{border-color:var(--akzent)}.ps1215 .vm-wahl[aria-pressed="true"]{border-color:var(--akzent);background:var(--akzent-weich);color:var(--akzent-tx)}.ps1215 .vm-wahl[aria-pressed="true"] small{color:inherit}
.ps1215 .vm-wahl.haupt{background:var(--akzent);border-color:var(--akzent);color:var(--akzent-tinte,#221A08)}
.ps1215 .vm-fries{display:grid;grid-template-columns:repeat(auto-fit,minmax(5.5rem,1fr));gap:.375rem}
.ps1215 .vm-zeile{display:flex;gap:.625rem;align-items:flex-start;justify-content:space-between;width:100%;min-height:2.75rem;padding:.625rem 0;border:0;border-bottom:1px solid var(--linie);background:transparent;color:inherit;font:inherit;font-size:var(--fs-md,.875rem);text-align:left}
button.vm-zeile{cursor:pointer}button.vm-zeile:hover b{color:var(--akzent-tx)}
.ps1215 .vm-zeile>span:first-child{min-width:0}.ps1215 .vm-zeile small{display:block;color:var(--tx-muted);font-size:var(--fs-sm,.8125rem)}
.ps1215 .vm-marke{flex:none;display:inline-flex;gap:.25rem;align-items:center;padding:.125rem .5rem;border-radius:999rem;font-size:var(--fs-xs,.75rem);font-weight:700;white-space:nowrap;background:var(--flaeche-hoch);color:var(--tx-body)}
.ps1215 .vm-marke.rot{background:var(--st-gefahr-fl);color:var(--st-gefahr)}.ps1215 .vm-marke.gold{background:var(--st-warn-fl);color:var(--st-warn)}.ps1215 .vm-marke.ok{background:var(--st-ok-fl);color:var(--st-ok)}
.ps1215 .vm-fall{padding:.875rem;border:1px solid var(--akzent);border-radius:1rem;display:grid;gap:.625rem;background:var(--flaeche-hoch)}
.ps1215 .vm-sim{padding:.5rem .75rem;border:1px dashed var(--st-info);border-radius:.75rem;background:var(--st-info-fl);color:var(--st-info);font-size:var(--fs-sm,.8125rem);font-weight:700}
.ps1215 .vm-simband{position:absolute;left:0;right:0;top:0;z-index:10;display:none;padding:.375rem;text-align:center;background:var(--flaeche)}
.ps1215 .pl[data-innen][data-vm=szenarien]>.vm-simband{display:block}
.ps1215 .pl.pl-in-app[data-vm=szenarien]>.pl-innen{top:3.25rem}.ps1215 .pl[data-vm]{scroll-margin-top:5rem}
.ps1215 .vm summary{min-height:2.75rem;display:flex;align-items:center;cursor:pointer;color:var(--akzent-tx);font-size:var(--fs-sm,.8125rem);font-weight:700}.ps1215 .vm details p,.ps1215 .vm details li{font-size:var(--fs-sm,.8125rem);margin:0 0 .375rem}.ps1215 .vm details ul{margin:0;padding-left:1.125rem}
.ps1215 .vm button:focus-visible,.ps1215 .vm-modi button:focus-visible{outline:.125rem solid var(--akzent);outline-offset:.125rem}
.ps1215 .vm-haus rect{stroke-width:1.5}.ps1215 .vm-haus text{font-size:var(--fs-sm,.8125rem);font-weight:800;text-anchor:middle;fill:#08131C}
.ps1215 .vm-haus.rot rect{fill:#FF7A6E;stroke:#08131C}.ps1215 .vm-haus.gold rect{fill:#FFD166;stroke:#08131C}.ps1215 .vm-haus.ok rect{fill:#4FE0B0;stroke:#08131C}
.ps1215 .vm-haus.wahl rect{stroke:#FFFFFF;stroke-width:3}
@media (max-width:47.5rem){.ps1215 .pl[data-vm] .ps-seit{display:none}.ps1215 .pl.pl-in-app[data-vm] .pl-seite:not(.klein){height:min(40%,24rem)}.ps1215 .vm-modi button{padding:0 .75rem;font-size:var(--fs-sm,.8125rem)}}
`;
export function stilSetzen(dok = document) {
  if (dok.getElementById("ps1215-ville-modi")) return;
  const s = dok.createElement("style"); s.id = "ps1215-ville-modi"; s.textContent = STIL; dok.head.appendChild(s);
}
