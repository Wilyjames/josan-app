// V2 · ÉCRANS · ergebnis/stil.js (R9.3) — les ajouts propres à « Ergebniskontrolle » (préfixe v2e-eg-). Jetons de l'app
// seulement ; aucune unité px hors 1px ; un état n'est jamais porté par la couleur seule (icône + mot).
export const ERGEBNIS_CSS = `
.v2e-eg-held{display:grid;gap:.875rem}
@container v2e (min-width:46rem){.v2e-eg-held{grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);align-items:end}}
.v2e-eg-gitter{display:grid;gap:.875rem}
@container v2e (min-width:58rem){.v2e-eg-gitter{grid-template-columns:repeat(2,minmax(0,1fr))}.v2e-eg-breit{grid-column:1/-1}}
.v2e-eg-leiter{list-style:none;margin:0;padding:0;display:grid;gap:.375rem}
.v2e-eg-stufe{display:grid;grid-template-columns:1.75rem minmax(0,1fr) auto;gap:.625rem;align-items:center;padding:.5rem .75rem;border:1px solid var(--linie-weich);border-radius:.75rem;background:var(--flaeche)}
.v2e-eg-stufe[data-erreicht="ja"]{border-color:color-mix(in oklab,var(--akzent) 55%,var(--linie-weich));background:color-mix(in oklab,var(--akzent) 7%,var(--flaeche))}
.v2e-eg-stufe[data-erreicht="nein"]{color:var(--tx-muted)}
.v2e-eg-punkt{display:inline-flex;align-items:center;justify-content:center;width:1.5rem;height:1.5rem;border-radius:62.5rem;border:1px solid currentColor;font-size:var(--fs-xs);font-weight:700}
.v2e-eg-stufe[data-erreicht="ja"] .v2e-eg-punkt{background:var(--akzent);border-color:var(--akzent);color:var(--akzent-auf,var(--flaeche))}
.v2e-eg-wert{font-variant-numeric:tabular-nums;font-weight:650;white-space:nowrap}
.v2e-eg-balken{display:flex;width:100%;height:.875rem;border-radius:62.5rem;overflow:hidden;border:1px solid var(--linie-weich);background:var(--grund)}
.v2e-eg-balken>span{display:block;height:100%}
.v2e-eg-balken>[data-teil="gezielt"]{background:var(--akzent)}
.v2e-eg-balken>[data-teil="nebenbei"]{background:color-mix(in oklab,var(--akzent) 45%,var(--flaeche))}
.v2e-eg-balken>[data-teil="offen"]{background:repeating-linear-gradient(135deg,transparent 0 .25rem,color-mix(in oklab,var(--tinte) 12%,transparent) .25rem .5rem)}
.v2e-eg-legende{display:flex;flex-wrap:wrap;gap:.375rem .875rem;margin:0;padding:0;list-style:none;font-size:var(--fs-sm);color:var(--tx-muted)}
.v2e-eg-legende li{display:inline-flex;align-items:center;gap:.375rem}
.v2e-eg-legende i{display:inline-block;width:.75rem;height:.75rem;border-radius:.1875rem;border:1px solid var(--linie-weich)}
.v2e-eg-liste{list-style:none;margin:0;padding:0;display:grid;gap:.5rem}
.v2e-eg-liste li{display:flex;gap:.5rem;align-items:flex-start;padding:.625rem .75rem;border-radius:.75rem;background:color-mix(in oklab,var(--tinte) 4%,var(--flaeche));border:1px solid var(--linie-weich);overflow-wrap:anywhere}
.v2e-eg-liste svg{flex:none;width:1rem;height:1rem;margin-top:.1875rem}
.v2e-eg-vergleich{display:grid;gap:.5rem}
.v2e-eg-zeile{display:grid;grid-template-columns:minmax(6.5rem,auto) minmax(0,1fr) auto;gap:.625rem;align-items:center;font-size:var(--fs-sm)}
@container v2e (max-width:36rem){.v2e-eg-zeile{grid-template-columns:minmax(0,1fr) auto;row-gap:.25rem}.v2e-eg-zeile .v2e-eg-balken{grid-row:2;grid-column:1/-1}}
.v2e-eg-annahme{padding:.625rem .75rem;border-radius:.75rem;border:1px dashed color-mix(in oklab,var(--akzent) 70%,transparent);font-size:var(--fs-sm)}
.v2e-eg-regel{display:flex;gap:.5rem;align-items:flex-start;font-size:var(--fs-sm);color:var(--tx-muted)}
.v2e-eg-regel svg{flex:none;width:1rem;height:1rem;margin-top:.1875rem}
`;
