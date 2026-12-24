// ============================================================
//  V2-TERRAIN · stil.js — la feuille de l'écran terrain (préfixe v2t-), sur les jetons de l'app (crème et or / charbon et or).
//  Une main, un pouce : cibles ≥ 2.75rem, une colonne, texte d'abord ; l'état se lit en mot + icône, jamais la couleur seule.
//  Aucune unité px hors 1px. Posée seulement quand l'écran est monté (clé AN).
// ============================================================
export const V2T_CSS = `
.v2t{margin:.75rem 0}
.v2t .v2e-karte{gap:.75rem;padding:1rem 1rem 1.125rem}
.v2t-kopf{display:flex;align-items:baseline;justify-content:space-between;gap:.5rem;flex-wrap:wrap}
.v2t-kopf h3{font-size:var(--fs-lg,1.125rem)}
.v2t-netz{display:flex;align-items:center;gap:.5rem;padding:.5rem .75rem;border-radius:.75rem;border:1px solid color-mix(in oklab,var(--st-warn) 50%,var(--linie-weich));background:var(--st-warn-fl);color:var(--st-warn);font-size:var(--fs-sm);font-weight:650}
.v2t-netz svg,.v2t-m>svg,.v2t-leer svg{flex:none;width:1.25rem;height:1.25rem}
.v2t-liste{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:.625rem}
.v2t-m{display:grid;grid-template-columns:auto 1fr;gap:.625rem;align-items:start;padding:.875rem;border:1px solid var(--linie-weich);border-left:.25rem solid var(--akzent);border-radius:.875rem;background:var(--grund)}
.v2t-m[data-art=geaendert],.v2t-m[data-art=neue_version]{border-left-color:var(--st-warn)}
.v2t-m[data-art=lokal]{border-left-color:var(--st-warn);border-style:dashed solid dashed solid}
.v2t-m[data-art=uhrzeit]{border-left-color:var(--st-ok)}
.v2t-m>svg{margin-top:.125rem;color:var(--akzent-tx)}
.v2t-m[data-art=geaendert]>svg,.v2t-m[data-art=neue_version]>svg,.v2t-m[data-art=lokal]>svg{color:var(--st-warn)}
.v2t-m[data-art=uhrzeit]>svg{color:var(--st-ok)}
.v2t-wort{display:block;font-size:var(--fs-xs);font-weight:750;letter-spacing:.06em;text-transform:uppercase;color:var(--tx-muted);margin-bottom:.125rem}
.v2t-satz{font-size:var(--fs-md);line-height:1.4;font-weight:600;color:var(--tinte);overflow-wrap:anywhere}
.v2t-m .v2e-knopf{margin-top:.625rem;width:100%}
@media (min-width:40rem){.v2t-m .v2e-knopf{width:auto}}
.v2t-leer{display:flex;align-items:center;gap:.5rem;font-size:var(--fs-sm);color:var(--st-ok);font-weight:650}
.v2t-mehr{align-self:flex-start;min-height:2.75rem;padding:0 .25rem;border:0;background:none;color:var(--akzent-tx);font:inherit;font-size:var(--fs-sm);font-weight:650;text-decoration:underline;text-underline-offset:.1875rem;cursor:pointer}
.v2t-hinweis{font-size:var(--fs-xs);color:var(--tx-muted);margin-top:.375rem}
/* 24.12. (MA-TELEFON) : Stand und Herkunft sind Angaben, keine Felder : leiser Text ohne Rahmen */
.v2t .v2t-kopf :is(.v2e-chip,[data-v2-stempel]),.v2t .v2e-karte>.v2e-chip[data-v2-arbeitsstand=real]{display:block;width:auto;min-height:0;margin:0;padding:0;border:0;border-radius:0;background:none;font-size:var(--fs-sm);font-weight:400;color:var(--tx-muted)}
.v2t-stand{font-size:var(--fs-xs);color:var(--tx-muted);font-variant-numeric:tabular-nums}
.v2t-karten{display:flex;flex-direction:column;gap:.625rem}
.v2t-vk{display:flex;flex-direction:column;gap:.5rem;padding:.875rem;border:1px solid var(--linie-weich);border-radius:1rem;background:var(--grund)}
.v2t-vk[data-zustand=nicht_moeglich]{border-left:.25rem solid var(--st-gefahr)}
.v2t-vk[data-zustand=zu_bestaetigen]{border-left:.25rem solid var(--st-warn)}
.v2t-vk[data-zustand=bereit]{border-left:.25rem solid var(--st-ok)}
.v2t-vk-kopf{display:flex;align-items:center;justify-content:space-between;gap:.5rem;flex-wrap:wrap}
.v2t-vk h4{margin:0;font-size:var(--fs-md);font-weight:750;color:var(--tinte)}
.v2t-gesten{display:grid;grid-template-columns:1fr 1fr;gap:.5rem}
.v2t-gesten .v2e-knopf{width:100%;padding:0 .5rem}
.v2t-gesten .v2e-knopf:only-child{grid-column:1/-1}
@media (min-width:48rem){.v2e.v2t-nurtel{display:none}}
`;
