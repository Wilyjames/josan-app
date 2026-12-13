// Z1 · fix 5 (13.12.2026) — la feuille des panneaux du Zwilling dans les modules (préfixe zvh-, jetons de l'app,
// clair et sombre, 390 px à 1440 px). Clé zwilling:modul_verhalten_1213 : rendue seulement par un panneau allumé.
export const ZVH_CSS = `
.zvh{display:flex;flex-direction:column;gap:10px;margin:0 0 14px;padding:12px 16px;border:1px solid var(--linie-weich);border-radius:14px;background:linear-gradient(120deg,color-mix(in oklab,var(--akzent) 6%,var(--flaeche)),var(--flaeche) 60%);color:var(--tinte);min-width:0;box-sizing:border-box}
.zvh-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;min-width:0}
.zvh-marke{display:inline-flex;align-items:center;flex:none;padding:3px 10px;border-radius:999px;background:var(--akzent-weich);color:var(--akzent-tx);font-size:12px;font-weight:700;letter-spacing:.02em}
.zvh-titel{flex:1 1 14rem;min-width:0;font-size:14px;font-weight:650;line-height:1.35;overflow-wrap:anywhere}
.zvh-sub{margin:0;font-size:12.5px;line-height:1.45;color:var(--tx-muted);overflow-wrap:anywhere}
.zvh-liste{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;border-top:1px solid var(--linie-weich)}
.zvh-z{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;padding:8px 0;border-bottom:1px solid var(--linie-weich);min-width:0;font-size:13px}
.zvh-z:last-child{border-bottom:0}
.zvh-tag{flex:none;min-width:6.5rem;font-weight:650;font-variant-numeric:tabular-nums}
.zvh-was{flex:1 1 12rem;min-width:0;overflow-wrap:anywhere}
.zvh-grund{display:block;font-size:12px;line-height:1.45;color:var(--tx-muted);overflow-wrap:anywhere}
.zvh-pille{display:inline-flex;align-items:center;min-height:20px;padding:0 8px;border-radius:999px;font-size:11.5px;font-weight:700;white-space:nowrap}
.zvh-pille[data-ton=rot]{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
.zvh-pille[data-ton=orange]{background:var(--st-warn-fl);color:var(--st-warn)}
.zvh-pille[data-ton=ok]{background:var(--st-ok-fl);color:var(--st-ok)}
.zvh-pille[data-ton=info]{background:var(--st-info-fl);color:var(--st-info)}
.zvh-warum{display:inline-block;min-width:0;max-width:100%;vertical-align:middle}
.zvh-warum>summary{display:inline-flex;align-items:center;gap:4px;cursor:pointer;list-style:none;border-radius:999px}
.zvh-warum>summary::-webkit-details-marker{display:none}
.zvh-warum>summary:focus-visible,.zvh-k:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.zvh-gruende{margin:6px 0 0;padding:0 0 0 14px;border-left:2px solid var(--linie);list-style:none;display:flex;flex-direction:column;gap:3px;font-size:12px;line-height:1.45;color:var(--tx-body);font-weight:500;white-space:normal;overflow-wrap:anywhere}
.zvh-k{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:34px;padding:0 12px;box-sizing:border-box;border:1px solid var(--linie);border-radius:999px;background:var(--flaeche);color:var(--tinte);font:inherit;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap}
.zvh-k[data-haupt]{border-color:transparent;background:var(--tinte);color:var(--flaeche)}
.zvh-k:disabled{opacity:.55;cursor:not-allowed}
.zvh-k:hover:not(:disabled){border-color:var(--akzent)}
@media(max-width:640px){.zvh{padding:12px}.zvh-tag{min-width:0}}
@media(pointer:coarse){.zvh-k{min-height:42px}.zvh-warum>summary{min-height:32px}}
`;
