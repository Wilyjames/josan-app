// C2-LISTE-KARTE · stil.js — feuille v2k- (jetons de l'app ; aucune unité px hors 1px ; mot + icône, jamais la couleur seule ;
// cibles ≥ 2.75rem au téléphone ; focus visible, comme lage/stil.js).
export const V2K_CSS = `
.v2k-plan{display:grid;gap:.75rem;grid-template-columns:repeat(auto-fill,minmax(min(100%,15rem),1fr));margin:0;padding:0;list-style:none}
.v2k-ort{display:flex;flex-direction:column;gap:.5rem;padding:.75rem;border:1px solid var(--linie-weich);border-radius:1rem;background:var(--grund);min-width:0}
.v2k-ort[data-stufe=blockiert]{border-width:.125rem;border-color:color-mix(in oklab,var(--rot,var(--akzent-tx)) 55%,var(--linie-weich))}
.v2k-ort[data-stufe=fragil]{border-style:dashed}
.v2k-ort h4{margin:0;display:flex;flex-wrap:wrap;align-items:center;gap:.375rem .5rem;font-size:var(--fs-md)}
.v2k-ort h4 svg{flex:none;width:1.125rem;height:1.125rem}
.v2k-ort p{margin:0;font-size:var(--fs-sm);color:var(--tx-muted)}
.v2k-ort .v2l-zeile{grid-template-columns:auto 1fr;min-height:2.75rem}
.v2k-ort .v2l-zeile:focus-visible{outline:.125rem solid var(--fokus,var(--akzent-tx));outline-offset:.125rem}
`;
