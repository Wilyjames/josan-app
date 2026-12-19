// V2 · LAGE COMPLÈTE · stil.js — feuille v2l- (jetons de l'app ; aucune unité px hors 1px ; mot + icône, jamais la couleur seule).
export const V2L_CSS = `
.v2l{gap:1rem}
.v2l details>summary{font-size:var(--fs-sm)}
.v2l-volet ul{margin:0;padding-left:1.125rem;font-size:var(--fs-sm);display:flex;flex-direction:column;gap:.25rem}
.v2l-kopf{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.5rem .75rem}
.v2l-kopf h2{font-size:var(--fs-xl)}
.v2l-meta{display:flex;flex-wrap:wrap;gap:.375rem .75rem;align-items:center;font-size:var(--fs-sm);color:var(--tx-muted)}
.v2l-seg{display:inline-flex;padding:.1875rem;border:1px solid var(--linie-weich);border-radius:62.5rem;background:var(--grund);gap:.125rem}
.v2l-seg button{min-height:2.75rem;padding:0 .875rem;border:0;border-radius:62.5rem;background:none;color:var(--tx-body,var(--tinte));font:inherit;font-size:var(--fs-sm);font-weight:600;cursor:pointer}
.v2l-seg button[aria-pressed=true]{background:var(--flaeche);color:var(--akzent-tx);font-weight:750;box-shadow:0 .0625rem .25rem color-mix(in srgb,var(--tinte) 14%,transparent)}
.v2l-seg button:focus-visible,.v2l-zeile:focus-visible,.v2l-chip:focus-visible{outline:.125rem solid var(--fokus,var(--akzent-tx));outline-offset:.125rem}
.v2l-umfang summary{min-height:2.75rem;font-size:var(--fs-sm)}
.v2l-chips{display:flex;flex-wrap:wrap;gap:.375rem;padding:.25rem 0}
.v2l-chip{min-height:2.75rem;padding:0 .875rem;border:1px solid var(--linie);border-radius:62.5rem;background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-sm);cursor:pointer}
.v2l-chip[aria-pressed=true]{border-color:var(--akzent);background:color-mix(in oklab,var(--akzent) 16%,var(--flaeche));color:var(--akzent-tx);font-weight:700}
.v2l-sim{display:flex;align-items:center;gap:.5rem;padding:.625rem .875rem;border-radius:.75rem;border:1px dashed var(--akzent-tx);background:color-mix(in oklab,var(--akzent) 12%,var(--flaeche));color:var(--akzent-tx);font-weight:700;font-size:var(--fs-sm)}
.v2l-sim svg{flex:none;width:1.125rem;height:1.125rem}
.v2l-raster{display:grid;gap:1rem;min-width:0}
@container v2e (min-width:64rem){.v2l-raster{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);align-items:start}}
.v2l-gruppe{display:flex;flex-direction:column;gap:.375rem}
.v2l-gruppe h4{margin:.25rem 0 0;display:flex;align-items:center;gap:.5rem;font-size:var(--fs-sm);font-weight:750;color:var(--tx-muted);letter-spacing:.04em;text-transform:uppercase}
.v2l-zahl{display:inline-grid;place-items:center;min-width:1.5rem;height:1.5rem;padding:0 .375rem;border-radius:62.5rem;background:var(--grund);border:1px solid var(--linie-weich);color:var(--tinte);font-size:var(--fs-xs);font-variant-numeric:tabular-nums}
.v2l-zeile{display:grid;grid-template-columns:auto 1fr auto;gap:.5rem .75rem;align-items:center;width:100%;min-height:3.25rem;padding:.625rem .75rem;border:1px solid var(--linie-weich);border-radius:.875rem;background:var(--grund);color:var(--tinte);font:inherit;text-align:left;cursor:pointer}
.v2l-zeile[aria-pressed=true]{border-color:var(--akzent);background:color-mix(in oklab,var(--akzent) 9%,var(--flaeche));box-shadow:inset .25rem 0 0 var(--akzent)}
.v2l-zeile b{display:block;font-weight:700}
.v2l-zeile small{display:block;color:var(--tx-muted);font-size:var(--fs-xs)}
.v2l-leer{font-size:var(--fs-sm);color:var(--tx-muted);padding:.25rem 0}
.v2l-volet{display:flex;flex-direction:column;gap:.625rem;padding:1rem;border:1px solid var(--linie-weich);border-radius:1rem;background:var(--grund)}
@container v2e (min-width:64rem){.v2l-volet{position:sticky;top:1rem}}
.v2l-dl{display:grid;grid-template-columns:auto 1fr;gap:.375rem .75rem;margin:0;font-size:var(--fs-sm)}
.v2l-dl dt{color:var(--tx-muted)}
.v2l-dl dd{margin:0;font-weight:650;overflow-wrap:anywhere}
.v2l-kz{display:grid;gap:.5rem;grid-template-columns:repeat(auto-fit,minmax(11rem,1fr))}
.v2l-kz>div{display:flex;flex-direction:column;gap:.125rem;padding:.75rem .875rem;border:1px solid var(--linie-weich);border-radius:.875rem;background:var(--grund)}
.v2l-kz b{font-size:var(--fs-lg,1.125rem);font-variant-numeric:tabular-nums}
.v2l-kz small{font-size:var(--fs-xs);color:var(--tx-muted)}
.v2l-kette{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(8.5rem,1fr));gap:.5rem;counter-reset:gl}
.v2l-glied{position:relative;display:flex;flex-direction:column;gap:.125rem;padding:.625rem .75rem;border:1px solid var(--linie-weich);border-radius:.75rem;background:var(--grund);font-size:var(--fs-sm)}
.v2l-glied[data-gemessen=nein]{border-style:dashed}
.v2l-glied span{font-size:var(--fs-xs);color:var(--tx-muted)}
.v2l-glied b{font-variant-numeric:tabular-nums}
.v2l-glied[data-gemessen=nein] b{color:var(--tx-muted);font-weight:600;font-style:italic}
.v2l-leiste{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:0;border-top:.1875rem solid color-mix(in oklab,var(--akzent) 45%,var(--linie-weich));padding-top:.5rem}
.v2l-leiste>div{display:flex;flex-direction:column;gap:.125rem;font-size:var(--fs-xs);color:var(--tx-muted);position:relative;padding-right:.25rem}
.v2l-leiste>div::before{content:"";position:absolute;top:-.875rem;left:0;width:.625rem;height:.625rem;border-radius:50%;background:var(--flaeche);border:.125rem solid var(--akzent-tx)}
.v2l-leiste>div[data-key=jetzt]::before{background:var(--akzent-tx)}
.v2l-leiste b{color:var(--tinte);font-size:var(--fs-sm);font-variant-numeric:tabular-nums}
.v2l-leiste>div[data-gelesen=nein] b{color:var(--tx-muted);font-weight:500;font-style:italic}
.v2l-offen{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:.25rem;font-size:var(--fs-sm)}
.v2l-offen li{display:flex;justify-content:space-between;gap:.5rem;padding:.375rem .5rem;border-bottom:1px solid var(--linie-weich)}
.v2l-ex ul{margin:0;padding-left:1.125rem;font-size:var(--fs-sm);display:flex;flex-direction:column;gap:.25rem}
@container v2e (max-width:30rem){.v2l-leiste{grid-template-columns:repeat(3,minmax(0,1fr));row-gap:1.25rem}.v2l-zeile{grid-template-columns:1fr auto}.v2l-zeile>span:nth-child(2){grid-column:1/-1;grid-row:2}.v2l-zeile>.v2e-vd{justify-self:start}.v2l-dl{grid-template-columns:1fr}.v2l-dl dd{margin-bottom:.375rem}}
`;
