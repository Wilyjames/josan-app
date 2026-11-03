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

/* ---- 03.11.2026 · ASSISTENT · DIE ANTWORTKARTE (Inhaber « css », Unterhaltung) ----
   ① Die Personenkarten : der Name nimmt die Breite, das Kürzel (« 150 SA »)
     bleibt oben rechts angeheftet und rutscht nie mehr unter den Namen ; ein
     langer Name bricht höchstens auf zwei Zeilen, die Ortszeile sitzt unten,
     alle Karten einer Reihe sind gleich hoch.
   ② Die Lücke : die Defilier-Rezeptur (Wortlaut 442) legt jedem Körper
     sp-5 Polster und einen Schleier an. Eine Liste, die gar nicht defiliert
     (zugeklappt : höchstens 6 Karten, 12 Namen), braucht beides nicht – sonst
     klafft zwischen Raster und « Alle zeigen » ein leerer Streifen.
   ③ Die klebende Fragezeile : der Faden hält Abstand nach unten, und was
     ins Bild gerollt wird, landet über der Leiste, nicht hinter ihr. */
.ja .ja-karten:not(:has(>.ja-karte:nth-child(7))),.ja .ja-namen:not(:has(>.ja-nam:nth-child(13))){max-height:none;overflow-y:visible;padding-bottom:0;-webkit-mask-image:none;mask-image:none}
.ja .ja-karten{grid-template-columns:repeat(auto-fill,minmax(min(100%,240px),1fr));gap:var(--sp-2);align-items:stretch}
.ja .ja-karte{display:flex;flex-direction:column;gap:var(--sp-1);padding:var(--sp-3);border-radius:var(--r-s);min-width:0}
.ja .ja-karte-kopf{display:flex;flex-wrap:nowrap;align-items:baseline;justify-content:space-between;gap:var(--sp-3);min-width:0}
.ja .ja-karte-kopf>.ja-name{flex:1 1 auto;min-width:0;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2;overflow:hidden;overflow-wrap:break-word}
.ja .ja-karte-kopf>.ja-pille{flex:0 0 auto;max-width:45%;text-align:right;line-height:var(--lh-text);white-space:normal}
.ja .ja-karte-z{margin-top:auto;font-variant-numeric:tabular-nums}
.ja .ja-block{gap:var(--sp-2)}
.ja .ja-block>.ja-mehr{min-height:var(--tap);padding:0;margin:0}
.ja .ja-block>.ja-quelle{padding-top:var(--sp-1)}
.ja .ja-block>.ja-karten+.ja-quelle,.ja .ja-block>.ja-namen+.ja-quelle{padding-top:var(--sp-2)}
.ja-gross .ja-faden{padding-bottom:var(--sp-5)}
.ja-gross .ja-faden>*{scroll-margin-bottom:calc(var(--tap) + var(--sp-7))}
/* ---- fin ASSISTENT · DIE ANTWORTKARTE ---- */
`;
