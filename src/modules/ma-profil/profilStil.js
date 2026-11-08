// ============================================================
//  PROFIL · feuille propre à l'écran, posée en <style> par ProfilMaquette
//  (même manière que PW_STIL, App.jsx:3535), lue par design.klassen-existieren.
// ============================================================
export const PROFIL_STIL = `
/* ============================================================
   PROFIL · les règles de mise en page que la palette n'a pas reprises.
   Source : prototype Mitarbeiter-App, blocs « v19 · Profil » et « v20 · Profil »
   (.pf-ac .pf-foto .pf-soc .pf-fr .pf-row .pf-add .pf-u .pf-fg .pf-fgh .pf-foot),
   converties comme le reste de la palette (INTEGRATION.md) : classe « mx- »,
   rattachées à .maapp, couleurs et tailles en jetons (table ma-app-tokens.json :
   --muted → --tx-muted, --line → --linie, --line-s → --linie-weich ;
   12,5 px → --fs-sm, 13 px → --fs-md, 14 px → --fs-lg). 0 hex, 0 rgba, 0 dégradé,
   0 !important. Décidé par A (7y0p) : elles vivent dans ce module. La base
   (boutons nus, svg.mx-i) vient de la palette d'A1, pas d'ici.
   ============================================================ */
.maapp .mx-prof-ac{display:flex;gap:8px;margin-top:6px;flex-wrap:wrap}
.maapp .mx-prof-ac label{cursor:pointer}
.maapp .mx-prof-foto{display:flex;align-items:center;gap:14px}
.maapp .mx-prof-soc{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.maapp .mx-prof-soc .mx-btn{min-width:0;padding:0 6px;font-size:var(--fs-md)}
.maapp .mx-prof-fr{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:end}
.maapp .mx-prof-fr>*{min-width:0}
.maapp .mx-prof-row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:var(--fs-lg)}
.maapp .mx-prof-add{display:flex;flex-direction:column;gap:8px;padding:10px;border-radius:12px;background:var(--linie-weich)}
.maapp .mx-prof-u .mx-tx small+small{margin-top:2px}
.maapp .mx-prof-fg{display:flex;flex-direction:column;gap:4px;padding:10px 12px;border-radius:12px;box-shadow:inset 0 0 0 1px var(--linie)}
.maapp .mx-prof-fgh{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 8px;align-items:center}
.maapp .mx-prof-fgh>:first-child{flex:1 1 150px;min-width:0}
.maapp .mx-prof-fg small{color:var(--tx-muted);font-size:var(--fs-sm)}
.maapp .mx-prof-foot{display:flex;flex-direction:column;gap:10px;align-items:center;padding:12px 16px 16px;font-size:var(--fs-md);color:var(--tx-muted)}

/* Responsive (Wilfrid, 14 tailles) : deux boutons côte à côte dans .mx-fg-a ne
   sont jamais coupés — même geste que la palette pour .mx-sh-f>.mx-btn. */
.maapp .mx-prof-page .mx-fg-a .mx-btn{white-space:normal;line-height:1.15;text-align:center}
/* Verfügbarkeit (C.rel-css M1, fyz4) : 7 colonnes qui peuvent rétrécir sous leur contenu (minmax(0,1fr)),
   et la taille suit la LARGEUR DE LA CARTE (container query), pas celle de l'écran : avec .mx-side,
   la colonne du bureau entre 1024 et ~1150 px est aussi étroite qu'un téléphone. */
.maapp .mx-prof-page .mx-vgrid{grid-template-columns:repeat(7,minmax(0,1fr))}
/* La règle maison de cible tactile du bureau (:is(…,.maapp,…) :is(button…){min-width:var(--tap)}) tiendrait
   chaque case à 44 px : 7 × 44 + 6 gaps > la carte entre 1024 et ~1150 px. Son :is() pèse (0,5,1) (input:not()…),
   d où le poids (0,6,0) ici. La case garde sa hauteur ≥ 44 px. */
.maapp.maapp .mx-prof-page .mx-vgrid > .mx-vd.mx-vd{min-width:0}
.maapp .mx-prof-page .mx-pfs-b:has(> .mx-vgrid){container-type:inline-size}
@container (max-width:340px){.maapp .mx-prof-page .mx-vgrid{gap:3px}.maapp .mx-prof-page .mx-vd b{font-size:var(--fs-3xs);letter-spacing:-.02em}}

/* Champ date (DatumFeld de la maison, calque TT.MM.JJJJ) dans un .mx-fld : la boîte de la
   palette passe sur l'enveloppe, le natif (format du navigateur) reste transparent sous le calque. */
.maapp .mx-prof-page .mx-prof-dat{width:100%;height:46px;box-sizing:border-box;border-radius:12px;box-shadow:inset 0 0 0 1.5px var(--linie);background:var(--flaeche);font-size:var(--fs-lg);color:var(--tinte)}
.maapp .mx-prof-page .mx-fld .mx-prof-dat input[type=date]{position:absolute;inset:0;width:100%;height:100%;padding:0 12px;box-sizing:border-box;border-radius:inherit;box-shadow:none;background:transparent;color:transparent}
.maapp .mx-prof-page .mx-fld .mx-prof-dat input[type=date]:focus{color:var(--tinte);box-shadow:inset 0 0 0 2px var(--akzent)}
.maapp .mx-prof-page .mx-prof-dat .datum-anzeige{font-size:var(--fs-lg);color:var(--tinte)}
.maapp .mx-prof-page .mx-prof-dat.leer .datum-anzeige{color:var(--tx-muted)}
.maapp .mx-prof-page .mx-prof-fr .mx-prof-dat{flex:1;min-width:0}
/* Ce que l'hôte rend après le Profil (« Meine Unterschriften ») : même colonne et même carte
   que les blocs mx- du Profil, sans toucher App.jsx. */
.maapp .mx-prof-page ~ .sec{margin:14px 16px 0;border:0;border-radius:var(--mx-r);box-shadow:var(--sh-2);background:var(--flaeche)}
@media (min-width:1024px){.maapp .mx-prof-page ~ .sec{margin:20px 32px 32px}}

/* UNE seule marge (coque d'A1, 3869d1c000) : .maapp .macontent:has(.mx-page){padding-inline:0} est battue,
   hors Heute/Plan, par maPremium.js:22 (.macontent:not([data-ma-tab=heute]):not([data-ma-tab=plan]), même
   poids, plus tard) → 14 + 16 px. Le Profil la reprend avec un poids de plus ; la marge reste celle de .mx-page. */
.maapp.maapp .macontent:has(> .mx-prof-page){padding-left:0;padding-right:0}
`;