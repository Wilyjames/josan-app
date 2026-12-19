// V2 · « ERSTE TRANCHE » · stil.js — au téléphone (conteneur v2e ≤ 40rem) les deux tableaux s'empilent : une carte par ligne,
// l'en-tête de colonne repris devant chaque valeur (data-label). Aucune unité px hors 1px. (C2 R3, recette pose n.)
export const TV_CSS = `
@container v2e (max-width:40rem){
.v2e table[data-tabelle^=tranche-] thead{display:none}
.v2e table[data-tabelle^=tranche-],.v2e table[data-tabelle^=tranche-] tbody{display:block;width:100%}
.v2e table[data-tabelle^=tranche-] tr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.25rem .75rem;padding:.625rem 0;border-top:1px solid var(--linie-weich)}
.v2e table[data-tabelle^=tranche-] th,.v2e table[data-tabelle^=tranche-] td{border:0;padding:.125rem 0;min-width:0;overflow-wrap:anywhere}
.v2e table[data-tabelle^=tranche-] th[scope=row]{grid-column:1/-1;white-space:normal;color:var(--tinte);font-weight:700}
.v2e table[data-tabelle^=tranche-] td[data-label]::before{content:attr(data-label);display:block;font-size:var(--fs-xs);color:var(--tx-muted)}
}
`;
