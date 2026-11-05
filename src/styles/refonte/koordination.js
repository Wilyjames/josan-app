// REFONTE 2026-11 — Ressort Koordination (planches 05-11).
// Aspect seulement : sélecteurs bornés au domaine (sauf basis), aucun texte, aucune ancre retirée.
//
// Racines (une classe AJOUTÉE sur l'élément racine de chaque écran, rien de retiré) :
//   .ko-schirm         toutes les vues du Ressort (TeamleiterBereich, GfCockpit)
//   .ko-lage           Koordination (KoordCockpit)          planche 05
//   .ko-aufgaben       Alle Aufgaben (AlleAufgaben)         planche 06
//   .ko-ziele          Ziele (ZieleTab)                     planche 07
//   .ko-ueberwachung   Überwachung (UeberwachungTab)        planche 08
//   .ko-gfcockpit      GF-Cockpit (ZahlenCockpit)           planche 09
//   .ko-berichte       Berichte (BerichteTab + lecteur)     planche 10
//   .aufg              Meine Aufgaben (AufgabePanel, racine existante, propre à l'écran) planche 11
//   .aufg ~ .kf-lt     Meine Aufgaben, le dépliant TodoEcke rendu juste après le panneau
//
// Langue du canvas v32 : cartes blanches à grand rayon (20 px), en-têtes de
// carte plats sur filet doux, tuiles de chiffres (sourcil en capitales, chiffre
// fort), pastilles rondes sans capitales, notes en pointillés, tables à
// en-tête pâle. Couleurs : UNIQUEMENT les jetons sémantiques de la maison
// (--flaeche, --linie, --st-*, --akzent*, --tx-*), qui suivent le thème sombre.
// Tailles de texte : l'échelle --fs-* de la maison (aucune taille brute).
export const REFONTE_KOORDINATION_CSS = `
/* ---- 1 · LE CADRE : les sections empilées, sans double marge ---- */
.ko-schirm{display:flex;flex-direction:column;gap:var(--sp-4);min-width:0}
.ko-schirm>.sec,.ko-schirm>section.sec{margin-bottom:0}

/* ---- 2 · LA CARTE (canvas .card) ---- */
.ko-schirm .sec{background:var(--flaeche);border:1px solid var(--linie);
 border-radius:var(--r-l);box-shadow:var(--sh-2)}
.ko-schirm .sec:hover{box-shadow:var(--sh-2)}
/* l'en-tête de carte (canvas .sech) : plat, filet doux, pas de liseré d'or */
.ko-schirm .sec>.sec-h{background:var(--flaeche);border-bottom:1px solid var(--linie-weich);
 min-height:52px;column-gap:var(--sp-2)}
.ko-schirm .sec>.sec-h::after{content:none}
.ko-schirm .sec>.sec-h>.sec-n{color:var(--akzent-tx);background:transparent;
 padding:14px 0 14px 18px;font-size:var(--fs-lg)}
.ko-schirm .sec>.sec-h>.sec-t{color:var(--tinte);font-size:var(--fs-md);font-weight:700;
 letter-spacing:.04em;padding:14px 10px 14px 6px;line-height:1.3}
.ko-schirm .sec>.sec-h>.kf-chip{margin:0 0 0 2px}
.ko-schirm .sec>.sec-b{padding:16px 18px}

/* ---- 3 · LA NOTE (canvas .note) : l'explication, en pointillés ---- */
.ko-schirm .hint{background:transparent;border:1px dashed var(--linie-stark);border-radius:12px;
 color:var(--tx-muted);font-size:var(--fs-sm);line-height:1.5;padding:12px 14px}
.ko-schirm .hint.orange{border-style:solid;border-color:var(--st-warn);
 background:var(--st-warn-fl);color:var(--st-warn)}

/* ---- 4 · LA PASTILLE (canvas .chip) : ronde, sans capitales ---- */
.ko-schirm .kf-chip{border-radius:var(--r-voll);padding:3px 10px;font-size:var(--fs-sm);
 font-weight:600;letter-spacing:0;text-transform:none;line-height:1.5}
.ko-schirm .kf-chip.gruen{background:var(--st-ok-fl);color:var(--st-ok)}
.ko-schirm .kf-chip.orange{background:var(--st-warn-fl);color:var(--st-warn)}
.ko-schirm .kf-chip.rot{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
.ko-schirm .kf-chip.blau{background:var(--st-info-fl);color:var(--st-info)}
.ko-schirm .kf-chip.grau{background:var(--st-neutral-fl);color:var(--tx-muted)}

/* ---- 5 · LA LIGNE (canvas .drow / carte du tableau) : liseré de statut à gauche ---- */
.ko-schirm .kf-liste{gap:10px}
.ko-schirm .kf-item{background:var(--flaeche);border:1px solid var(--linie);
 border-left:3px solid var(--linie-stark);border-radius:14px;padding:12px 16px;
 box-shadow:var(--sh-1);gap:5px}
.ko-schirm .kf-item.gruen{border-left-color:var(--st-ok)}
.ko-schirm .kf-item.orange{border-left-color:var(--st-warn)}
.ko-schirm .kf-item.rot{border-left-color:var(--st-gefahr)}
.ko-schirm .kf-item.blau{border-left-color:var(--st-info)}
.ko-schirm .kf-item.klickbar:hover{border-color:var(--linie-stark);box-shadow:var(--sh-2)}
.ko-schirm .kf-item-t{color:var(--tinte);font-weight:700;line-height:1.3}
.ko-schirm .kf-item-z,.ko-schirm .kf-item-g{color:var(--tx-muted);font-size:var(--fs-sm)}

/* ---- 6 · LES TUILES DE CHIFFRES (canvas .kpi) ---- */
.ko-schirm .koo-betraege{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:14px}
.ko-schirm .koo-betraege .kf-lt-b,.ko-schirm .koo-betraege .kf-lt-b.frei{min-width:0;
 background:var(--flaeche);border:1px solid var(--linie);border-radius:16px;
 padding:16px 18px;gap:6px}
.ko-schirm .koo-betraege .lbl{font-size:var(--fs-xs);font-weight:600;letter-spacing:.09em;
 text-transform:uppercase;color:var(--tx-muted)}
.ko-schirm .koo-betraege b{font-size:var(--fs-4xl);font-weight:700;letter-spacing:-.025em;
 line-height:1.05;color:var(--tinte);overflow-wrap:anywhere}
.ko-schirm .koo-zahl.neg,.ko-schirm .koo-neg{color:var(--st-gefahr)}
.ko-schirm .koo-zahl.pos{color:var(--st-ok)}
.ko-schirm .koo-wartet{color:var(--st-warn)}
.ko-schirm .kpi{background:var(--flaeche);border:1px solid var(--linie);border-radius:16px;
 padding:16px 18px;box-shadow:none}
.ko-schirm .kpi:hover{box-shadow:var(--sh-2)}
.ko-schirm .kpi .kl{margin:0 0 6px;font-size:var(--fs-xs);font-weight:600;letter-spacing:.09em;
 color:var(--tx-muted)}
.ko-schirm .kpi .kv{font-size:var(--fs-4xl);font-weight:700;letter-spacing:-.025em;
 line-height:1.05;color:var(--tinte)}
.ko-schirm .kpi .ka{width:3px}
.ko-schirm .kpi.taa-kpi-an{border-color:var(--akzent);box-shadow:0 0 0 1px var(--akzent)}

/* ---- 7 · LES BANDEAUX D'ÉTAT ---- */
.ko-schirm .warnrow{border-radius:12px;border-left-width:3px}
.ko-schirm .koo-warn{background:var(--st-warn-fl);border-left-color:var(--st-warn);color:var(--st-warn)}
.ko-schirm .okrow{background:var(--st-ok-fl);border-left:3px solid var(--st-ok);color:var(--st-ok);
 border-radius:12px;padding:12px 14px}

/* ---- 8 · LE SÉLECTEUR DE VUE (canvas .seg) ---- */
.ko-schirm .td-seg{padding:3px;gap:2px;border:1px solid var(--linie);border-radius:10px;
 background:var(--flaeche-tief)}
.ko-schirm .td-seg button{background:transparent;border-radius:8px;color:var(--tx-muted);
 font-weight:600}
.ko-schirm .td-seg button.on{background:var(--flaeche);color:var(--tinte);box-shadow:var(--sh-1)}

/* ---- 9 · LA TABLE (canvas .tbl) — au bureau seulement : sous 620 px la
        table de la maison devient des cartes, et on n'y touche pas ---- */
@media (min-width:621px){
 .ko-schirm .tbl th{background:var(--flaeche-tief);color:var(--tx-muted);font-size:var(--fs-xs);
  font-weight:600;letter-spacing:.07em;text-transform:uppercase;padding:10px 12px;
  border-bottom:1px solid var(--linie)}
 .ko-schirm .tbl td{padding:10px 12px;border-bottom:1px solid var(--linie-weich);vertical-align:middle}
 .ko-schirm .table-scroll{border:1px solid var(--linie);border-radius:14px}
}

/* ---- 10 · KOORDINATION (05) : le radar et les rapports en lignes de carte ---- */
.ko-lage .esk-liste .kf-item-h{gap:var(--sp-2)}
.ko-lage .koo-block{margin-top:14px}

/* ---- 11 · ALLE AUFGABEN (06) : filtres au calme, groupes par Abteilung ---- */
.ko-aufgaben .taa-kpis{gap:14px}
.ko-aufgaben .taa-filter{padding:12px 14px;border:1px solid var(--linie-weich);border-radius:14px;
 background:var(--flaeche-tief)}
.ko-aufgaben .taa-f>.lbl{font-size:var(--fs-xs);font-weight:600;letter-spacing:.06em;
 text-transform:uppercase;color:var(--tx-muted)}
.ko-aufgaben .taa-gruppe .taa-zeile{border-radius:12px}
.ko-aufgaben .taa-t{color:var(--tinte)}

/* ---- 12 · ZIELE (07) : la consigne en note, les Ziele en lignes ---- */
.ko-ziele .koo-form{border-radius:16px;background:var(--flaeche-tief)}

/* ---- 13 · ÜBERWACHUNG (08) ---- */
.ko-ueberwachung .esk-liste .kf-item-h{gap:var(--sp-2)}

/* ---- 14 · GF-COCKPIT (09) : les tuiles des Abteilungen comme des KPI ---- */
.ko-gfcockpit .gf-kacheln{gap:14px}
.ko-gfcockpit .gf-kacheln>.kf-item{border-radius:16px;padding:16px 18px;box-shadow:none}
.ko-gfcockpit .gf-kacheln>.kf-item.klickbar:hover{box-shadow:var(--sh-2)}
.ko-gfcockpit .gf-kachel-haupt{color:var(--tinte);font-weight:700;letter-spacing:-.025em}
.ko-gfcockpit .koo-digest{border-radius:16px;border-left-width:3px}

/* ---- 15 · BERICHTE (10) : le lecteur comme la carte du rapport ---- */
.ko-berichte .blr.card{border:1px solid var(--linie);border-radius:var(--r-l);box-shadow:var(--sh-2)}
.ko-berichte .blr-etikett{font-size:var(--fs-xs);font-weight:600;letter-spacing:.09em;
 text-transform:uppercase;color:var(--tx-muted)}

/* ---- 16 · MEINE AUFGABEN (11) : le panneau (racine .aufg, propre à l'écran)
        et le dépliant qui le suit dans la même vue ---- */
.aufg .aufg-detail.card{border:1px solid var(--linie);border-radius:var(--r-l);box-shadow:var(--sh-2)}
.aufg .aufg-kopf h2{font-size:var(--fs-3xl);font-weight:700;letter-spacing:-.02em;line-height:1.15;color:var(--tinte)}
.aufg .aufg-z{border-radius:14px}
.aufg ~ .kf-lt{gap:var(--sp-4)}
.aufg ~ .kf-lt>.sec{margin-bottom:0;background:var(--flaeche);border:1px solid var(--linie);
 border-radius:var(--r-l);box-shadow:var(--sh-2)}
.aufg ~ .kf-lt>.sec>.sec-h{background:var(--flaeche);border-bottom:1px solid var(--linie-weich);min-height:52px}
.aufg ~ .kf-lt>.sec>.sec-h::after{content:none}
.aufg ~ .kf-lt>.sec>.sec-h>.sec-n{color:var(--akzent-tx);padding:14px 0 14px 18px;font-size:var(--fs-lg)}
.aufg ~ .kf-lt>.sec>.sec-h>.sec-t{color:var(--tinte);font-size:var(--fs-md);font-weight:700;
 letter-spacing:.04em;padding:14px 10px 14px 6px;line-height:1.3}
.aufg ~ .kf-lt>.sec>.sec-b{padding:16px 18px}
.aufg ~ .kf-lt .hint{background:transparent;border:1px dashed var(--linie-stark);border-radius:12px;
 color:var(--tx-muted);font-size:var(--fs-sm);padding:12px 14px}
.aufg ~ .kf-lt .kf-chip{border-radius:var(--r-voll);padding:3px 10px;font-size:var(--fs-sm);
 font-weight:600;letter-spacing:0;text-transform:none}
.aufg ~ .kf-lt .kf-item{background:var(--flaeche);border:1px solid var(--linie);
 border-left:3px solid var(--linie-stark);border-radius:14px;padding:12px 16px;box-shadow:var(--sh-1)}
.aufg ~ .kf-lt .kf-item.gruen{border-left-color:var(--st-ok)}
.aufg ~ .kf-lt .kf-item.orange{border-left-color:var(--st-warn)}
.aufg ~ .kf-lt .kf-item.rot{border-left-color:var(--st-gefahr)}
.aufg ~ .kf-lt .kf-item.blau{border-left-color:var(--st-info)}
.aufg ~ .kf-lt .kf-item-t{color:var(--tinte);font-weight:700}

/* ---- 17 · TÉLÉPHONE : les retraits se resserrent, rien ne déborde ---- */
@media (max-width:620px){
 .ko-schirm{gap:var(--sp-3)}
 .ko-schirm .sec>.sec-b,.aufg ~ .kf-lt>.sec>.sec-b{padding:14px}
 .ko-schirm .sec>.sec-h>.sec-n,.aufg ~ .kf-lt>.sec>.sec-h>.sec-n{padding:12px 0 12px 14px}
 .ko-schirm .sec>.sec-h>.sec-t,.aufg ~ .kf-lt>.sec>.sec-h>.sec-t{padding:12px 8px 12px 6px}
 .ko-schirm .koo-betraege{gap:10px}
 .ko-schirm .koo-betraege .kf-lt-b,.ko-schirm .koo-betraege .kf-lt-b.frei{padding:12px 14px}
 .ko-schirm .koo-betraege b,.ko-schirm .kpi .kv{font-size:var(--fs-3xl)}
 .ko-schirm .kpi{padding:12px 14px}
 .ko-schirm .kf-item,.aufg ~ .kf-lt .kf-item{padding:12px}
 .ko-aufgaben .taa-filter{padding:10px}
 .aufg .aufg-kopf h2{font-size:var(--fs-2xl)}
}
`;
