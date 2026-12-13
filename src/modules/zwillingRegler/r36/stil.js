// Z1 · raccordements 3 et 6 — styles propres (préfixe z36-, jetons de l'app), clair et sombre, 390 px à 1440 px.
export const Z36_CSS = `
.z36{display:flex;flex-direction:column;gap:8px;min-width:0;box-sizing:border-box;color:var(--tinte)}
.z36-karte{border:1px solid var(--linie-weich);border-radius:12px;padding:10px 12px;background:linear-gradient(120deg,color-mix(in oklab,var(--akzent) 5%,var(--flaeche)),var(--flaeche) 60%);min-width:0;box-sizing:border-box}
.z36-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:0 0 6px}
.z36-marke{display:inline-flex;align-items:center;gap:5px;flex:none;padding:2px 9px 2px 6px;border-radius:999px;background:var(--akzent-weich);color:var(--akzent-tx);font-size:var(--fs-xs);font-weight:700;letter-spacing:.02em}
.z36-t{margin:0;font-size:var(--fs-md);font-weight:700;line-height:1.35;overflow-wrap:anywhere;flex:1 1 12rem;min-width:0}
.z36-satz{margin:0;font-size:var(--fs-sm);line-height:1.45;color:var(--tx-body);overflow-wrap:anywhere}
.z36-fuss{margin:0;font-size:var(--fs-xs);line-height:1.45;color:var(--tx-muted);overflow-wrap:anywhere}
.z36-liste{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px}
.z36-k{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 10px;align-items:start;padding:10px 12px;border:1px solid var(--linie-weich);border-radius:10px;background:var(--flaeche);min-width:0}
.z36-rang{min-width:26px;height:26px;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;background:var(--grund);color:var(--tx-muted);font-size:var(--fs-sm);font-weight:700;font-variant-numeric:tabular-nums}
.z36-k[data-erst="1"] .z36-rang{background:var(--akzent-weich);color:var(--akzent-tx)}
.z36-name{font-size:var(--fs-md);font-weight:700;line-height:1.35;overflow-wrap:anywhere;min-width:0}
.z36-grund{grid-column:2/4;margin:0;font-size:var(--fs-sm);line-height:1.45;color:var(--tx-body);overflow-wrap:anywhere}
.z36-achsen{grid-column:2/4;display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none}
.z36-a{display:inline-flex;align-items:center;gap:5px;min-height:24px;padding:3px 9px;border-radius:999px;border:1px solid var(--linie);background:var(--flaeche);font-size:var(--fs-xs);font-weight:600;line-height:1.35;max-width:100%;box-sizing:border-box;overflow-wrap:anywhere}
.z36-a i{flex:none;width:8px;height:8px;border-radius:999px;background:var(--tx-muted)}
.z36-a[data-stand=plus] i{background:var(--st-ok)}
.z36-a[data-stand=minus]{border-color:color-mix(in oklab,var(--st-gefahr) 40%,var(--linie))}
.z36-a[data-stand=minus] i{background:var(--st-gefahr)}
.z36-a[data-stand=neutral] i{background:var(--st-info)}
.z36-a[data-stand=ungemessen]{color:var(--tx-muted);border-style:dashed}
.z36-a[data-stand=ungemessen] i{background:transparent;border:1.5px solid var(--tx-muted);box-sizing:border-box}
.z36-btn{min-height:36px;padding:6px 12px;border-radius:10px;border:1px solid var(--linie);background:var(--flaeche);color:var(--tinte);font-size:var(--fs-sm);font-weight:700;cursor:pointer;white-space:nowrap}
.z36-btn:hover:not(:disabled){border-color:var(--akzent)}
.z36-btn:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.z36-btn:disabled{opacity:.55;cursor:not-allowed}
.z36-pille{display:inline-flex;align-items:center;min-height:22px;padding:0 9px;border-radius:999px;font-size:var(--fs-xs);font-weight:700;font-variant-numeric:tabular-nums}
.z36-pille[data-ton=rot]{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
.z36-pille[data-ton=ok]{background:var(--st-ok-fl);color:var(--st-ok)}
.z36-pille[data-ton=info]{background:var(--st-info-fl);color:var(--st-info)}
.z36-pille[data-ton=grau]{background:var(--grund);color:var(--tx-muted)}
.z36-zeile{display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center;margin:6px 0 0}
.z36-lehren{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px}
.z36-lehren li{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:baseline;font-size:var(--fs-sm);line-height:1.45;overflow-wrap:anywhere;min-width:0}
@media(max-width:430px){.z36-k{grid-template-columns:auto minmax(0,1fr)}.z36-k .z36-btn{grid-column:1/3;width:100%;min-height:44px}.z36-grund,.z36-achsen{grid-column:1/3}}
@media(pointer:coarse){.z36-btn{min-height:44px}}
`;
