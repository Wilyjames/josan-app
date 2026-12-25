// Z1 · fix 5 (13.12.2026) — la feuille des panneaux du Zwilling dans les modules (préfixe zvh-, jetons de l'app seulement,
// clair et sombre, 390 px à 1440 px). Clé zwilling:modul_verhalten_1213 : rendue seulement par un panneau allumé.
// Hiérarchie : un titre qui dit le fait, des chiffres clés en tuiles, UNE action principale, puis la liste où chaque ligne
// porte sa raison en couleur (barre de ton à gauche) — pas de pastille répétée ligne après ligne.
export const ZVH_CSS = `
.zvh{display:flex;flex-direction:column;gap:14px;margin:0 0 16px;padding:16px 18px;border:1px solid var(--linie-weich);border-radius:16px;background:var(--flaeche);box-shadow:0 1px 2px color-mix(in srgb,var(--tinte) 5%,transparent),0 6px 20px color-mix(in srgb,var(--tinte) 5%,transparent);color:var(--tinte);min-width:0;box-sizing:border-box}
.zvh-kopf{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:12px 16px;min-width:0}
.zvh-kopf-t{display:flex;flex-direction:column;gap:4px;flex:1 1 18rem;min-width:0}
.zvh-ueber{font-size:var(--fs-xs);font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--akzent-tx)}
.zvh-titel{margin:0;font-size:var(--fs-xl);font-weight:700;line-height:1.3;letter-spacing:-.005em;overflow-wrap:anywhere}
.zvh-sub{margin:0;font-size:var(--fs-md);line-height:1.5;color:var(--tx-muted);overflow-wrap:anywhere}
.zvh-zahlen{display:grid;grid-template-columns:repeat(auto-fit,minmax(9.5rem,1fr));gap:10px;margin:0;padding:0;list-style:none}
.zvh-zahl{display:flex;flex-direction:column;gap:2px;padding:10px 14px;border-radius:12px;background:var(--grund);border-left:4px solid var(--linie);min-width:0}
.zvh-zahl b{font-size:var(--fs-4xl);font-weight:750;line-height:1.1;font-variant-numeric:tabular-nums}
.zvh-zahl span{font-size:var(--fs-sm);font-weight:600;line-height:1.35;color:var(--tx-body)}
.zvh-zahl[data-ton=rot]{border-left-color:var(--st-gefahr)}.zvh-zahl[data-ton=rot] b{color:var(--st-gefahr)}
.zvh-zahl[data-ton=orange]{border-left-color:var(--st-warn)}.zvh-zahl[data-ton=orange] b{color:var(--st-warn)}
.zvh-zahl[data-ton=ok]{border-left-color:var(--st-ok)}.zvh-zahl[data-ton=ok] b{color:var(--st-ok)}
.zvh-zahl[data-ton=info]{border-left-color:var(--st-info)}.zvh-zahl[data-ton=info] b{color:var(--st-info)}.zvh .zvh-zahl>.zvh-k{justify-content:flex-start;padding:0;border:0;background:none;color:inherit}.zvh .zvh-zahl>.zvh-k:hover:not(:disabled)~span,.zvh .zvh-zahl>.zvh-k[aria-pressed=true]~span{text-decoration:underline}
.zvh-liste{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px}
.zvh-z{display:grid;grid-template-columns:7.5rem minmax(0,1fr);gap:2px 14px;align-items:baseline;padding:10px 12px;border-radius:10px;background:var(--grund);border-left:4px solid var(--linie);min-width:0}
.zvh-z[data-ton=rot]{border-left-color:var(--st-gefahr)}.zvh-z[data-ton=orange]{border-left-color:var(--st-warn)}
.zvh-tag{grid-row:span 2;display:flex;flex-direction:column;gap:1px;font-size:var(--fs-md);font-weight:700;font-variant-numeric:tabular-nums;min-width:0;overflow-wrap:break-word}
.zvh-tag small{font-size:var(--fs-sm);font-weight:600;color:var(--tx-muted)}
.zvh-was{min-width:0;font-size:var(--fs-md);line-height:1.45;overflow-wrap:anywhere}
.zvh-was b{font-weight:650}
.zvh-grund{grid-column:2;font-size:var(--fs-md);font-weight:600;line-height:1.45;overflow-wrap:anywhere}
.zvh-z[data-ton=rot] .zvh-grund{color:var(--st-gefahr)}.zvh-z[data-ton=orange] .zvh-grund{color:var(--st-warn)}
.zvh-pille{display:inline-flex;align-items:center;min-height:26px;padding:0 11px;border-radius:999px;font-size:var(--fs-sm);font-weight:700;white-space:nowrap}
.zvh-pille[data-ton=rot]{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
.zvh-pille[data-ton=orange]{background:var(--st-warn-fl);color:var(--st-warn)}
.zvh-pille[data-ton=ok]{background:var(--st-ok-fl);color:var(--st-ok)}
.zvh-grund>.zvh-warum{margin-inline-start:.4em}
.zvh-warum{display:inline-block;min-width:0;max-width:100%;vertical-align:middle}
.zvh-warum>summary{position:relative;display:inline-flex;align-items:center;gap:6px;cursor:pointer;list-style:none;border-radius:999px}.zvh-warum>summary::after{content:"";position:absolute;inset:min(0px,calc((100% - var(--tap,2.75rem)) / 2)) -.4rem}
.zvh-warum>summary::-webkit-details-marker{display:none}
.zvh-warum-t{font-size:var(--fs-sm);font-weight:600;color:var(--tx-muted);text-decoration:underline;text-underline-offset:2px}
.zvh-warum[open] .zvh-warum-t{display:none}
.zvh-warum>summary:focus-visible,.zvh-k:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.zvh-gruende{margin:8px 0 2px;padding:8px 12px;border-radius:10px;background:var(--grund);list-style:none;display:flex;flex-direction:column;gap:4px;font-size:var(--fs-md);line-height:1.45;color:var(--tx-body);font-weight:500;white-space:normal;overflow-wrap:anywhere}
.zvh-gruende li::before{content:"";display:inline-block;width:6px;height:6px;margin:0 8px 2px 0;border-radius:999px;background:var(--st-warn)}
.zvh-k{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:42px;padding:0 18px;box-sizing:border-box;border:1px solid var(--linie);border-radius:12px;background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-md);font-weight:650;cursor:pointer;white-space:nowrap}
.zvh-k[data-haupt]{border-color:transparent;background:var(--tinte);color:var(--flaeche)}
.zvh-k[data-haupt]:hover:not(:disabled){background:color-mix(in oklab,var(--tinte) 86%,var(--akzent))}
.zvh-k:hover:not(:disabled):not([data-haupt]){border-color:var(--akzent)}
.zvh-k:disabled{opacity:.5;cursor:not-allowed}
.zvh-mehr{align-self:flex-start;min-height:36px;font-size:var(--fs-md)}
@media(max-width:640px){.zvh{padding:14px;gap:12px}.zvh-titel{font-size:var(--fs-lg)}.zvh-z{grid-template-columns:minmax(0,1fr)}.zvh-tag{grid-row:auto;flex-direction:row;gap:8px}.zvh-grund{grid-column:1}.zvh-kopf>.zvh-k{width:100%}.zvh-zahl b{font-size:var(--fs-3xl)}.zvh-zahlen{display:flex;flex-wrap:wrap;gap:8px}.zvh-zahlen>li{flex:1 1 5.5rem;min-width:min-content}.zvh-zahl b{white-space:nowrap}.zvh-zahl{padding:8px 10px}.zvh-zahl span{font-size:var(--fs-sm);overflow-wrap:break-word}.zvh-zahlen:has(>li:nth-child(4))>li{flex-basis:calc(50% - .25rem)}}
@media(pointer:coarse){.zvh-k{min-height:46px}.zvh-warum>summary{min-height:34px}}
`;
