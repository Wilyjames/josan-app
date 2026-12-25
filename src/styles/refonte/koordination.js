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
// Tailles de texte : les px EXACTS des planches 05-11 (Proprietaire, 05.11, « px exacts partout »). Au téléphone,
// le chiffre des tuiles prend la taille des planches 75-83 (.m-kpi b, 22 px) ; le titre de page garde celle du bureau.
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
 min-height:52px;column-gap:var(--sp-2);letter-spacing:0}
.ko-schirm .sec>.sec-h::after{content:none}
.ko-schirm .sec>.sec-h>.sec-n{color:var(--akzent-tx);background:transparent;
 padding:14px 0 14px 18px;font-size:16px}
/* l'en-tête sans pictogramme (« + » de Ziele) garde la même colonne que ceux qui en ont un :
   le titre commence au même x d'une carte à l'autre */
.ko-schirm .sec>.sec-h>.sec-n:not(:has(>.sec-ic)),.aufg ~ .kf-lt>.sec>.sec-h>.sec-n:not(:has(>.sec-ic)){
 display:inline-flex;align-items:center;justify-content:center;min-width:54px;flex:0 0 auto}
.ko-schirm .sec>.sec-h>.sec-t{color:var(--tinte);padding:14px 10px 14px 6px;line-height:1.3;min-width:0}
.ko-schirm .sec>.sec-h>.kf-chip{margin:0 0 0 2px}
.ko-schirm .sec>.sec-b{padding:16px 18px}

/* ---- 3 · LA NOTE (canvas .note) : l'explication, en pointillés ---- */
.ko-schirm .hint{background:transparent;border:1px dashed var(--linie-stark);border-radius:12px;
 color:var(--tx-muted);font-size:12.5px;line-height:1.5;padding:12px 14px}
.ko-schirm .hint.orange{border-style:solid;border-color:var(--st-warn);
 background:var(--st-warn-fl);color:var(--st-warn)}

