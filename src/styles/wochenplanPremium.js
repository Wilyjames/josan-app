// ============================================================
//  05.11.2026 · WOCHENPLAN PREMIUM — la vue « Detail » (et « Normal »).
//
//  Auftrag des Inhabers (le propriétaire, capture KW 45, bureau ≈ 1540 px) :
//  « comment peux-tu optimiser ce tableau ? le rendre bien plus premium,
//  hyper méga beau, confortable à la planification ».
//
//  ① LA CASE A SA HAUTEUR NATURELLE. Plus de hauteur fixe ni de défilement
//    dans une case (Wortlaut 469 est levé ici pour Detail et Normal ;
//    Übersicht garde sa vignette fixe). Au bureau, les cases d'une même
//    Spur (Früh, Spät, Nacht) sont ALIGNÉES d'un jour à l'autre : la
//    semaine est une grille, chaque jour une sous-grille (subgrid) qui
//    reprend les rangées de la ligne ; le pied (LN RE LO · 2/3) tombe à la
//    même hauteur sur les sept jours.
//  ② LES PERSONNES D'ABORD. Le rôle (SA, HELFER, SI …) devient une petite
//    étiquette à chasse fixe, alignée en colonne dans la case ; le nom suit,
//    plus grand, en 600, et passe à la ligne au mot au lieu d'être coupé.
//    Une case étroite (1280 px) pose le rôle au-dessus du nom.
//  ③ LE MATÉRIEL EN RETRAIT : une ligne de petites puces muettes, sous un
//    filet, après l'équipe.
//  ④ L'ÉTAT SE LIT D'UN COUP D'ŒIL : un liseré à gauche de la case —
//    rouge = il manque quelqu'un (et la pastille dit combien), ambre =
//    complet, en attente de confirmation, vert = complet et tout confirmé.
//    Le compteur « 2/3 » devient une pastille de même famille.
//  ⑤ LA BARRE DE LA BAUSTELLE ALLÉGÉE : « ＋ Schicht » et Früh/Spät/Nacht/
//    Rund um die Uhr restent visibles (Wortlaut 400) ; ↑ ↓ Soll Zwilling
//    Zeile Baustelle ne paraissent qu'au survol ou au focus de la ligne,
//    sur un écran à pointeur. Au toucher (hover:none) tout reste visible.
//    Rien n'est retiré ; « Zwilling fertig » reste toujours visible.
//  ⑥ LES JOURS : la tête des colonnes est posée exactement sur les cases
//    (même retrait que la semaine d'une ligne) ; HEUTE porte un voile d'or
//    très léger sur toute sa colonne ; un jour sans Schicht est discret
//    (rien qu'un pointillé au survol, « kein Einsatz » en gris).
//
//  Nur Darstellung : aucune logique, aucun markup touché (App.jsx est
//  interdit à ce lot). Jetons seuls : ni hex, ni rgba, ni dégradé, ni
//  marque « important » ; tailles de police par var(--fs-*).
// ============================================================

/** Les densités où la case prend sa hauteur naturelle. */
const D = ".wm:is(.wm-dichte-detail,.wm-dichte-normal)";
/** La case d'une ligne de Baustelle (pas la ligne « ＋ Neue Baustelle »). */
const Z = ".wm-linien .wm-linie:not(.wm-linie-neu)";

