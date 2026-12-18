// V2-TERRAIN LOT 4 — la feuille de la crise complète (préfixe v2k-) : trois colonnes dès 40rem de conteneur, une seule
// au téléphone ; aucune taille en px hors 1px ; couleurs par les variables de V2E_CSS (clair et sombre).
export const V2K_CSS = `
.v2k-drei{display:grid;gap:.75rem;grid-template-columns:1fr;min-width:0}
@container v2e (min-width:40rem){.v2k-drei{grid-template-columns:repeat(3,minmax(0,1fr))}}
.v2k-drei ul{margin:0;padding-left:1.1rem}
.v2k-befehl{margin-top:.75rem;padding-top:.75rem;border-top:1px solid var(--linie)}
`;
export const V2K_ZEIT_CSS = `
.v2k-zeit{display:flex;flex-wrap:wrap;gap:.375rem;list-style:none;margin:.5rem 0;padding:0}
.v2k-zeit button{min-height:2.25rem;padding:0 .625rem;border:1px solid var(--linie);border-radius:62.5rem;background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-sm);cursor:pointer}
.v2k-zeit li[aria-current=step] button{border-color:var(--akzent-tx);font-weight:600}
.v2k-zeit button:focus-visible{outline:.125rem solid var(--fokus,var(--akzent-tx));outline-offset:.125rem}
`;
