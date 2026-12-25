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
.pa2-koerper .pa2-filter,.pa2-koerper [data-anker="planung.tag-vorschlagen"]{position:sticky;top:0;z-index:1;margin:0;padding:var(--sp-2) 0;background:var(--flaeche);box-shadow:0 1px 0 var(--linie)}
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
.ja .ja-karte-kopf>.ja-name{flex:1 1 auto;min-width:0;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;line-clamp:3;overflow:hidden;overflow-wrap:break-word}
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

// ============================================================
//  03.11.2026 (soir) · LE VOILE DU BAS, LES BLOCS VIDES, LA LUCARNE DES
//  ALARMES (Inhaber : « un voile blanc cache le bas … on doit pouvoir
//  scroller », captures Papierkorb, Wirtschafts-Alarme, Josan-Assistent).
//  ① LE VOILE. Ce n'était pas un élément posé sur la page mais la couche
//    « écran incurvé » du Wortlaut 489 (.app-bg::after, styles.js) : une
//    ombre intérieure de 140 px de flou tout autour de l'écran. Sur un
//    tableau blanc elle se lit comme un voile qui mange les 80 derniers
//    pixels (et le bord droit). La couche reste (muette, pointer-events:none,
//    coins arrondis, reflet du haut, bandes latérales du 21:9) ; seul le
//    voile tout autour devient un liseré de bord qui ne touche plus le
//    contenu. Elle ne prenait aucun clic : la molette n'était pas retenue
//    par elle — la page défile partout (vérifié à 1500 × 800).
//  ② LES BLOCS VIDES. Un conteneur de section qui ne rend rien ne laisse
//    plus de case blanche au-dessus de la section suivante.
//  ③ LA LUCARNE (EXT-22, .sec-b:has(>.drow), styles.js) garde sa hauteur
//    bornée ; ses lignes s'arrêtent sur une ligne entière au lieu d'être
//    tranchées sous l'en-tête, et une ancre qui défile la page (« ▸ Öffnen »,
//    liens) s'arrête sous la barre du haut, pas dessous.
// ============================================================
export const SCROLL_FEIN_VOILE_CSS = `
@media screen and (min-width:1021px){
 /* L'EFFET COCKPIT, DROIT (Chef, 25.12. : « j'aime bien l'effet cockpit … mais celui-ci est faux », « tout est penché »).
    La bande de droite suivait la largeur (5 vw : 95 px à 1900, sur les cartes et leurs chiffres) alors qu'à gauche le menu
    n'en laissait voir que 30 : l'écran penchait à droite. Les deux montants ont maintenant la même ombre, courte, dans la marge :
    elle finit avant la première et la dernière carte. Le haut garde son reflet, le bas reste net. */
 .app-bg::after{--cockpit-seite:36px;box-shadow:
  inset 0 1px 0 var(--kurve-licht),
  inset 0 var(--sp-5) var(--sp-6) calc(var(--sp-5) * -1) var(--kurve-licht),
  inset var(--cockpit-seite) 0 calc(var(--cockpit-seite) * 1.6) calc(var(--cockpit-seite) * -1) var(--kurve-rand),
  inset calc(var(--cockpit-seite) * -1) 0 calc(var(--cockpit-seite) * 1.6) calc(var(--cockpit-seite) * -1) var(--kurve-rand)}
 html{scroll-padding-top:calc(var(--sp-7) + var(--sp-6))}
}
.content .sec-b:empty,.content .sec:not(:has(*)),.content .kf-lt:empty,.content .stk:empty,.content .card:empty,
.content .sec:has(>.sec-b:empty):not(:has(>.sec-h)){display:none}
.content .sec-b:has(>.drow){scroll-snap-type:y proximity;scroll-padding-block:var(--sp-4)}
.content .sec-b>.drow:is(.drow,.drow~*,:has(~.drow)),.content .sec-b>:first-child:is(.drow,.drow~*,:has(~.drow)){scroll-snap-align:start}
/* ---- 03.11.2026 · JOSAN-ASSISTENT · LA PAGE DEFILE DIRECTEMENT ----
   Inhaber : « oui la page doit défiler directement ». Le catalogue était un
   cadre borné (.kat-wrap, ~6 900 px dans 480) contenant 17 listes bornées
   (.kat-liste) : la molette faisait défiler deux niveaux avant la page.
   Ici, plus de cadre dans le cadre : catalogue et listes prennent leur
   hauteur, c'est la page qui défile. */
.content .kat-wrap{max-height:none;overflow:visible}
.content .kat-wrap .kat-liste{max-height:none;overflow:visible;padding-bottom:0;mask-image:none}
/* ---- fin JOSAN-ASSISTENT · LA PAGE DEFILE DIRECTEMENT ---- */
/* 03.11.2026 · BESTÄTIGUNGEN › ENTSCHIEDEN : la liste « n/m · Name » de
   chacun défile dans la hauteur standard des longues listes (EXT-22). */
.ub-personen{display:flex;flex-direction:column;gap:var(--sp-1);max-height:var(--h-lange-liste);overflow-y:auto;overscroll-behavior:auto;padding-right:var(--sp-1);scrollbar-gutter:stable}
/* 04.11.2026 · MITTEILUNGEN › ANFRAGEN (Inhaber, capture : « on doit pouvoir scrollen ici ») :
   la file « wartet seit … » défile dans la hauteur standard des longues listes (EXT-22). */
.mz-schlange .mz-liste{max-height:var(--h-lange-liste);overflow-y:auto;overscroll-behavior:auto;padding-right:var(--sp-1);scrollbar-gutter:stable}
`;
