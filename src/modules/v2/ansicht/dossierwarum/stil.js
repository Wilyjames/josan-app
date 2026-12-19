// K-DOSSIER-WARUM · la feuille du dossier, rendue SEULEMENT avec la clé concept:v2_dossier_warum_1219 AN (balise style du
// dossier et de l'avis) ; aucune feuille partagée touchée. Tailles en rem et var(--fs-*), aucun px hormis 1px.
export const DOSSIER_WARUM_CSS = `
.v2dw-teile{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:.5rem}
.v2dw-teil{display:flex;flex-direction:column;gap:.125rem;padding:.5rem .75rem;border:1px solid var(--linie-weich);border-radius:.75rem;background:var(--grund)}
.v2dw-teil ul{margin:0;padding-left:1.125rem;font-size:var(--fs-sm)}
.v2dw-bed{display:flex;flex-direction:column;gap:.125rem;padding:.375rem 0;border-top:1px solid var(--linie-weich);font-size:var(--fs-sm)}
.v2dw-bed[data-zustand=offen] b{color:var(--st-gefahr)}
.v2dw-bed[data-zustand=unbekannt] b{color:var(--st-warn)}
.v2dw-bed[data-zustand=geprueft] b{color:var(--st-ok)}
.v2dw-hinweis{padding:.5rem .75rem;border:1px solid var(--st-warn);border-radius:.625rem;background:var(--st-warn-fl);font-size:var(--fs-sm)}
`;
