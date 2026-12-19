// ============================================================
//  V2 · ÉCRANS · LOT D-2 · stil.js — les quelques règles en plus des écrans Steuerung / Szenarien / Modi (préfixe v2z-).
//  Jetons de l'app seulement ; rem partout (1px pour les traits) ; un statut = icône + mot (VerdiktChip), jamais la
//  couleur seule. S'ajoute à la feuille commune V2 (../stil.js), rendue par <V2Stil />.
// ============================================================
export const V2Z_CSS = `
.v2z-vier{display:grid;gap:.75rem;min-width:0}
@container v2e (min-width:34rem){.v2z-vier{grid-template-columns:1fr 1fr}}
@container v2e (min-width:60rem){.v2z-vier{grid-template-columns:repeat(4,minmax(0,1fr))}}
.v2z-feld{display:flex;flex-direction:column;gap:.375rem;min-width:0;padding:.875rem 1rem;border:1px solid var(--linie-weich);border-radius:.875rem;background:var(--grund)}
.v2z-feld h3{font-size:var(--fs-sm);color:var(--tx-muted);font-weight:650;letter-spacing:.01em}
.v2z-feld p{overflow-wrap:anywhere}
.v2z-wert{font-size:var(--fs-2xl,var(--fs-xl));font-weight:750;font-variant-numeric:tabular-nums;letter-spacing:-.01em;color:var(--tinte)}
.v2z-wahl{display:grid;gap:.75rem;min-width:0}
@container v2e (min-width:40rem){.v2z-wahl{grid-template-columns:1fr 1fr}}
.v2z-fragen{display:flex;flex-direction:column;gap:.5rem}
.v2z-fragen button{display:flex;align-items:center;gap:.625rem;width:100%;min-height:2.75rem;padding:.5rem 1rem;border:1px solid var(--linie);border-radius:.875rem;background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-sm);font-weight:600;text-align:left;cursor:pointer;overflow-wrap:anywhere}
.v2z-fragen button[aria-pressed=true]{border-color:var(--akzent);background:color-mix(in oklab,var(--akzent) 14%,var(--flaeche));color:var(--akzent-tx)}
.v2z-fragen button:hover{border-color:var(--akzent)}
.v2z-fragen button:focus-visible{outline:.125rem solid var(--fokus,var(--akzent-tx));outline-offset:.125rem}
.v2z-zeile{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.5rem;padding:.5rem 0;border-top:1px solid var(--linie-weich);min-width:0}
.v2z-zeile>span{min-width:0;overflow-wrap:anywhere}
.v2e-knopf[aria-disabled="true"]{opacity:.55;cursor:not-allowed}
`;
