// ============================================================
//  ma-v22-k4 k4-2 · PLAN P2 (07.11.2026) — la CARTE du Plan selon la maquette MA v22.
//
//  Maquette : à gauche une colonne de date (MO / 09, rond sombre pour aujourd'hui),
//  à droite la carte ; Fahrzeug, collègues et Treffpunkt se lisent SANS ouvrir
//  « Details ». Prod : l'en-tête du jour est AU-DESSUS de la carte et ces trois
//  lignes se cachent quand la carte est repliée (`.mc-zu`, maPlanFein.js l.237).
//
//  Rien ne disparaît :
//   · le nom du jour (« MONTAG ») reste dans le DOM, à `font-size:0` — la colonne
//     dit « Mo » ; le marqueur « HEUTE » (dans le même élément) garde sa taille ;
//   · une carte repliée MONTRE en plus le Fahrzeug, les collègues et le Treffpunkt ;
//     « Details ▾ » ouvre toujours le reste (adresse, SAP, matériel, PSA…).
//  Sous 1100 px seulement (au-delà : la grille deux colonnes de maPlanFein).
//  Un jour d'absence (sans carte) garde son en-tête pleine largeur.
//  Feuille injectée par lib/maPlanV22Karte.js : retirer son import dans main.jsx
//  rend la carte de P1.
// ============================================================
export const MA_PLAN_V22_KARTE_CSS = `
@media (max-width:1099px){
 .maapp .macontent .mpl-haupt .mdays>.mday:has(>.mcard){display:grid;grid-template-columns:52px minmax(0,1fr);column-gap:var(--sp-3);row-gap:var(--sp-3);align-items:start}
 .maapp .macontent .mpl-haupt .mdays>.mday:has(>.mcard)>.mday-h{grid-column:1;grid-row:1;flex-direction:column;align-items:center;gap:var(--sp-2);min-height:0}
 .maapp .macontent .mpl-haupt .mdays>.mday:has(>.mcard)>.mday-h::after{content:none}
 .maapp .macontent .mpl-haupt .mdays>.mday:has(>.mcard)>.mday-h .mday-name{font-size:0;min-height:0;gap:0;display:flex;flex-direction:column;align-items:center}
 .maapp .macontent .mpl-haupt .mdays>.mday:has(>.mcard)>.mday-h .mday-name .today-dot{font-size:var(--fs-3xs)}
 .maapp .macontent .mpl-haupt .mdays>.mday:has(>.mcard)>.mday-h>.wchip{max-width:100%;overflow-wrap:anywhere;text-align:center}
 .maapp .macontent .mpl-haupt .mdays>.mday:has(>.mcard)>.mcard{grid-column:2}
 .maapp .macontent .mpl-haupt .mdays>.mday>.mcard~:not(.mday-h,.mcard),.maapp .macontent .mpl-haupt .mdays>.mday>:not(.mday-h,.mcard):has(~.mcard){grid-column:2}

 /* Repliée : Fahrzeug, collègues et Treffpunkt restent visibles (« Details » ouvre le reste). */
 .maapp .macontent .mpl-haupt .mday .mcard.mc-zu>:is(.mc-kollegen,.tp-zeile){display:flex}
 .maapp .macontent .mpl-haupt .mday .mcard.mc-zu>.mc-fahrzeug{display:block}
 .maapp .macontent .mpl-haupt .mday .mcard.mc-zu>.mc-kollegen{display:block}
 .maapp .macontent .mpl-haupt .mday .mcard.mc-zu>.mc-fahrzeug.keins{display:none}
 .maapp .macontent .mpl-haupt .mday .mcard.mc-zu>.mc-fahrzeug{align-self:flex-start;margin:var(--sp-2) 0 0;padding:var(--sp-1) var(--sp-3);border-radius:var(--r-m);
  background:color-mix(in srgb,var(--st-info,var(--akzent)) 12%,var(--flaeche));color:var(--tinte);font-size:var(--t-klein);max-width:100%;overflow-wrap:anywhere}
 .maapp .macontent .mpl-haupt .mday .mcard.mc-zu>.mc-kollegen{margin:var(--sp-2) 0 0;font-size:var(--t-klein);color:var(--tx-body);overflow-wrap:anywhere}
 .maapp .macontent .mpl-haupt .mday .mcard.mc-zu>.tp-zeile{margin:var(--sp-2) 0 0;font-size:var(--t-klein);color:var(--tx-body);flex-wrap:wrap;gap:var(--sp-1) var(--sp-2);align-items:center;overflow-wrap:anywhere}

 /* Die Karte ist durch die Datumsspalte schmaler : die drei Antworten (Bestätigen / Noch unsicher / Ablehnen)
    brechen um statt sich zu überdecken. */
 .maapp .macontent .mpl-haupt .mdays>.mday:has(>.mcard)>.mcard .bst-row{grid-template-columns:repeat(auto-fit,minmax(min(100%,92px),1fr))}
 .maapp .macontent .mpl-haupt .mdays>.mday:has(>.mcard)>.mcard .bst-row>:is(.bst-pill,.bst-ok,.bst-later,.bst-nein){white-space:normal;text-align:center;line-height:var(--lh-eng);padding-inline:var(--sp-2);overflow-wrap:anywhere}
}
@media (max-width:479px){
 .maapp .macontent .mpl-haupt .mdays>.mday:has(>.mcard){grid-template-columns:minmax(0,1fr);row-gap:var(--sp-2)}
 .maapp .macontent .mpl-haupt .mdays>.mday:has(>.mcard)>.mday-h{grid-column:1;flex-direction:row;align-items:center;justify-content:flex-start;gap:var(--sp-2)}
 .maapp .macontent .mpl-haupt .mdays>.mday:has(>.mcard)>.mday-h .mday-name{font-size:var(--t-klein);flex-direction:row;gap:var(--sp-2)}
 .maapp .macontent .mpl-haupt .mdays>.mday:has(>.mcard)>.mday-h>.wchip{text-align:left}
 .maapp .macontent .mpl-haupt .mdays>.mday:has(>.mcard)>.mcard,.maapp .macontent .mpl-haupt .mdays>.mday>.mcard~:not(.mday-h,.mcard),.maapp .macontent .mpl-haupt .mdays>.mday>:not(.mday-h,.mcard):has(~.mcard){grid-column:1}
}
@media (max-width:1099px){
 .maapp .macontent:has(>.ma-week){padding-bottom:calc(var(--sp-8,64px) + 72px)}
 .maapp .macontent .mpl-haupt .mcard .mc-t{flex-wrap:wrap;gap:var(--sp-1) var(--sp-2)}
 .maapp .macontent .mpl-haupt .mcard .mc-t>b{flex:1 1 9ch;min-width:0;overflow-wrap:anywhere}
}

/* P3 · « 🕒 Uhrzeit geändert … Verstanden » : ein Hinweis, keine Warnung — blau wie in der Maquette (« Geändert — bitte
   neu bestätigen » bleibt das bernsteinfarbene Band). Inhalt und Knopf (Verstanden) unverändert. */
.maapp .macontent .mpl-haupt .mcard .bst-band[data-anker="bestaetigung.uhrzeit-geaendert"]{background:color-mix(in srgb,var(--st-info,var(--akzent)) 12%,var(--flaeche));
 border:1px solid color-mix(in srgb,var(--st-info,var(--akzent)) 30%,var(--linie-weich));border-radius:var(--r-m);color:var(--tinte);padding:var(--sp-3);gap:var(--sp-1) var(--sp-3)}
.maapp .macontent .mpl-haupt .mcard .bst-band[data-anker="bestaetigung.uhrzeit-geaendert"]>b{color:var(--tinte)}
.maapp .macontent .mpl-haupt .mcard .bst-band[data-anker="bestaetigung.uhrzeit-geaendert"] .bst-diff{overflow-wrap:anywhere}
`;
