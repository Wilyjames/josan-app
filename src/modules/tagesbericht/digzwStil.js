// ============================================================
//  Z1 · HOTFIX 4 (13.12.2026) — le « Digitaler Zwilling » premium sur le moniteur du bureau (LG 34" 21:9, 2560 × 1080 ;
//  WORTLAUT 489, REGLES-SESSIONS « MONITEUR DU BUREAU »). Clé zwilling:digzw_premium_1213 seulement : la feuille n'est rendue
//  que dans le panneau premium. AUCUNE classe neuve (sélecteurs d'attribut sur le panneau), aucune taille de police,
//  seulement les jetons de l'app. N'utilise pas ui:responsive_gesamt et ne touche pas au bloc WORTLAUT 489 de styles.js.
//   · la borne de 1200 px du module (--tbd-breite) tombe quand le panneau premium est monté : toute la largeur ;
//   · ≥ 1800 px : la Lage devient une colonne latérale COLLANTE (le fait, les chiffres, l'action restent à l'écran à 1080 px
//     de haut), le contenu de l'onglet occupe le reste ;
//   · Übersicht (≥ 1800 px) : la Lage n'a que le héros — elle passe en BANDEAU pleine largeur en tête (pas de colonne étroite
//     vide sur 1 080 px) ; ≥ 2200 px : sous le bandeau, « Heute » et « Offene Punkte » côte à côte, le Team-Cockpit pleine largeur ;
//   · la Lage couvre 40 rangées implicites : écart de rangée 0, l'espace est une marge sous chaque enfant (sinon 40 écarts).
//   · spécificité : la feuille du module pose display:flex sur le panneau (0,4,0) — ici (0,5,0), rendue après.
//   · ≥ 2200 px, Einstellungen : l'éditeur du Stamm (3 parts) et, à côté, Signale et Hinweis-Angaben (2 parts) — pas de
//     liste étirée sur 1 900 px.
//   · 390 à 1799 px : la pile d'aujourd'hui (Lage en tête), rien ne change.
// ============================================================
export const DIGZW_CSS = `
.tb-modul[data-design]:has(>[data-digzw=premium]){--tbd-breite:none;max-width:none;margin-inline:0}
[data-digzw=premium] .tb-modul[data-design],[data-digzw=premium] .tb-stamm,[data-digzw=premium] .tb-lernen{--tbd-breite:none;max-width:none;margin-inline:0}
:root:has([data-digzw=premium]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"]{margin-left:14px;margin-right:14px}
@media(min-width:1800px){
  .tb-modul>[role=tabpanel][data-digzw=premium][data-panel]{display:grid;grid-template-columns:clamp(400px,21vw,540px) minmax(0,1fr);column-gap:var(--sp-6,24px);row-gap:0;align-items:start}
  .tb-modul>[role=tabpanel][data-digzw=premium][data-panel]>*{grid-column:2;min-width:0;margin-block:0 var(--sp-4,16px)}
  .tb-modul>[role=tabpanel][data-digzw=premium][data-panel]>[data-zw-lage]{grid-column:1;grid-row:1/span 40;position:sticky;top:var(--sp-4,16px);align-self:start}
  .tb-modul>[role=tabpanel][data-digzw=premium][data-panel=cockpit]{grid-template-columns:minmax(0,1fr)}
  .tb-modul>[role=tabpanel][data-digzw=premium][data-panel=cockpit]>*,.tb-modul>[role=tabpanel][data-digzw=premium][data-panel=cockpit]>[data-zw-lage]{grid-column:1;grid-row:auto;position:static}
}
@media(min-width:2200px){
  .tb-modul>[role=tabpanel][data-digzw=premium][data-panel=cockpit]{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
  .tb-modul>[role=tabpanel][data-digzw=premium][data-panel=cockpit]>*{grid-column:1/3}
  .tb-modul>[role=tabpanel][data-digzw=premium][data-panel=cockpit]>[data-zw-lage]{grid-column:1/3}
  .tb-modul>[role=tabpanel][data-digzw=premium][data-panel=cockpit]>[data-anker="tagesbericht.heute"]{grid-column:1;align-self:stretch}
  .tb-modul>[role=tabpanel][data-digzw=premium][data-panel=cockpit]>[data-anker="tagesbericht.dialog.offen"]{grid-column:2;align-self:stretch}
  .tb-modul>[role=tabpanel][data-digzw=premium][data-panel=stamm]{grid-template-columns:clamp(420px,19vw,540px) minmax(0,3fr) minmax(0,2fr)}
  .tb-modul>[role=tabpanel][data-digzw=premium][data-panel=stamm]>*{grid-column:3}
  .tb-modul>[role=tabpanel][data-digzw=premium][data-panel=stamm]>[data-zw-lage]{grid-column:1}
  .tb-modul>[role=tabpanel][data-digzw=premium][data-panel=stamm]>.tb-stamm{grid-column:2;grid-row:1/span 40}
}
`;
