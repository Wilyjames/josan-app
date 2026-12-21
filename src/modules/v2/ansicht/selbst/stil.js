// ============================================================
//  V2-SELBST · stil.js — la feuille de « Fälle je Bereich ». Aucune classe nouvelle : seulement les classes v2e- de la
//  fenêtre V2 (stil.js) et des attributs data-, sous [data-v2s]. Jetons de l'app seulement (crème et or / charbon et or).
//  Aucune unité px hors 1px ; aucun statut porté par la couleur seule (mot + chiffre, toujours).
// ============================================================
export const V2S_CSS = `
.v2e[data-v2s] .v2e-karte[data-held]{gap:.875rem}
.v2e[data-v2s] [data-v2s-kopf]{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:.75rem}
.v2e[data-v2s] [data-v2s-zeitraum]{display:inline-flex;padding:.1875rem;border:1px solid var(--linie-weich);border-radius:62.5rem;background:var(--grund)}
.v2e[data-v2s] [data-v2s-zeitraum] button{min-height:2.25rem;padding:0 .875rem;border:0;border-radius:62.5rem;background:none;color:var(--tx-muted);font:inherit;font-size:var(--fs-sm);font-weight:650;cursor:pointer}
.v2e[data-v2s] [data-v2s-zeitraum] button[aria-pressed=true]{background:var(--flaeche);color:var(--tinte);box-shadow:0 .0625rem .25rem color-mix(in srgb,var(--tinte) 12%,transparent)}
.v2e[data-v2s] [data-v2s-zeitraum] button:focus-visible{outline:.125rem solid var(--fokus,var(--akzent-tx));outline-offset:.125rem}
.v2e[data-v2s] [data-v2s-summe]{display:grid;grid-template-columns:minmax(0,1fr);gap:.5rem}
@container v2e (min-width:40rem){.v2e[data-v2s] [data-v2s-summe]{grid-template-columns:repeat(3,minmax(0,1fr))}}
.v2e[data-v2s] [data-v2s-summe]>div{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:baseline;gap:.125rem .75rem;min-width:0;padding:.75rem .875rem;border:1px solid var(--linie-weich);border-radius:.875rem;background:var(--grund)}
.v2e[data-v2s] [data-v2s-summe]>div[data-stufe=geschlossen]{border-color:color-mix(in oklab,var(--akzent) 55%,var(--linie-weich));background:color-mix(in oklab,var(--akzent) 9%,var(--grund))}
.v2e[data-v2s] [data-v2s-summe] b{font-size:var(--fs-2xl,var(--fs-xl));font-weight:750;line-height:1.1;font-variant-numeric:tabular-nums;letter-spacing:-.02em;color:var(--tinte)}
.v2e[data-v2s] [data-v2s-summe] b{grid-row:1/3;grid-column:2;align-self:center}
@container v2e (min-width:40rem){.v2e[data-v2s] [data-v2s-summe]>div{display:flex;flex-direction:column}.v2e[data-v2s] [data-v2s-summe] b{align-self:flex-start}}
.v2e[data-v2s] [data-v2s-summe] small{font-size:var(--fs-xs);color:var(--tx-muted);overflow-wrap:anywhere}
.v2e[data-v2s] [data-v2s-liste]{display:flex;flex-direction:column;margin:0;padding:0;list-style:none}
.v2e[data-v2s] [data-v2s-zeile]{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-areas:"n n t" "a b c";gap:.5rem .625rem;padding:.875rem 0;border-top:1px solid var(--linie-weich)}
.v2e[data-v2s] [data-v2s-zeile]>[data-v2s-name]{grid-area:n}.v2e[data-v2s] [data-v2s-zeile]>[data-v2s-tat]{grid-area:t}
.v2e[data-v2s] [data-v2s-zeile]>[data-spalte=losgeschickt]{grid-area:a}.v2e[data-v2s] [data-v2s-zeile]>[data-spalte=beantwortet]{grid-area:b}.v2e[data-v2s] [data-v2s-zeile]>[data-spalte=geschlossen]{grid-area:c}
.v2e[data-v2s] [data-v2s-zeile]>[data-v2s-text]{grid-column:1/-1;grid-row:2}
@container v2e (min-width:46rem){.v2e[data-v2s] [data-v2s-zeile]{grid-template-columns:minmax(11rem,1.15fr) repeat(3,minmax(0,1fr)) minmax(8.5rem,auto);grid-template-areas:"n a b c t";align-items:center;gap:.75rem}.v2e[data-v2s] [data-v2s-zeile]>[data-v2s-text]{grid-column:2/5;grid-row:1}}
.v2e[data-v2s] [data-v2s-zeile][data-gestoppt]{background:linear-gradient(90deg,color-mix(in oklab,var(--st-gefahr) 6%,transparent),transparent 70%)}
.v2e[data-v2s] [data-v2s-zeile][data-ausgeschlossen] b{color:var(--tx-muted)}
.v2e[data-v2s] [data-v2s-name]{display:flex;flex-direction:column;gap:.1875rem;min-width:0}
.v2e[data-v2s] [data-v2s-hinweis]{font-size:var(--fs-xs);line-height:1.4;max-width:34rem}
.v2e[data-v2s] [data-v2s-name] b{font-size:var(--fs-md);font-weight:700;color:var(--tinte)}
.v2e[data-v2s] [data-v2s-zahl]{display:flex;flex-direction:column;gap:.25rem;min-width:0}
.v2e[data-v2s] [data-v2s-zahl] span[data-v2s-etikett]{font-size:var(--fs-xs);line-height:1.25;color:var(--tx-muted);min-height:2.5em}
.v2e[data-v2s] [data-v2s-kopfzeile]{display:none;grid-template-columns:minmax(11rem,1.15fr) repeat(3,minmax(0,1fr)) minmax(8.5rem,auto);gap:.75rem;padding:0 0 .375rem;font-size:var(--fs-xs);font-weight:650;letter-spacing:.02em;color:var(--tx-muted)}
@container v2e (min-width:46rem){.v2e[data-v2s] [data-v2s-zahl] span[data-v2s-etikett]{display:none}.v2e[data-v2s] [data-v2s-kopfzeile]{display:grid}}
.v2e[data-v2s] [data-v2s-zahl] b{font-size:var(--fs-lg,var(--fs-md));font-weight:750;font-variant-numeric:tabular-nums;color:var(--tinte)}
.v2e[data-v2s] [data-v2s-zahl] .v2e-ng{font-size:var(--fs-sm)}
.v2e[data-v2s] [data-v2s-balken]{position:relative;display:block;height:.375rem;border-radius:62.5rem;background:var(--linie-weich);overflow:hidden}
.v2e[data-v2s] [data-v2s-balken]>i{position:absolute;inset:0 auto 0 0;border-radius:62.5rem;background:var(--akzent)}
.v2e[data-v2s] [data-v2s-balken][data-stufe=beantwortet]>i{background:color-mix(in oklab,var(--akzent) 70%,var(--st-ok))}
.v2e[data-v2s] [data-v2s-balken][data-stufe=geschlossen]>i{background:var(--st-ok)}
.v2e[data-v2s] [data-v2s-tat]{display:flex;flex-direction:column;align-items:flex-end;justify-content:flex-start;gap:.25rem;text-align:right}
.v2e[data-v2s] [data-v2s-tat] .v2e-knopf{white-space:nowrap}
.v2e[data-v2s] .v2e-knopf[data-stopp]{border-color:color-mix(in oklab,var(--st-gefahr) 55%,var(--linie));color:var(--st-gefahr)}
.v2e[data-v2s] .v2e-knopf[data-stopp]:hover{background:color-mix(in oklab,var(--st-gefahr) 8%,var(--flaeche))}
.v2e[data-v2s] .v2e-chip[data-v2s-modus]{border-color:color-mix(in oklab,var(--akzent) 45%,var(--linie-weich));color:var(--akzent-tx)}
.v2e[data-v2s] .v2e-chip[data-v2s-modus=gestoppt]{border-color:color-mix(in oklab,var(--st-gefahr) 55%,var(--linie-weich));color:var(--st-gefahr);background:var(--st-gefahr-fl,var(--flaeche))}
.v2e[data-v2s] [data-v2s-meldung]{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.5rem;padding:.625rem .875rem;border:1px solid color-mix(in oklab,var(--akzent) 45%,var(--linie-weich));border-radius:.875rem;background:color-mix(in oklab,var(--akzent) 9%,var(--flaeche));font-size:var(--fs-sm)}
.v2e[data-v2s] [data-v2s-meldung][data-fehler]{border-color:var(--st-gefahr);background:var(--st-gefahr-fl,var(--flaeche));color:var(--st-gefahr)}
.v2e[data-v2s] [data-v2s-quelle]{display:flex;flex-wrap:wrap;gap:.25rem .75rem;padding-top:.5rem;border-top:1px dashed var(--linie-weich)}
@media (prefers-reduced-motion:no-preference){.v2e[data-v2s] [data-v2s-balken]>i{transition:width .4s ease}}
.v2e[data-v2s] .v2e-chip{white-space:normal;max-width:100%;overflow-wrap:anywhere}   /* RECETTE VISUELLE 19.12 : « Stufe 4 · allein, du kannst widersprechen » débordait de 54 px à 390 */
`;
