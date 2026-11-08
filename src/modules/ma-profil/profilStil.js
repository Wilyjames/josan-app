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
.maapp .mx-prof-fgh{display:flex;justify-content:space-between;gap:8px;align-items:center}
.maapp .mx-prof-fg small{color:var(--tx-muted);font-size:var(--fs-sm)}
.maapp .mx-prof-foot{display:flex;flex-direction:column;gap:10px;align-items:center;padding:12px 16px 16px;font-size:var(--fs-md);color:var(--tx-muted)}

/* Responsive (Wilfrid, 14 tailles) : deux boutons côte à côte dans .mx-fg-a ne
   sont jamais coupés — même geste que la palette pour .mx-sh-f>.mx-btn. */
.maapp .mx-prof-page .mx-fg-a .mx-btn{white-space:normal;line-height:1.15;text-align:center}
/* 320 px : 7 cases sur ~33 px — la date passe au palier inférieur pour tenir. */
@media (max-width:359px){.maapp .mx-prof-page .mx-vgrid{gap:3px}.maapp .mx-prof-page .mx-vd b{font-size:var(--fs-3xs);letter-spacing:-.02em}}
`;