export const WOCHENPLAN_PREMIUM_CSS = `
/* ---- 05.11 · WOCHENPLAN PREMIUM ---- */
@media screen{
 /* ① hauteur naturelle, sans défilement interne (Detail, Normal) */
 ${D} ${Z} .wm-zelle{height:auto;min-height:0;max-height:none;overflow:visible}
 ${D} ${Z} .wm-card{height:auto;min-height:0;max-height:none;overflow:visible}
 ${D} ${Z} .wm-crew{flex:0 0 auto;min-height:0;max-height:none;overflow:visible;padding-bottom:var(--sp-1);-webkit-mask-image:none;mask-image:none}
 ${D} ${Z} .wm-mat{flex:0 0 auto;overflow:visible}
 ${D} ${Z} .wm-foot{margin-top:auto}

 /* ② l'équipe : rôle en étiquette alignée, nom lisible et entier */
 ${D} .wm-linien .wm-card{container:wm-karte/inline-size}
 ${D} .wm-linien .wm-crew{display:grid;grid-template-columns:max-content minmax(0,1fr) auto;column-gap:var(--sp-2);row-gap:3px;padding-left:10px;padding-right:var(--sp-2)}
 ${D} .wm-linien .wm-crow{grid-column:1/-1;display:grid;grid-template-columns:subgrid;align-items:baseline;white-space:normal;line-height:1.3}
 ${D} .wm-linien .wm-crow .wm-fn{grid-column:1;justify-self:start;max-width:9ch;padding:1px 5px;border-radius:5px;background:var(--flaeche-tief);color:var(--tx-body);font-size:var(--fs-3xs);font-weight:700;letter-spacing:.04em;line-height:1.35;white-space:nowrap}
 ${D} .wm-linien .wm-crow b{grid-column:2;min-width:0;font-size:var(--fs-sm);font-weight:600;white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:normal;hyphens:manual}
 ${D} .wm-linien .wm-crow .wm-zusatz{grid-column:3;display:inline-flex;gap:2px;align-self:center}
 ${D} .wm-linien .wm-crow.offen .wm-fn{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
 ${D} .wm-linien .wm-crow.offen b{font-weight:600}
 ${D} .wm-linien .wm-crew-leer{padding:var(--sp-1) 10px}
 @container wm-karte (max-width:210px){
  ${D} .wm-linien .wm-crew{display:flex;flex-direction:column;row-gap:3px}
  ${D} .wm-linien .wm-crow{display:block;position:relative;line-height:1.35}
  ${D} .wm-linien .wm-crow:has(>.wm-zusatz){padding-right:18px}
  ${D} .wm-linien .wm-crow .wm-fn{display:inline-block;margin-right:5px;vertical-align:baseline}
  ${D} .wm-linien .wm-crow b{display:inline}
  ${D} .wm-linien .wm-crow .wm-zusatz{position:absolute;right:0;top:1px}
 }
 /* une case étroite (1280 px) : l'heure reste entière, le pied passe à la ligne */
 @container wm-karte (max-width:150px){
  ${D} .wm-linien .wm-k1{flex-wrap:wrap;row-gap:2px}
  ${D} .wm-linien .wm-k1 .wm-zeit{min-width:max-content;overflow:visible;text-overflow:clip}
  ${D} .wm-linien .wm-foot{flex-wrap:wrap;row-gap:3px}
 }

 /* ③ le matériel : une ligne de puces muettes, sous l'équipe */
 ${D} .wm-linien .wm-mat{display:flex;flex-wrap:wrap;gap:3px;margin:2px var(--sp-2) 0;padding:5px 0 var(--sp-1);border-top:1px dashed var(--linie-weich);white-space:normal}
 ${D} .wm-linien .wm-mat>span{display:inline-block;max-width:100%;padding:1px 6px;border-radius:6px;background:var(--flaeche-tief);color:var(--tx-muted);font-size:var(--fs-3xs);line-height:1.45;white-space:normal;overflow-wrap:normal}

 /* ④ l'état d'un coup d'œil : liseré, pastille, compteur */
 .wm .wm-linien .wm-card{--wm-rail:var(--st-warn)}
 .wm .wm-linien .wm-linie .wm-card{box-shadow:inset 3px 0 0 var(--wm-rail),var(--sh-1)}
 .wm .wm-linien .wm-linie .wm-card:hover{box-shadow:inset 3px 0 0 var(--wm-rail),var(--sh-2)}
 .wm .wm-linien .wm-card:has(.wm-conf.done){--wm-rail:var(--st-ok)}
 .wm .wm-linien .wm-card.wm-unvollstaendig{--wm-rail:var(--st-gefahr);border-color:var(--st-gefahr-fl)}
 .wm .wm-linien .wm-card.wm-storniert{--wm-rail:var(--linie-stark)}
 .wm .wm-linien .wm-k1{padding:7px var(--sp-2) 3px 10px}
 .wm .wm-linien .wm-k1 .wm-zeit{font-size:var(--fs-sm);font-weight:800;color:var(--tinte)}
 .wm .wm-linien .wm-marke{margin-left:auto;min-width:20px;height:20px;padding:0 6px;border-radius:var(--r-voll);background:var(--st-gefahr);color:var(--flaeche);font-size:var(--fs-3xs);font-weight:800}
 .wm .wm-linien .wm-bis{margin:0 var(--sp-2) 2px 10px;font-size:var(--fs-3xs);color:var(--tx-muted)}
 .wm .wm-linien .wm-foot{display:flex;align-items:center;gap:var(--sp-1);padding:5px var(--sp-2) 6px 10px;border-top:1px solid var(--linie-weich)}
 .wm .wm-linien .wm-conf{margin-left:auto;padding:1px 7px;border-radius:var(--r-voll);background:var(--st-warn-fl);color:var(--st-warn);font-size:var(--fs-3xs);font-weight:800;font-variant-numeric:tabular-nums;line-height:1.5}
 .wm .wm-linien .wm-conf.done{background:var(--st-ok-fl);color:var(--st-ok)}
 .wm .wm-linien .wm-card.wm-unvollstaendig .wm-conf:not(.done){background:var(--flaeche-tief);color:var(--tx-body)}
 .wm .wm-linien .wm-tick{padding:1px 4px;border-radius:4px}
 .wm .wm-linien .wm-warn{color:var(--st-warn)}

 /* Übersicht : la vignette reste fixe ; l'équipe n'y est plus à moitié
    visible sous le pied (la règle d'origine la cachait déjà, une règle plus
    tardive la remontait en bande coupée). On lit l'heure, l'état, le pied. */
 .wm.wm-dichte-uebersicht .wm-linien .wm-crew,.wm.wm-dichte-uebersicht .wm-linien .wm-crew-leer{display:none}
 /* … et une vignette qui porte « bis Di 05:00 » grandit d'une ligne au lieu de couper son pied */
 .wm.wm-dichte-uebersicht ${Z} .wm-zelle{height:auto;max-height:none}
 .wm.wm-dichte-uebersicht ${Z} .wm-card{height:auto;max-height:none}

 /* ⑥ les jours : un jour vide est discret, l'interruption dite en gris */
 .wm ${Z} .wm-leer{border:1px dashed transparent;background:none}
 .wm ${Z} .wm-leer:hover,.wm ${Z} .wm-leer:focus-within{border-color:var(--linie)}
 .wm ${Z} .wm-leer.wm-luecke{border-color:var(--linie-weich);background:color-mix(in srgb,var(--flaeche-tief) 55%,transparent)}
 .wm ${Z} .wm-leer .wm-luecke-t{font-size:var(--fs-3xs);color:var(--tx-muted);font-style:italic}
}

/* ---- au bureau ---- */
@media screen and (min-width:621px){
 /* ① la semaine en grille : une rangée par Spur, alignée sur les sept jours */
 ${D} .wm-linien .wm-woche{--wm-spuren:1;grid-template-rows:repeat(var(--wm-spuren),auto);align-items:stretch}
 ${D} .wm-linien .wm-woche:has(>.wm-fach>.wm-zelle:nth-child(2)){--wm-spuren:2}
 ${D} .wm-linien .wm-woche:has(>.wm-fach>.wm-zelle:nth-child(3)){--wm-spuren:3}
 ${D} .wm-linien .wm-woche:has(>.wm-fach>.wm-zelle:nth-child(4)){--wm-spuren:4}
 ${D} .wm-linien .wm-woche:has(>.wm-fach>.wm-zelle:nth-child(5)){--wm-spuren:5}
 ${D} .wm-linien .wm-fach{display:grid;grid-row:1/span var(--wm-spuren);grid-template-rows:subgrid;row-gap:var(--wm-abstand)}
 ${D} ${Z} .wm-zelle{min-height:88px}
 ${D} ${Z} .wm-zelle.wm-leer{min-height:44px}

 /* ⑥ la tête des colonnes posée sur les cases : même retrait que la semaine
    d'une ligne (bordure 1 px + marge intérieure sp-3) */
 .wm .wm-linien .wm-kopfzeile{padding-left:calc(var(--sp-3) + 1px);padding-right:calc(var(--sp-3) + 1px)}
 .wm .wm-linien .wm-kopf.today{border-radius:10px 10px 0 0;background:color-mix(in srgb,var(--akzent) 9%,transparent)}
 .wm .wm-linien .wm-kopf.today .wm-today{padding:1px 7px;border-radius:var(--r-voll);background:var(--akzent);color:var(--flaeche);letter-spacing:.1em}
 .wm .wm-linien .wm-fach.today:has(.wm-card){border-radius:12px;background:color-mix(in srgb,var(--akzent) 10%,transparent);box-shadow:0 0 0 4px color-mix(in srgb,var(--akzent) 10%,transparent)}

 /* ⑤ la barre de la Baustelle : l'essentiel visible, le reste au survol */
 .wm .wm-linien .wm-schicht-tuer{box-shadow:none}
 .wm .wm-linien .wm-schicht-tuer>.wm-tuer-kopf{background:var(--tinte);color:var(--flaeche)}
 .wm .wm-linien .wm-schicht-tuer>.wm-tuer-kopf:hover{background:var(--tinte);color:var(--flaeche);opacity:.9}
 .wm .wm-linien .wm-schicht-tuer>button:not(.wm-tuer-kopf){color:var(--tx-body)}
}
@media screen and (min-width:621px) and (hover:hover){
 .wm ${Z} .wm-band-tun>.wm-zl-plus{opacity:0;transition:opacity var(--tr),background var(--tr-fix,120ms),color var(--tr-fix,120ms)}
 .wm ${Z}:hover .wm-band-tun>.wm-zl-plus,.wm ${Z}:focus-within .wm-band-tun>.wm-zl-plus{opacity:1}
 .wm ${Z}:hover .wm-band-tun>.wm-zl-plus:disabled,.wm ${Z}:focus-within .wm-band-tun>.wm-zl-plus:disabled{opacity:.35}
 .wm ${Z} .wm-band-tun>.wm-zl-plus[data-anker="wochenplan.zwilling-fertig"]{opacity:1}
}
/* ---- fin 05.11 · WOCHENPLAN PREMIUM ---- */
`;
