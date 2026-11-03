// ============================================================
//  03.11.2026 · DÉFILER SANS RIEN COUPER (Inhaber : « css problème …
//  on doit aussi pouvoir scroller », captures Planungsassistent, Projekte,
//  Papierkorb).
//  ① Projekte : la section des Projekte était une lucarne de 60 vh DANS une
//    page qui défile (règle commune EXT-22, `.sec-b:has(>.kf-item)`) — le
//    haut de la liste partait sous l'en-tête et l'on ne voyait qu'une tranche.
//    La section reprend sa hauteur ; c'est la page qui défile.
//  ② Planungsassistent : il GARDE sa hauteur bornée (Wortlaut 437), mais sa
//    rangée de filtres reste en tête du corps qui défile au lieu d'être
//    tranchée à mi-hauteur.
//  ③ Baustellen-Register : les lignes « Kunde · n Baustellen » étaient des
//    boutons centrés ; elles deviennent des lignes alignées à gauche.
// ============================================================
export const SCROLL_FEIN_CSS = `
.content .sec-b:has(>.kf-item){max-height:none;overflow:visible}
.pa2-koerper>.pa2-filter,.pa2-koerper .pa2-filter{position:sticky;top:0;z-index:1;margin:0;padding:var(--sp-1) 0 var(--sp-2);background:var(--flaeche)}
.kf-liste>.linkbtn{display:flex;align-items:center;gap:var(--sp-1);width:100%;justify-content:flex-start;text-align:left;padding:var(--sp-2) var(--sp-2);border-radius:var(--r-s)}
.kf-liste>.linkbtn:hover{background:var(--akzent-weich)}
`;