/* ---- 4 · LA PASTILLE (canvas .chip) : ronde, sans capitales ---- */
.ko-schirm .kf-chip{border-radius:var(--r-voll);padding:3px 10px;font-size:12px;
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
.ko-schirm .kf-item-z,.ko-schirm .kf-item-g{color:var(--tx-muted);font-size:12px}

/* ---- 6 · LES TUILES DE CHIFFRES (canvas .kpi) ---- */
.ko-schirm .koo-betraege,.aufg ~ .kf-lt .kf-lt-betraege{display:flex;flex-wrap:wrap;gap:14px}
.ko-schirm .koo-betraege>.kf-lt-b,.aufg ~ .kf-lt .kf-lt-betraege>.kf-lt-b{flex:1 1 220px;min-width:min(100%,140px);margin:0;
 background:var(--flaeche);border:1px solid var(--linie);border-radius:16px;
 padding:16px 18px;gap:6px;font-style:normal}
.ko-schirm .koo-betraege .lbl,.aufg ~ .kf-lt .kf-lt-betraege .lbl{margin:0;font-size:11.5px;font-weight:600;letter-spacing:.09em;
 text-transform:uppercase;color:var(--tx-muted);font-style:normal}
.ko-schirm .koo-betraege b,.aufg ~ .kf-lt .kf-lt-betraege b{font-size:28px;font-weight:700;letter-spacing:-.025em;
 line-height:1.05;color:var(--tinte);font-style:normal;overflow-wrap:break-word}
/* les tuiles DANS une ligne (Überwachung, Kraftstoff : Vorschlag/Gesendet/Differenz) : le sourcil de la planche, pas du 900 */
.ko-schirm .kf-lt-betraege>.kf-lt-b.frei{margin-left:0;font-style:normal}
.ko-schirm .kf-lt-betraege .kf-k{font-size:11.5px;font-weight:600;letter-spacing:.09em;color:var(--tx-muted);font-style:normal}
.ko-schirm .kf-lt-betraege>.kf-lt-b>b{font-weight:700;font-style:normal}
.ko-schirm .koo-zahl.neg,.ko-schirm .koo-neg{color:var(--st-gefahr)}
.ko-schirm .koo-zahl.pos{color:var(--st-ok)}
.ko-schirm .koo-wartet{color:var(--st-warn)}
.ko-schirm .kpi{background:var(--flaeche);border:1px solid var(--linie);border-radius:16px;
 padding:16px 18px;box-shadow:none}
.ko-schirm .kpi:hover{box-shadow:var(--sh-2)}
.ko-schirm .kpi .kl{margin:0 0 6px;font-size:11.5px;font-weight:600;letter-spacing:.09em;
 color:var(--tx-muted)}
.ko-schirm .kpi .kv{font-size:28px;font-weight:700;letter-spacing:-.025em;
 line-height:1.05;color:var(--tinte)}
.ko-schirm .kpi .ka{width:3px}
.ko-schirm .kpi.taa-kpi-an{border-color:var(--akzent);box-shadow:0 0 0 1px var(--akzent)}

/* ---- 6b · LIBELLÉS ET CHAMPS : le libellé d'un champ est le sourcil de la planche (.ey),
        posé au-dessus du champ ; le champ a le rayon de 10 px du canvas ---- */
.shell :is(.ko-schirm,.aufg,.aufg ~ .kf-lt) .lbl{font-size:11.5px;font-weight:600;letter-spacing:.09em;
 text-transform:uppercase;color:var(--tx-muted);line-height:1.3}
.shell :is(.ko-schirm,.aufg,.aufg ~ .kf-lt) label.lbl:has(>.inp,>input,>select,>textarea,>.jw){display:flex;flex-direction:column;gap:6px;margin:0;min-width:0}
.shell :is(.ko-schirm,.aufg,.aufg ~ .kf-lt) :is(.inp:not(.jw),.jw-knopf){border-radius:10px}
/* au bureau, la liste déroulante (44 px) et le champ texte (38 px, basis.js) d'une même rangée de filtre ont la même hauteur */
@media(min-width:1021px){.shell :is(.ko-schirm,.aufg,.aufg ~ .kf-lt) .jw-knopf{min-height:38px;font-size:13.5px}}
/* Berichte : Status, Abteilung, Sortierung, Suche sur une rangée de filtre (comme Alle Aufgaben) */
.ko-berichte .koo-wrap:has(>label.lbl){display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));
 gap:12px 14px;align-items:end;padding:12px 14px;margin-bottom:14px;border:1px solid var(--linie-weich);border-radius:14px;background:var(--flaeche-tief)}
.ko-berichte .koo-wrap>:not(label):is(label.lbl~*,:has(~label.lbl)){grid-column:1/-1;justify-self:start}

