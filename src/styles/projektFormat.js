// ============================================================
//  04.12.2026 · M11 PROJEKT-FORMAT-1204 (hotfix) — Projekte › détail d'un projet, deux blocs :
//   ① « SOLL — WAS DER KUNDE BESTELLT HAT » : la ligne de champs (mêmes hauteurs, dates comprises) et la grille par
//      fonction (.pj-sm, ProjekteBereich.jsx) : une colonne par fonction, toutes les cases à la même largeur et à la
//      même hauteur, en-tête centré au-dessus, libellés sur une ligne ; sous 820 px de PLACE (requête de conteneur),
//      une carte par fonction, ses trois champs étiquetés.
//   ② « Nachträge — Register » (.pj-reg, TrackerRegister.jsx) : chiffres à droite en tabulaires, en-têtes qui se
//      replient au lieu d'être coupés, filtres en barre d'outils au-dessus du détail, cartes étiquetées (data-lbl)
//      quand la place manque — jamais un défilement horizontal géant.
//  Mise en forme SEULE. Jetons de la maison (var(--…)), échelle --fs-* / --sp-*, aucune couleur en dur, aucune pile
//  de polices (banc design.schrift-einheitlich), aucun !important. Le sombre suit par les jetons.
// ============================================================
export const PROJEKT_FORMAT_CSS = `
/* ① SOLL : la ligne de champs — toutes les cases à 44 px, alignées sur leur bas */
.sec .fgrid.pj-soll-felder{align-items:end}
.sec .fgrid.pj-soll-felder .inp,.sec .fgrid.pj-soll-felder .datum-feld{height:44px;min-height:44px;box-sizing:border-box}
.sec .fgrid.pj-soll-felder .datum-feld>input{height:100%}
.sec .fgrid.pj-soll-felder .datum-feld{width:100%;max-width:none}
@media(min-width:900px){.sec .fgrid.pj-soll-felder{grid-template-columns:repeat(4,minmax(0,1fr))}.sec .fgrid.pj-soll-felder>.f2{grid-column:span 2}}

/* ① SOLL : la grille par fonction */
.pj-sm{container-type:inline-size;margin-top:var(--sp-3)}
.pj-sm-raster{display:flex;gap:var(--sp-2);align-items:stretch}
.pj-sm-spalte{display:grid;grid-template-rows:28px repeat(3,44px);row-gap:var(--sp-2);flex:1 1 0;min-width:0}
.pj-sm-legende{flex:0 0 auto;min-width:max-content}
.pj-sm-kopf{display:flex;align-items:flex-end;justify-content:center;padding-bottom:var(--sp-1);border-bottom:2px solid var(--linie);font-size:var(--fs-xs);font-weight:600;letter-spacing:.04em;color:var(--tx-muted);white-space:nowrap;font-variant-numeric:tabular-nums}
.pj-sm-legende .pj-sm-kopf{border-bottom-color:transparent}
.pj-sm-lbl{display:flex;align-items:center;padding-right:var(--sp-2);font-size:var(--fs-sm);font-weight:600;color:var(--tx-body);white-space:nowrap}
.pj-sm-zelle{display:block;margin:0;min-width:0}
.pj-sm-mlbl{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.sec .pj-sm .pj-sm-zelle .inp.cell{display:block;width:100%;min-width:0;max-width:none;height:44px;min-height:44px;box-sizing:border-box;margin:0;padding:0 var(--sp-2);font-size:var(--fs-sm);text-align:right;font-variant-numeric:tabular-nums}
.sec .pj-sm .pj-sm-zelle .inp.cell::placeholder{color:var(--tx-muted)}
@container (max-width:819px){
 .pj-sm-raster{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:var(--sp-2)}
 .pj-sm-spalte.pj-sm-legende{display:none}
 .pj-sm-spalte{display:flex;flex-direction:column;gap:var(--sp-1);padding:var(--sp-2) var(--sp-3);border:1px solid var(--linie);border-radius:10px;background:var(--flaeche)}
 .pj-sm-kopf{justify-content:flex-start;padding:0 0 var(--sp-1);border-bottom-width:1px;font-size:var(--fs-sm);color:var(--tx-body)}
 .pj-sm-zelle{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,72px);align-items:center;gap:var(--sp-2)}
 .pj-sm-mlbl{position:static;width:auto;height:auto;overflow:visible;clip:auto;font-size:var(--fs-xs);color:var(--tx-muted)}
}

/* ② Nachträge — Register */
.kf-item.pj-reg{container-type:inline-size}
.kf-lt .kf-item.pj-reg>b.kf-item-t,.sec .kf-item.pj-reg>b.kf-item-t{font-weight:600}
.pj-reg-teil{display:flex;flex-direction:column;gap:var(--sp-2);margin-top:var(--sp-3);min-width:0}
.pj-reg-u{font-size:var(--fs-xs);font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--tx-muted)}
.pj-reg-filter{display:flex;flex-wrap:wrap;align-items:flex-end;gap:var(--sp-2) var(--sp-3)}
.pj-reg-filter>.lbl{display:flex;flex-direction:column;gap:var(--sp-1);margin:0;min-width:140px;font-size:var(--fs-xs);color:var(--tx-muted)}
.pj-reg-filter>.lbl .inp{min-height:44px}
.pj-reg-filter>.lbl.pj-reg-check{flex-direction:row;align-items:center;gap:var(--sp-2);min-width:0;min-height:44px;font-size:var(--fs-sm);color:var(--tx-body)}
.pj-reg .tbl-wrap{overflow-x:auto}
.pj-reg .tbl{width:100%}
.kf-item.pj-reg .tbl thead th{white-space:normal;vertical-align:bottom;line-height:1.3}
.kf-item.pj-reg .tbl thead th,.kf-item.pj-reg .tbl td{padding:var(--sp-2) 6px}
.pj-reg [data-tracker=uebersicht] :is(th,td):not(:first-child){text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.pj-reg [data-tracker=uebersicht] td:first-child{white-space:nowrap}
.pj-reg [data-tracker=zeilen] :is(th,td):is(:nth-child(5),:nth-child(6),:nth-child(7),:nth-child(10),:nth-child(12)),.pj-reg [data-tracker=zeilen] :is(th,td):nth-child(13):not(:last-child){text-align:right;font-variant-numeric:tabular-nums}
.pj-reg [data-tracker=zeilen] td:is(:nth-child(5),:nth-child(6),:nth-child(7),:nth-child(8),:nth-child(10),:nth-child(11),:nth-child(12),:nth-child(13)){white-space:nowrap}
.pj-reg [data-tracker=zeilen] td:first-child .kf-chip{white-space:nowrap}
.pj-reg [data-tracker=zeilen] td:nth-child(4){min-width:12ch}
/* le détail a 13-14 colonnes : en tableau seulement s'il a sa place, sinon une carte COMPACTE par ligne (les paires
   étiquette / valeur en grille, plusieurs par rangée) — jamais un défilement horizontal */
@container (max-width:1099px){
 .pj-reg [data-tracker=zeilen],.pj-reg [data-tracker=zeilen] tbody{display:block;width:auto}
 .pj-reg [data-tracker=zeilen] thead{display:none}
 .pj-reg [data-tracker=zeilen] tr{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:var(--sp-2) var(--sp-3);margin-bottom:var(--sp-2);padding:var(--sp-3);border:1px solid var(--linie);border-radius:10px;background:var(--flaeche)}
 .kf-item.pj-reg [data-tracker=zeilen] td,.kf-item.pj-reg [data-tracker=zeilen] td:nth-child(n){display:flex;flex-direction:column;gap:2px;min-width:0;padding:0;border:0;text-align:left;white-space:normal;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
 .pj-reg [data-tracker=zeilen] td::before{content:attr(data-lbl);font-size:var(--fs-xs);color:var(--tx-muted)}
 .pj-reg [data-tracker=zeilen] td:empty{display:none}
 :root .kf-item.pj-reg [data-tracker=zeilen] tbody tr:nth-child(n) td{background:transparent}
 .pj-reg [data-tracker=zeilen] td:first-child{grid-column:1/-1}
 .pj-reg [data-tracker=zeilen] td:first-child::before{content:none}
 .pj-reg [data-tracker=zeilen] td:first-child .kf-chip{align-self:flex-start}
}
/* ② la « Menge genehmigt » d'un Nachtrag (TrackerMengeGenehmigt) : champ étroit à droite, chiffres à droite, en-têtes repliés */
.kf-item[data-tracker=menge-genehmigt] .tbl thead th{white-space:normal;vertical-align:bottom}
.kf-item[data-tracker=menge-genehmigt] .tbl :is(th,td):nth-child(n+3){text-align:right;font-variant-numeric:tabular-nums}
.kf-item[data-tracker=menge-genehmigt] .tbl td .inp{display:block;width:10ch;max-width:100%;min-height:44px;margin-left:auto;box-sizing:border-box;text-align:right;font-variant-numeric:tabular-nums}
@container (max-width:619px){
 .pj-reg [data-tracker=uebersicht],.pj-reg [data-tracker=uebersicht] tbody,.pj-reg [data-tracker=uebersicht] tr{display:block;width:auto}
 .pj-reg [data-tracker=uebersicht] thead{display:none}
 .pj-reg [data-tracker=uebersicht] tr{margin-bottom:var(--sp-2);padding:var(--sp-2) var(--sp-3);border:1px solid var(--linie);border-radius:10px;background:var(--flaeche)}
 .pj-reg [data-tracker=uebersicht] td,.pj-reg [data-tracker=uebersicht] td:not(:first-child){display:grid;grid-template-columns:minmax(0,55%) minmax(0,1fr);gap:var(--sp-2);min-width:0;padding:3px 0;border:0;text-align:right;white-space:normal}
 .pj-reg [data-tracker=uebersicht] td::before{content:attr(data-lbl);text-align:left;font-size:var(--fs-xs);color:var(--tx-muted)}
 .pj-reg [data-tracker=uebersicht] td:first-child{display:block;text-align:left;font-weight:600}
 .pj-reg [data-tracker=uebersicht] td:first-child::before{content:none}
 :root .kf-item.pj-reg [data-tracker=uebersicht] tbody tr:nth-child(n) td{background:transparent}
 .pj-reg-filter>.lbl{flex:1 1 140px}
}

/* ③ LISTE (04.12, cahier M3) : la note au-dessus des puces, sans encadré */
.pj-notiz{display:flex;align-items:center;gap:var(--sp-2);margin-top:var(--sp-3);font-size:var(--fs-sm);line-height:1.45;color:var(--tx-muted)}
.pj-notiz>svg{flex:0 0 auto}
.kf-lt-akt.pj-vorschlaege{margin-top:var(--sp-2)}
/* ③ Baustellen-Register : recherche pleine largeur, lignes repliables compactes */
.kf-item.pj-rg{gap:0}
.pj-rg-suche{display:block;margin-top:var(--sp-3)}
.pj-rg-suche .inp{display:block;width:100%;max-width:none;min-height:44px;box-sizing:border-box}
.pj-rg-liste{display:flex;flex-direction:column;margin-top:var(--sp-3);border-top:1px solid var(--linie)}
.pj-rg-gruppe{border-bottom:1px solid var(--linie)}
.pj-rg-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-1) var(--sp-2);width:100%;min-height:44px;margin:0;padding:var(--sp-2) var(--sp-2);box-sizing:border-box;background:none;border:0;border-radius:8px;cursor:pointer;text-align:left;font:inherit;color:var(--tx-body)}
.pj-rg-kopf:hover{background:var(--grund)}
.pj-rg-kopf:focus-visible{outline:2px solid var(--akzent);outline-offset:-2px}
.pj-rg-chev{flex:0 0 auto;width:7px;height:7px;margin:0 var(--sp-1) 0 2px;border-right:2px solid var(--tx-muted);border-bottom:2px solid var(--tx-muted);transform:rotate(-45deg);transition:transform var(--tr)}
.pj-rg-kopf[aria-expanded=true] .pj-rg-chev{transform:rotate(45deg)}
.pj-rg-name{min-width:0;font-size:var(--fs-md);font-weight:600;color:var(--tx-body);overflow-wrap:anywhere}
.pj-rg-zahl{margin-left:auto;font-size:var(--fs-sm);font-weight:400;color:var(--tx-muted);white-space:nowrap;font-variant-numeric:tabular-nums}
.pj-rg-tabelle{margin:0 0 var(--sp-3)}
/* ③ Preiskatalog : titre, puis le champ Kunde aligné dessous, puis une colonne par fonction (la grille SOLL) */
.pj-kat-kunde{display:flex;flex-direction:column;gap:var(--sp-1);max-width:320px;margin-top:var(--sp-3)}
.pj-kat-kunde>.lbl{margin:0;font-size:var(--fs-xs);font-weight:600;color:var(--tx-muted)}
.pj-kat-kunde .inp{display:block;width:100%;max-width:none;min-height:44px;box-sizing:border-box}
.pj-kat-raster .pj-sm-spalte{grid-template-rows:28px 44px}
.kf-item.pj-kat{gap:0}
/* ③ en-tête des deux cartes : icône et titre sur une ligne ; au plus deux graisses par carte (600 / 400) */
.kf-item.pj-rg>.kf-item-h,.kf-item.pj-kat>.kf-item-h{display:flex;flex-wrap:nowrap;align-items:center;gap:var(--sp-2)}
.kf-item.pj-rg>.kf-item-h>svg,.kf-item.pj-kat>.kf-item-h>svg{flex:0 0 auto;color:var(--tx-muted)}
.kf-lt .kf-item.pj-rg>.kf-item-h>b.kf-item-t,.kf-lt .kf-item.pj-kat>.kf-item-h>b.kf-item-t{min-width:0;font-weight:600}
.kf-lt .kf-item.pj-rg .pj-rg-tabelle .tbl.tbl-karten td.b,.kf-lt .kf-item.pj-rg .pj-rg-tabelle .tbl.tbl-karten td.b:first-child{font-weight:600}
.pj-rg-suche .inp::placeholder{font-size:var(--fs-sm)}
@container (max-width:819px){
 .pj-kat-raster .pj-sm-raster{grid-template-columns:repeat(auto-fill,minmax(124px,1fr))}
 .pj-kat-raster .pj-sm-spalte{flex-direction:row;align-items:center;justify-content:space-between;gap:var(--sp-2);padding:var(--sp-1) var(--sp-2) var(--sp-1) var(--sp-3)}
 .pj-kat-raster .pj-sm-kopf{padding:0;border:0}
 .pj-kat-raster .pj-sm-zelle{display:block;flex:0 0 72px}
 .pj-kat-raster .pj-sm-mlbl{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
}

/* ④ NACHTRAG-MODELL (04.12, cahier M3) — la carte « LV & Lose » d'un projet du modèle et ses onglets (.sec.nm) */
.sec.nm .nm-kontext{display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--sp-1) var(--sp-3);margin:0 0 var(--sp-3);font-size:var(--fs-sm);line-height:1.45;color:var(--tx-muted)}
.sec.nm .nm-kontext>span{min-width:0;overflow-wrap:anywhere}
.sec.nm .nm-kontext>span+span::before{content:"·";margin-right:var(--sp-3);color:var(--linie)}
.sec.nm .nm-kontext-kunde{font-weight:600;color:var(--tinte)}
/* onglets de la maison : soulignés, le texte entier, l'actif à l'accent */
.sec.nm .nm-reiter{display:flex;flex-wrap:wrap;gap:0 var(--sp-1);margin:0 0 var(--sp-4);border-bottom:1px solid var(--linie)}
.sec.nm .nm-reiter>button{appearance:none;flex:0 0 auto;min-height:44px;margin:0 0 -1px;padding:0 var(--sp-3);background:none;border:0;border-bottom:2px solid transparent;border-radius:0;box-shadow:none;font:inherit;font-size:var(--fs-sm);font-weight:600;color:var(--tx-muted);white-space:nowrap;cursor:pointer}
.sec.nm .nm-reiter>button:hover{color:var(--tinte)}
.sec.nm .nm-reiter>button.on{color:var(--tinte);border-bottom-color:var(--akzent);background:none}
.sec.nm .nm-reiter>button:focus-visible{outline:2px solid var(--akzent);outline-offset:-2px}
@media(max-width:620px){.sec.nm .nm-reiter{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}.sec.nm .nm-reiter::-webkit-scrollbar{display:none}}
/* tuiles statistiques : même hauteur, libellé discret sur une ligne, valeur forte, chiffres tabulaires */
.sec.nm .trk-kacheln{grid-template-columns:repeat(auto-fill,minmax(min(100%,240px),1fr));grid-auto-rows:1fr;gap:var(--sp-2);margin:0 0 var(--sp-3)}
.sec.nm .trk-kachel{display:flex;flex-direction:column;gap:var(--sp-1);padding:var(--sp-3);border-radius:var(--r-m)}
.sec.nm .trk-k-label{font-size:var(--fs-xs);color:var(--tx-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sec.nm .trk-k-wert{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-1) var(--sp-2);font-size:var(--fs-md);font-weight:600;color:var(--tinte);font-variant-numeric:tabular-nums}
.sec.nm .trk-k-unter{font-size:var(--fs-xs);line-height:1.4;color:var(--tx-muted)}
.sec.nm .trk-st{font-size:var(--fs-xs);font-weight:600;padding:1px var(--sp-2);border-radius:999px;line-height:1.5}
/* les Lose du Cockpit : une ligne compacte — titre + statut à droite, barre fine, méta, bouton secondaire à droite */
.sec.nm [data-testid=trk-lose]{grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));grid-auto-rows:auto}
.sec.nm .trk-kachel.trk-kachel-los{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"t s" "b b" "m k";align-items:center;gap:var(--sp-2) var(--sp-3)}
.sec.nm .trk-kachel-los>.trk-k-label{grid-area:t;font-size:var(--fs-sm);font-weight:600;color:var(--tinte)}
.sec.nm .trk-kachel-los>.trk-k-wert{grid-area:s;justify-self:end}
.sec.nm .trk-kachel-los>.trk-balken{grid-area:b;height:4px;margin:0;border-radius:2px}
.sec.nm .trk-kachel-los>.trk-k-unter{grid-area:m;min-width:0}
.sec.nm .trk-kachel-los>button{grid-area:k;justify-self:end;align-self:end;white-space:nowrap}
/* titres : un titre de ligne n'est jamais plus gros que le titre de sa carte */
.sec.nm .trk-titel{margin:var(--sp-4) 0 var(--sp-2);font-size:var(--fs-sm);font-weight:600;letter-spacing:.04em;color:var(--tinte)}
.sec.nm .trk-losblock{margin:var(--sp-4) 0;padding:0 0 0 var(--sp-3)}
.sec.nm .trk-losblock>.trk-titel{margin-top:0}
.sec.nm .trk-hb-text{font-size:var(--fs-sm);font-weight:600;line-height:1.4}
.sec.nm .trk-hb-liste{gap:var(--sp-2)}
.sec.nm .trk-hb{padding:var(--sp-1) 0 var(--sp-1) var(--sp-2);border-left-width:3px}
.sec.nm h4.trk-k-label{margin:0 0 var(--sp-2);font-size:var(--fs-xs);font-weight:600;letter-spacing:.06em;text-transform:uppercase}
.sec.nm .trk-tbl th{white-space:normal}
@media(max-width:620px){
 .sec.nm .trk-kacheln:not([data-testid=trk-lose]){grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:auto}
 .sec.nm .trk-kacheln:not([data-testid=trk-lose]) .trk-k-label{white-space:normal}
 .sec.nm .trk-kachel{padding:var(--sp-2) var(--sp-3)}
 .sec.nm .nm-kontext{flex-direction:column;gap:2px}
 .sec.nm .nm-kontext>span+span::before{content:none}
}
/* ④ les grands tableaux du modèle (Los : 21 colonnes, le tableur lui-même ; Alarm : 12) : compacts, en-têtes repliés
   (jamais coupés), pastilles sur une ligne, Position + Kurztext épinglés pendant le défilement du tableau */
.sec.nm .tbl :is(th,td){padding:var(--sp-2) 6px}
.sec.nm .tbl thead th{white-space:normal;vertical-align:bottom;line-height:1.3}
.sec.nm .tbl td{font-size:var(--fs-sm);vertical-align:middle}
.sec.nm .tbl td:is(.r,.tnum){white-space:nowrap}
.sec.nm .tbl td :is(.kf-chip,.trk-st,span){white-space:nowrap}
:is([data-testid=trl-positionen],[data-testid=tracker-alarm-tabelle],[data-testid=nt-antrag-tabelle]) td:nth-child(2),[data-testid=nm-register] td:nth-child(4){white-space:normal;min-width:14ch;max-width:26ch}
.sec.nm .tbl td:first-child{white-space:nowrap}
.sec.nm [data-testid=nt-antrag-tabelle] td:nth-child(3){white-space:nowrap}
.sec.nm .inp{min-height:44px;box-sizing:border-box}
.sec.nm .fgrid{align-items:end}
@media(min-width:621px){
 .sec.nm :is([data-testid=trl-positionen],[data-testid=tracker-alarm-tabelle]) :is(th,td):first-child{position:sticky;left:0;z-index:2;width:84px;min-width:84px;max-width:84px;background:var(--flaeche)}
 .sec.nm :is([data-testid=trl-positionen],[data-testid=tracker-alarm-tabelle]) :is(th,td):nth-child(2){position:sticky;left:84px;z-index:2;background:var(--flaeche);box-shadow:inset -1px 0 0 var(--linie)}
 .sec.nm :is([data-testid=trl-positionen],[data-testid=tracker-alarm-tabelle]) thead :is(th):is(:first-child,:nth-child(2)){z-index:3}
}
@media(max-width:620px){.sec.nm>.sec-h{flex-wrap:wrap;row-gap:2px}.sec.nm>.sec-h>.fns{flex-basis:100%;padding-left:var(--sp-2);box-sizing:border-box}}
/* ⑤ la LISTE des projets (04.12, M3 « PAS POSABLE », point c) : une ligne par projet, plus de cadre qui défile dans
   la page (la borne de la maison sur .kf-liste et sur .sec-b:has(>.kf-item) est levée ICI, pour cette section
   seulement), l'aide repliée, le tri et le filtre Kunde au-dessus. Au-dessous de 720 px de liste : une carte. */
.shell .rf-qm-projekte .sec-b:has(>.pj-zeilen),.rf-qm-projekte .sec-b:has(>.pj-zeilen){max-height:none;overflow:visible}
.kf-liste.pj-zeilen{max-height:none;overflow:visible;padding-right:0;gap:0;container-type:inline-size;border-top:1px solid var(--linie)}
.pj-hilfe{margin:0 0 var(--sp-2)}
.pj-hilfe>summary{display:inline-flex;align-items:center;gap:var(--sp-2);min-height:44px;cursor:pointer;list-style:none;color:var(--tx-muted);font-size:var(--fs-sm);font-weight:500}
.pj-hilfe>summary::-webkit-details-marker{display:none}
.pj-hilfe>summary:hover,.pj-hilfe[open]>summary{color:var(--tinte)}
.pj-hilfe>summary:focus-visible{outline:2px solid var(--akzent);outline-offset:2px;border-radius:var(--r-s,6px)}
.pj-hilfe>.hint{margin:0 0 var(--sp-2)}
.pj-liste-werkzeug{display:flex;flex-wrap:wrap;gap:var(--sp-2) var(--sp-4);align-items:center;margin:0 0 var(--sp-3)}
.rf-qm-projekte label.pj-lw-feld{display:flex;flex-direction:row;align-items:center;gap:var(--sp-2);margin:0;font-size:var(--fs-sm);font-weight:400;color:var(--tx-muted);flex:0 1 auto;min-width:0}
.rf-qm-projekte label.pj-lw-feld>.lbl{font-size:var(--fs-sm);font-weight:500;letter-spacing:0;text-transform:none;color:var(--tx-muted);white-space:nowrap}
.rf-qm-projekte label.pj-lw-feld>select.inp{min-height:44px;height:44px;box-sizing:border-box;width:auto;min-width:12rem;max-width:100%}
@media(max-width:620px){.pj-liste-werkzeug{display:grid;grid-template-columns:1fr}.rf-qm-projekte label.pj-lw-feld{display:grid;grid-template-columns:5.5rem minmax(0,1fr)}.rf-qm-projekte label.pj-lw-feld>select.inp{min-width:0;width:100%}}
.kf-liste.pj-zeilen>.kf-item.pj-zeile{display:grid;grid-template-columns:20px minmax(0,1fr) minmax(170px,210px) repeat(3,minmax(64px,auto)) 20px;grid-template-areas:"ic kopf budget soll ist abw ch";align-items:center;column-gap:var(--sp-4);padding:var(--sp-3) var(--sp-4);min-height:64px;border:0;border-left:3px solid var(--st-neutral,var(--linie));border-radius:0;box-shadow:none;background:transparent}
.kf-liste.pj-zeilen>.kf-item.pj-zeile+.kf-item.pj-zeile{border-top:1px solid var(--linie)}
.kf-liste.pj-zeilen>.kf-item.pj-zeile.gruen{border-left-color:var(--st-ok)}
.kf-liste.pj-zeilen>.kf-item.pj-zeile.orange{border-left-color:var(--st-warn)}
.kf-liste.pj-zeilen>.kf-item.pj-zeile.rot{border-left-color:var(--st-gefahr)}
.kf-liste.pj-zeilen>.kf-item.pj-zeile:hover{background:var(--flaeche-tief,var(--grund));transform:none;box-shadow:none}
.kf-liste.pj-zeilen>.kf-item.pj-zeile:focus-visible{outline:2px solid var(--akzent);outline-offset:-2px}
.pj-zeile>.kf-item-h,.pj-zeile>.kf-item-z{display:contents}
.pj-zeile>.kf-item-h>svg{grid-area:ic;color:var(--tx-muted)}
.pj-zeile-kopf{grid-area:kopf;display:flex;flex-direction:column;gap:2px;min-width:0}
.kf-liste.pj-zeilen .pj-zeile-kopf>b.kf-item-t{font-size:var(--fs-md);font-weight:600;color:var(--tinte);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pj-zeile-meta{color:var(--tx-muted);font-size:var(--fs-xs);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pj-zeile-status{display:flex;flex-wrap:wrap;gap:4px;margin-top:2px}
.pj-zeile-status>.kf-chip{font-size:var(--fs-xxs,11px);font-weight:500;padding:1px 8px;min-height:0;line-height:1.6}
.pj-zeile-budget{grid-area:budget;display:flex;flex-direction:column;gap:4px;min-width:0}
.shell .rf-qm-projekte .pj-zeile-budget>.pj-zahl,.pj-zeile-budget>.pj-zahl{margin:0;align-items:flex-start;text-align:left;min-width:0;flex-direction:row;flex-wrap:wrap;align-items:baseline;column-gap:6px}
.shell .rf-qm-projekte .pj-zeile-budget>.pj-zahl>b,.pj-zeile-budget>.pj-zahl>b{font-size:var(--fs-sm);font-weight:600}
.pj-zeile-budget>.pj-zahl>.fns{font-size:var(--fs-xs);color:var(--tx-muted)}
.pj-zeile-budget .pj-balken{height:6px;min-width:0;margin:0;border-radius:999px}
.pj-zeile-budget .pj-balken-t{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.pj-zeile-budget .pj-balken~.fns,.pj-zeile-budget>.fns{font-size:var(--fs-xs)}
.pj-zeile-budget .pj-balken~.fns{display:none}
.pj-zeile-budget>.kf-chip{align-self:flex-start;font-size:var(--fs-xxs,11px);font-weight:500;padding:1px 8px;min-height:0;line-height:1.6}
.pj-zeile>.kf-item-z>.pj-mz{min-width:0;text-align:right;align-items:flex-end}
.pj-zeile>.kf-item-z>.pj-mz:nth-child(1){grid-area:soll}.pj-zeile>.kf-item-z>.pj-mz:nth-child(2){grid-area:ist}.pj-zeile>.kf-item-z>.pj-mz:nth-child(3){grid-area:abw}
.shell .rf-qm-projekte .pj-zeile .pj-mz .lbl,.pj-zeile .pj-mz .lbl{font-size:var(--fs-xxs,11px);font-weight:500;letter-spacing:.04em;text-transform:none;color:var(--tx-muted)}
.shell .rf-qm-projekte .pj-zeile .pj-mz>b,.pj-zeile .pj-mz>b{font-size:var(--fs-sm);font-weight:600}
.pj-zeile-chevron{grid-area:ch;display:flex;color:var(--tx-muted)}
@container (max-width:720px){
 .kf-liste.pj-zeilen>.kf-item.pj-zeile{grid-template-columns:20px repeat(3,minmax(0,1fr)) 20px;grid-template-areas:"ic kopf kopf kopf ch" "budget budget budget budget budget" "soll soll ist abw abw";row-gap:var(--sp-2);column-gap:var(--sp-3);align-items:start}
 .pj-zeile>.kf-item-z>.pj-mz{text-align:left;align-items:flex-start}
 .pj-zeile-meta{white-space:normal}
 .kf-liste.pj-zeilen .pj-zeile-kopf>b.kf-item-t{white-space:normal}
}
.pj-zeile-budget .pj-balken,[data-theme=dark] .pj-zeile-budget .pj-balken{background:var(--linie)}
.rf-qm-projekte :is(button,a.btn,.btn-ghost,.btn-dark):has(>.linien-icon){display:inline-flex;align-items:center;gap:6px}
.rf-qm-projekte :is(button,a.btn,.btn-ghost,.btn-dark)>.linien-icon,.rf-qm-projekte .fns>.linien-icon{flex:none}
.rf-qm-projekte .fns>.linien-icon{vertical-align:-2px;margin-right:4px;color:var(--tx-muted)}
.rf-qm-projekte .pj-sm-mlbl{white-space:nowrap}
.rf-qm-projekte .pj-sm-mlbl>.linien-icon{vertical-align:-1px;margin-left:2px;color:var(--tx-muted)}
`;
