// V2 · TABLEAU DE BORD · stil.js — feuille v2t- (jetons de l'app ; aucune unité px hors 1px ; mot + icône, jamais la couleur seule).
export const V2T_CSS = `
.v2t{gap:1rem}
.v2t-liste{list-style:none;margin:0;padding:0;display:grid;gap:.5rem;min-width:0}
@container v2e (min-width:48rem){.v2t-liste{grid-template-columns:repeat(2,minmax(0,1fr))}}
.v2t-zeile{display:flex;flex-direction:column;gap:.25rem;padding:.75rem .875rem;border:1px solid var(--linie-weich);border-radius:.875rem;background:var(--grund);min-width:0}
.v2t-zeile[data-zustand=nicht_gelesen]{border-style:dashed}
.v2t-zeile b{font-size:var(--fs-md,1rem);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.v2t-zeile small{color:var(--tx-muted);font-size:var(--fs-xs);overflow-wrap:anywhere}
.v2t-bruch{display:flex;flex-wrap:wrap;gap:.25rem .75rem;font-size:var(--fs-sm);font-variant-numeric:tabular-nums}
.v2t-achse{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:.25rem .75rem;align-items:center;padding:.5rem 0;border-top:1px solid var(--linie-weich);font-size:var(--fs-sm)}
.v2t-achse:first-child{border-top:0}
.v2t-urteil{display:inline-flex;align-items:center;gap:.375rem;font-weight:700}
.v2t-urteil svg{flex:none;width:1rem;height:1rem}
.v2t-achse small{grid-column:1/-1;color:var(--tx-muted);font-size:var(--fs-xs)}
`;