/* le mois du calendrier (Meine/Alle Aufgaben) : 45505F sur le bleu nuit, contraste 2:1 — l'ivoire de la nuit (jeton de la maison, même dans les deux thèmes) */
:is(.ko-schirm,.aufg ~ .kf-lt) .td-cal-h b{color:var(--nacht-elfenbein)}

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
 .ko-schirm .tbl th{background:var(--flaeche-tief);color:var(--tx-muted);font-size:11px;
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
.ko-aufgaben .taa-f>.lbl{font-size:11.5px;font-weight:600;letter-spacing:.06em;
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
.ko-berichte .blr-etikett{font-size:11.5px;font-weight:600;letter-spacing:.09em;
 text-transform:uppercase;color:var(--tx-muted)}

/* ---- 16 · MEINE AUFGABEN (11) : le panneau (racine .aufg, propre à l'écran)
        et le dépliant qui le suit dans la même vue ---- */
.aufg .aufg-detail.card{border:1px solid var(--linie);border-radius:var(--r-l);box-shadow:var(--sh-2)}
.aufg .aufg-kopf h2{font-size:24px;font-weight:700;letter-spacing:-.02em;line-height:1.15;color:var(--tinte)}
.aufg .aufg-z{border-radius:14px}
.aufg ~ .kf-lt{gap:var(--sp-4)}
.aufg ~ .kf-lt>.sec{margin-bottom:0;background:var(--flaeche);border:1px solid var(--linie);
 border-radius:var(--r-l);box-shadow:var(--sh-2)}
.aufg ~ .kf-lt>.sec>.sec-h{background:var(--flaeche);border-bottom:1px solid var(--linie-weich);min-height:52px;letter-spacing:0}
.aufg ~ .kf-lt>.sec>.sec-h::after{content:none}
.aufg ~ .kf-lt>.sec>.sec-h>.sec-n{color:var(--akzent-tx);padding:14px 0 14px 18px;font-size:16px}
.aufg ~ .kf-lt>.sec>.sec-h>.sec-t{color:var(--tinte);padding:14px 10px 14px 6px;line-height:1.3;min-width:0}
.aufg ~ .kf-lt>.sec>.sec-b{padding:16px 18px}
.aufg ~ .kf-lt .hint{background:transparent;border:1px dashed var(--linie-stark);border-radius:12px;
 color:var(--tx-muted);font-size:12.5px;padding:12px 14px}
.aufg ~ .kf-lt .kf-chip{border-radius:var(--r-voll);padding:3px 10px;font-size:12px;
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
 .ko-schirm .sec>.sec-h>.sec-t,.aufg ~ .kf-lt>.sec>.sec-h>.sec-t{padding:12px 8px 12px 6px;box-sizing:border-box;flex:1 1 calc(100% - 64px)}
 .ko-schirm .koo-betraege{gap:10px}
 .ko-schirm .koo-betraege .kf-lt-b,.ko-schirm .koo-betraege .kf-lt-b.frei{padding:12px 14px}
 .ko-schirm .koo-betraege>.kf-lt-b,.aufg ~ .kf-lt .kf-lt-betraege>.kf-lt-b{flex-basis:140px;padding:12px 14px}
 .ko-schirm .koo-betraege b,.ko-schirm .kpi .kv,.aufg ~ .kf-lt .kf-lt-betraege b{font-size:22px}
 .ko-schirm .kpi{padding:12px 14px}
 .ko-schirm .kf-item,.aufg ~ .kf-lt .kf-item{padding:12px}
 .ko-aufgaben .taa-filter{padding:10px}
 .aufg .aufg-kopf h2{font-size:24px}
}
/* == ANKER-css-seite-koordination == Koordination (Lage heute), Überwachung, Zahlen-Cockpit, Aufgaben : les
   chiffres en une bande à filets au lieu de tuiles séparées (la première peinte en beige). Le filet entre deux
   cases est le fond du cadre vu à travers un interstice de 1 px : il reste juste quand la bande passe à la
   ligne. Une tuile choisie (.taa-kpi-an) garde son anneau d or, à l intérieur. Überwachung : Vorschlag,
   Gesendet, Differenz de chaque ligne sont la même bande. */
.shell .ko-schirm .kf-lt-betraege,.shell .aufg ~ .kf-lt .kf-lt-betraege{display:flex;flex-wrap:wrap;gap:1px;padding:0;border:1px solid var(--linie);border-radius:16px;background:var(--linie-weich);overflow:hidden;box-shadow:none}
.shell .ko-schirm .kf-lt-betraege>.kf-lt-b,.shell .ko-schirm .kf-lt-betraege>.kf-lt-b.frei,.shell .aufg ~ .kf-lt .kf-lt-betraege>.kf-lt-b{flex:1 1 180px;min-width:0;margin:0;border:0;border-radius:0;background:var(--flaeche);box-shadow:none}
.shell .ko-schirm .kpis{display:flex;flex-wrap:wrap;gap:1px;padding:0;border:1px solid var(--linie);border-radius:16px;background:var(--linie-weich);overflow:hidden;box-shadow:none}
.shell .ko-schirm .kpis>.kpi{flex:1 1 180px;min-width:0;margin:0;border:0;border-radius:0;background:var(--flaeche);box-shadow:none}
.shell .ko-schirm .kpis>.kpi:hover{box-shadow:none;background:var(--flaeche-tief)}
.shell .ko-schirm .kpis>.kpi.taa-kpi-an{box-shadow:inset 0 0 0 2px var(--akzent)}
@media (max-width:640px){
 .shell .ko-schirm .kf-lt-betraege>.kf-lt-b,.shell .ko-schirm .kpis>.kpi,.shell .aufg ~ .kf-lt .kf-lt-betraege>.kf-lt-b{flex-basis:calc(50% - 1px)}
}
/* CSS-TELEFON 23.12 : « ‹ Zeitraum › » ne se sépare plus à la ligne ; les quatre gestes de la Steuerung en deux colonnes égales */
.shell .content .aufg-z-meta svg{display:inline-block;vertical-align:-.15em;margin-right:.25rem}
@media (max-width:620px){
 .shell [data-anker="kostenblick-abteilung"] .row>.seg{flex:1 1 100%}
 .shell [data-anker="kostenblick-abteilung"] .row>b{flex:1 1 0;min-width:0;text-align:center;font-size:var(--fs-sm)}
 .shell [data-anker="kostenblick-abteilung"] .row>.btn-ghost{flex:none}
 .shell .content .gf-leiste-gesten{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem;margin-top:.75rem}
 .shell .content .gf-leiste-gesten>.btn{width:100%;margin:0;padding-inline:.5rem;justify-content:center;text-align:center;white-space:normal}
}
/* ---- fin ANKER-css-seite-koordination ---- */
/* 23.12 · CSS-BUERO : la bande du Zwilling (posée dessous par order) et la carte « Meine Aufgaben » collaient à ce qui précède ;
   le repère de lieu et le nom du service se lisent sur une ligne ; une note ne colle plus au bouton ni au cadre qui suit. */
@media (min-width:621px){
 .content>.ko-schirm,.content>.aufg,:has(>.ko-schirm)>.ko-schirm{margin-bottom:var(--sp-4)}
 .ko-schirm .sec-b>.hint+div,[data-anker="todo.erinnerungen"] .sec-b>.hint+*{margin-top:10px}
}
.aufg :is(.aufg-z-meta,.aufg-d-fakten) .td-ic{display:inline-flex;vertical-align:-.15em;margin-right:4px}
/* 25.12 · FONCTIONS-1 : au téléphone les six gestes collés en bas couvraient la moitié de la tâche ; ils suivent maintenant la tâche, deux par ligne, et les faits aussi. */
@media (max-width:620px){
 .aufg .aufg-detail .aufg-d-befehle{position:static;z-index:auto;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;background:none}
 .aufg .aufg-detail .aufg-d-befehle>:not(button){grid-column:1/-1}
 .aufg .aufg-detail .aufg-d-fakten{grid-template-columns:repeat(2,minmax(0,1fr))}
}
/* 23.12 · CSS-BUERO : « Digitaler Zwilling », dix tuiles sur une ligne : « Entscheidungen » sortait de la sienne à 1440 ; chaque tuile garde au moins son mot. (tagesbericht.js est gardé à l'octet.) */
@media (min-width:1180px){
 :root:has(.tb-modul[data-design][data-anker="tagesbericht.team"]) .shell .content .zentrale.zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-glieder{grid-template-columns:repeat(10,minmax(min-content,1fr))}
}
/* 23.12 · CSS-BUERO lot 5. Zahlen-Cockpit : l'année au milieu de sa bande, la bande centrée dans l'en-tête, « nicht gemessen » sur une ligne ;
   la carte Steuerung (posée sous plusieurs écrans) : les boutons décollés de la liste. */
.gf-periode>.tnum{align-self:center}
@media(min-width:641px){
.sec-h>.gf-periode{margin-bottom:0}
[data-anker="koordination.gf.periode"]~.kf-chip,.kf-item-h>.grow+.kf-chip{flex-shrink:0}
.gf-kachel-metriken+.kf-item-z{margin-top:var(--sp-3)}}
/* 23.12 · CSS-BUERO lot 5. Überwachung : les flèches de la période décollées de « KW … ». */
[data-anker="kostenblick-abteilung.zeitraum"]{margin:0 var(--sp-2)}
/* 23.12 · CSS-BUERO lot 6, tablette : « Marge » passée à la ligne garde le retrait de la carte. */
@media(min-width:641px) and (max-width:900px){.shell .sec-h>.gf-periode+.kf-chip{margin-left:18px}}
/* 23.12 · CSS-BUERO lot 8. Alle Aufgaben : « Suche » et « Mitarbeiter » ont la hauteur des autres champs du filtre. */
@media(min-width:641px){
.ko-aufgaben .taa-f>.fsearch-bar{padding-top:0;padding-bottom:0;box-sizing:border-box;height:44px}
.ko-aufgaben .taa-f>.fsearch-bar input{min-height:0;height:100%}
.ko-aufgaben .taa-f>.inp{min-height:44px;box-sizing:border-box}}
/* 23.12 · CSS-BUERO lot 9. Ziele, « Weitere Empfänger » : chaque case reste avec son nom, les noms s'écrivent normalement et ne se
   coupent plus d'une ligne à l'autre. */
@media(min-width:641px){
.koo-empfaenger{border:1px solid var(--linie);border-radius:var(--r-m);padding:var(--sp-3)}
.koo-empfaenger>div:not(.hint){display:grid;grid-template-columns:repeat(auto-fill,minmax(13em,1fr));gap:0 var(--sp-3)}
.koo-empfaenger label{display:inline-flex;align-items:center;gap:var(--sp-2);min-height:36px;margin:0 var(--sp-3) 0 0;
 text-transform:none;letter-spacing:0;font-size:var(--t-klein);font-weight:500;color:var(--tinte)}
.koo-empfaenger>.hint{text-transform:none;letter-spacing:0}}
/* 23.12 · CSS-BUERO : LA PAGE NE SAUTE PLUS au chargement. Même principe que .skel-lade : ce qui se charge garde un écran de place sous lui, la suite ne monte pas pour être repoussée.
   GF-Cockpit : la carte « Ressourcen » du Zwilling arrivait en dernier et tout en haut ; elle va avec les autres cartes du Zwilling, sous le métier. */
.ko-gfcockpit>.zp{order:1}
@media (min-width:768px){
[data-anker="zwilling.leitstand"]:has(.zpl-skelett),.content>.aufg:has(+.hint),.content>.koo-skel[aria-busy="true"],.content>*>.koo-skel[aria-busy="true"]:only-child{margin-bottom:100vh;margin-bottom:100svh}}
/* 23.12 · CSS-BUERO : la même règle pour les écrans qui sautaient encore (mesuré : Unterkunft 0,47, Mein digitaler Zwilling 0,37, Assistent 0,33,
   Durchführung 0,13, Material 0,15, Lage 0,12). Seulement tant que la lecture court ; l'Assistent garde toujours la hauteur d'un écran. */
@media (min-width:768px){
.content .uk-bereich>.skel-karte[aria-busy="true"],.content .tb-mzf>.tb-mzf-hinweis:not([data-schritt-ende]),
.content .start-seite>[data-anker="zwilling.leitstand"]:has(.zpl-skelett),.content .rf-komm-df[aria-busy="true"]>.fsearch,.content>.aufg:has(>.aufg-leer){margin-bottom:100vh;margin-bottom:100svh}
.content .mat-mod>.skel-lade:not(:has(+.skel-lade)){margin-bottom:125px}
.content>[data-anker="assistent.tor"]{min-height:100vh;min-height:100svh}}
/* CSS-BUERO 24.12. : un montant ne se coupe plus en deux (« 73.117,38 » puis « € ») ; la carte garde la place de son montant, sinon elle passe à la ligne */
@media screen and (min-width:621px){.shell .content .ko-schirm.ko-schirm .koo-betraege>.kf-lt-b.kf-lt-b{min-width:auto}.ko-schirm .koo-betraege>.kf-lt-b>b{white-space:nowrap}}
`;
