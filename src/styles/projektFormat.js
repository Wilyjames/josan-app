// ============================================================
//  04.12.2026 · M11 PROJEKT-FORMAT-1204 (hotfix) — Projekte › détail d'un projet, deux blocs :
//   ① « SOLL — WAS DER KUNDE BESTELLT HAT » : la ligne de champs (mêmes hauteurs, dates comprises) et la grille par
//      fonction (.pj-sm, ProjekteBereich.jsx) : une colonne par fonction, toutes les cases à la même largeur et à la
//      même hauteur, en-tête centré au-dessus, libellés sur une ligne ; sous 820 px de PLACE (requête de conteneur),
//      une carte par fonction, ses trois champs étiquetés.
//   ② « Nachträge — Register » (.pj-reg, TrackerRegister.jsx) : chiffres à droite en tabulaires, en-têtes qui se
//      replient au lieu d'être coupés, filtres en barre d'outils au-dessus du détail, cartes étiquetées (data-lbl)
//      quand la place manque — jamais un défilement horizontal géant.
//  Mise en forme SEULE. Jetons de la maison (var(--…)), échelle --fs-* / --sp-*, aucune couleur en dur (une exception : C.prim de tokens.js, l’or plein du bouton principal en sombre, train 17), aucune pile
//  de polices (banc design.schrift-einheitlich), aucun !important. Le sombre suit par les jetons.
// ============================================================
import { C } from "./tokens.js";   // train 17 #17 : l'or PLEIN de la maison (C.prim) — le sombre n'a pas de jeton qui le porte

// V-C2-6 (M10 équipe C, transmis par M3) : « au plus 2 graisses par carte ». Les cartes de M11 seulement — l'en-tête du projet
// (projekte.titel), Machbarkeit, LN-Modus et LN-Versand sont à M12.
const MEINE_KARTEN = ':is(section.sec:has(>.sec-h>.sec-t:is([data-pj-karte],[data-anker="projekte.baustellen"],[data-anker="projekte.soll"],[data-anker="projekte.verlauf"],[data-anker="projekte.nachtrag-kandidaten"],[data-anker="projekte.nachtraege"])),[data-testid=lv-lose],.sec.nm)';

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
.kf-item.pj-reg .tbl thead th{white-space:nowrap;vertical-align:bottom;line-height:1.3;text-transform:none;letter-spacing:0;font-size:var(--fs-xs);font-weight:600;color:var(--tx-muted)}
.kf-item.pj-reg .tbl thead th[title]{cursor:help}
.kf-item.pj-reg .tbl thead th,.kf-item.pj-reg .tbl td{padding:var(--sp-2) 6px}
.pj-reg [data-tracker=uebersicht] :is(th,td):not(:first-child){text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.pj-reg [data-tracker=uebersicht] td:first-child{white-space:nowrap}
/* 04.12 (M3 point 3) : au bureau « Einzelne Positionen » est un TABLEAU compact (Los · NT · Pos. · Kurztext · Menge ·
   Betrag · Status · Menge gen. · Betrag gen. · ⌄) ; Preis, Daten, brutto et Bemerkung se déplient sous la ligne.
   Au téléphone (≤ 620 px de conteneur) : une carte par ligne qui montre TOUT, sans bouton. */
.pj-reg [data-tracker=zeilen] .pj-reg-mehr{display:none}
.pj-reg [data-tracker=zeilen] :is(th,td):is(:nth-child(6),:nth-child(7),:nth-child(10),:nth-child(12)){text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.pj-reg [data-tracker=zeilen] td:is(:nth-child(2),:nth-child(3),:nth-child(9)){white-space:nowrap}
.pj-reg [data-tracker=zeilen] td:first-child .kf-chip{white-space:normal;display:inline-block;max-width:14ch;line-height:1.35;text-align:left}
.pj-reg [data-tracker=zeilen] td:nth-child(4){min-width:10ch;max-width:32ch}
.kf-item.pj-reg [data-tracker=zeilen] :is(th,td){padding-left:5px;padding-right:5px}
.pj-reg [data-tracker=zeilen] .pj-reg-auf{width:44px;padding:0 0 0 var(--sp-1);text-align:right}
.pj-reg .pj-reg-knopf{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;min-height:44px;padding:0}
.pj-reg-chev{width:8px;height:8px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:translateY(-2px) rotate(45deg);transition:transform var(--tr,.15s)}
.pj-reg .pj-reg-knopf[aria-expanded=true] .pj-reg-chev{transform:translateY(2px) rotate(-135deg)}
.pj-reg tr.pj-reg-offen>td{border-bottom-color:transparent}
:root .kf-item.pj-reg tr.pj-reg-detail>td,:root .kf-item.pj-reg tbody tr.pj-reg-detail:nth-child(n)>td{background:var(--flaeche-tief);padding:var(--sp-2) var(--sp-3)}
.pj-reg-dl{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:var(--sp-2) var(--sp-4);margin:0}
.pj-reg-dl>div{display:flex;flex-direction:column;gap:2px;min-width:0}
.pj-reg-dl>.pj-reg-dl-breit{grid-column:1/-1}
.pj-reg-dl dt{font-size:var(--fs-xs);color:var(--tx-muted)}
.pj-reg-dl dd{margin:0;font-size:var(--fs-sm);color:var(--tinte);overflow-wrap:break-word}
@container (max-width:620px){
 .pj-reg [data-tracker=zeilen],.pj-reg [data-tracker=zeilen] tbody{display:block;width:auto}
 .pj-reg [data-tracker=zeilen] thead,.pj-reg [data-tracker=zeilen] .pj-reg-auf,.pj-reg [data-tracker=zeilen] tr.pj-reg-detail{display:none}
 .pj-reg [data-tracker=zeilen] tr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--sp-2) var(--sp-3);margin-bottom:var(--sp-2);padding:var(--sp-3);border:1px solid var(--linie);border-radius:10px;background:var(--flaeche)}
 .kf-item.pj-reg [data-tracker=zeilen] td,.kf-item.pj-reg [data-tracker=zeilen] td:nth-child(n){display:flex;flex-direction:column;gap:2px;min-width:0;max-width:none;padding:0;border:0;text-align:left;white-space:normal;overflow-wrap:break-word;font-variant-numeric:tabular-nums}
 .kf-item.pj-reg [data-tracker=zeilen] td.pj-reg-auf{display:none}
 .pj-reg [data-tracker=zeilen] td::before{content:attr(data-lbl);font-size:var(--fs-xs);color:var(--tx-muted)}
 .pj-reg [data-tracker=zeilen] td:empty{display:none}
 :root .kf-item.pj-reg [data-tracker=zeilen] tbody tr:nth-child(n) td{background:transparent}
 .pj-reg [data-tracker=zeilen] td:first-child,.pj-reg [data-tracker=zeilen] td:nth-child(4){grid-column:1/-1}
 .pj-reg [data-tracker=zeilen] td:first-child::before{content:none}
 .pj-reg [data-tracker=zeilen] td:first-child .kf-chip{align-self:flex-start}
}
/* ② la « Menge genehmigt » d'un Nachtrag (TrackerMengeGenehmigt) : champ étroit à droite, chiffres à droite, en-têtes repliés */
.kf-item[data-tracker=menge-genehmigt] .tbl thead th{white-space:normal;vertical-align:bottom}
.kf-item[data-tracker=menge-genehmigt] .tbl :is(th,td):nth-child(n+3){text-align:right;font-variant-numeric:tabular-nums}
.kf-item[data-tracker=menge-genehmigt] .tbl td .inp{display:block;width:10ch;max-width:100%;min-height:44px;margin-left:auto;box-sizing:border-box;text-align:right;font-variant-numeric:tabular-nums}
/* 04.12 (M3 point 6) : au téléphone l'Übersicht est UNE LIGNE PAR LOS (le nom, les comptes, le genehmigt netto) et
   « Einzelne Positionen » est replié derrière un bouton ; les cellules vides ne montrent plus leur étiquette seule. */
.pj-reg-zeigen{display:none}
@container (max-width:620px){
 .kf-item.pj-reg [data-tracker=zeilen] td:nth-child(n):empty{display:none}
 .pj-reg [data-tracker=uebersicht],.pj-reg [data-tracker=uebersicht] tbody{display:block;width:auto}
 .pj-reg [data-tracker=uebersicht] thead{display:none}
 .pj-reg [data-tracker=uebersicht] tr{display:flex;flex-wrap:wrap;align-items:baseline;column-gap:var(--sp-2);row-gap:2px;padding:var(--sp-2) 0;border-bottom:1px solid var(--linie)}
 .kf-item.pj-reg [data-tracker=uebersicht] td,.kf-item.pj-reg [data-tracker=uebersicht] td:nth-child(n){display:inline;padding:0;border:0;text-align:left;white-space:nowrap;font-size:var(--fs-xs);color:var(--tx-muted);font-variant-numeric:tabular-nums;background:transparent}
 .kf-item.pj-reg [data-tracker=uebersicht] td:first-child{flex:1 1 100%;font-size:var(--fs-sm);font-weight:600;color:var(--tinte);white-space:normal}
 .pj-reg [data-tracker=uebersicht] td:is(:nth-child(2),:nth-child(3),:nth-child(4))::after{content:" " attr(data-k)}
 .pj-reg [data-tracker=uebersicht] td:is(:nth-child(5),:nth-child(6))::before{content:attr(data-k) " "}
 .kf-item.pj-reg [data-tracker=uebersicht] td:nth-child(n):is([data-k=brutto],:last-child,:nth-child(5)){display:none}
 .kf-item.pj-reg [data-tracker=uebersicht] td:nth-child(6){margin-left:auto;color:var(--tinte);font-weight:600}
 .pj-reg-zeigen{display:inline-flex;align-items:center;justify-content:center;min-height:44px;width:100%}
 .pj-reg-einzeln:not(.auf)>:not(.pj-reg-u):not(.pj-reg-zeigen){display:none}
 .pj-reg-filter{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--sp-2)}
 .kf-item[data-tracker=menge-genehmigt] .tbl-wrap{overflow:visible}
 .kf-item[data-tracker=menge-genehmigt] .tbl,.kf-item[data-tracker=menge-genehmigt] .tbl tbody{display:block;width:auto;min-width:0}
 .kf-item[data-tracker=menge-genehmigt] .tbl thead{display:none}
 .kf-item[data-tracker=menge-genehmigt] .tbl tr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--sp-2);padding:var(--sp-2) 0;border-bottom:1px solid var(--linie)}
 .kf-item[data-tracker=menge-genehmigt] .tbl td,.kf-item[data-tracker=menge-genehmigt] .tbl td:nth-child(n){display:flex;flex-direction:column;gap:2px;padding:0;border:0;text-align:left;background:transparent}
 .kf-item[data-tracker=menge-genehmigt] .tbl td::before{content:attr(data-lbl);font-size:var(--fs-xs);color:var(--tx-muted)}
 .kf-item[data-tracker=menge-genehmigt] .tbl td .inp{margin:0;width:100%}
}
/* les filtres du détail : libellé court, champ 44 px (la maison grossissait le libellé) */
.rf-qm-projekte .pj-reg-filter>label.lbl{font-size:var(--fs-xs);font-weight:400;text-transform:none;letter-spacing:0;color:var(--tx-muted)}
.rf-qm-projekte .pj-reg-filter>label.lbl.pj-reg-check{font-size:var(--fs-sm);color:var(--tx-body)}
.rf-qm-projekte .kf-item.pj-reg .tbl thead th,.shell .rf-qm-projekte .kf-item.pj-reg .tbl thead th,.shell .rf-qm-projekte .kf-item[data-tracker=menge-genehmigt] .tbl thead th{text-transform:none;letter-spacing:0;font-size:var(--fs-xs);font-weight:600}
.pj-reg .tbl{min-width:0;table-layout:auto}
.sec-b>.kf-lt-akt+.kf-item.pj-reg,.kf-lt-akt+.kf-item.pj-reg{margin-top:var(--sp-3)}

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
.pj-rg-chev{flex:0 0 auto;width:7px;height:7px;margin:0 var(--sp-1) 0 2px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(-45deg);transition:transform var(--tr);color:var(--tx-muted)}
.pj-rg-kopf[aria-expanded=true] .pj-rg-chev{transform:rotate(45deg)}
.pj-rg-name{min-width:0;font-size:var(--fs-md);font-weight:600;color:var(--tx-body);overflow-wrap:break-word}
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
.sec.nm .nm-kontext>span{min-width:0;overflow-wrap:break-word}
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
:is(.rf-qm-projekte,.sec.nm,[data-testid=lv-lose]) :is([data-testid=trl-positionen],[data-testid=tracker-alarm-tabelle],[data-testid=nt-antrag-tabelle]) td:nth-child(2),:is(.rf-qm-projekte,.sec.nm,[data-testid=lv-lose]) [data-testid=nm-register] td:nth-child(4){white-space:normal;min-width:14ch;max-width:26ch}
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
.pj-hilfe>summary,summary.pj-hilfe-k{display:inline-flex;align-items:center;gap:var(--sp-2);min-height:44px;cursor:pointer;list-style:none;color:var(--tx-muted);font-size:var(--fs-sm);font-weight:500}
.pj-hilfe>summary::-webkit-details-marker{display:none}
.pj-hilfe>summary:hover,.pj-hilfe[open]>summary{color:var(--tinte)}
.pj-hilfe>summary:focus-visible{outline:2px solid var(--akzent);outline-offset:2px;border-radius:var(--r-s,6px)}
.pj-hilfe>.hint{margin:0 0 var(--sp-2)}
.pj-liste-werkzeug{display:flex;flex-wrap:wrap;gap:var(--sp-2) var(--sp-3);align-items:flex-end;margin:0 0 var(--sp-3)}
.rf-qm-projekte label.pj-lw-feld{display:flex;flex-direction:column;align-items:stretch;gap:4px;margin:0;flex:0 1 13rem;min-width:0}
.rf-qm-projekte label.pj-lw-feld .inp{min-height:44px;height:44px;box-sizing:border-box;width:100%}
.pj-liste-werkzeug>.pj-hilfe{margin:0 0 0 auto;align-self:flex-end}
.pj-liste-werkzeug>.pj-hilfe[open]{flex:1 1 100%;margin-left:0}
@media(max-width:620px){.rf-qm-projekte label.pj-lw-feld{flex:1 1 40%}.pj-liste-werkzeug>.pj-hilfe{margin-left:0}}
.kf-liste.pj-zeilen>.kf-item.pj-zeile{display:grid;grid-template-columns:20px minmax(0,1fr) minmax(170px,210px) repeat(3,minmax(64px,auto)) 20px;grid-template-areas:"ic kopf budget soll ist abw ch";align-items:center;column-gap:var(--sp-4);padding:var(--sp-3) var(--sp-4);min-height:64px;border:0;border-left:3px solid var(--st-neutral,var(--linie));border-radius:0;box-shadow:none;background:transparent}
.kf-liste.pj-zeilen>.kf-item.pj-zeile+.kf-item.pj-zeile{border-top:1px solid var(--linie)}
.kf-liste.pj-zeilen>.kf-item.pj-zeile.gruen{border-left-color:var(--st-ok)}
.kf-liste.pj-zeilen>.kf-item.pj-zeile.orange{border-left-color:var(--st-warn)}
.kf-liste.pj-zeilen>.kf-item.pj-zeile.rot{border-left-color:var(--st-gefahr)}
.kf-liste.pj-zeilen>.kf-item.pj-zeile:hover{background:var(--flaeche-tief,var(--grund));transform:none;box-shadow:none}
.kf-liste.pj-zeilen>.kf-item.pj-zeile:focus-visible{outline:2px solid var(--akzent);outline-offset:-2px}
.pj-zeile>.kf-item-h,.pj-zeile>.kf-item-z{display:contents}
.pj-zeile>.kf-item-h>svg{grid-area:ic;color:var(--tx-muted)}
.pj-zeile-kopf{grid-area:kopf;display:grid;grid-template-columns:minmax(0,auto) minmax(0,1fr);grid-template-areas:"t s" "m m";align-items:center;column-gap:var(--sp-2);row-gap:2px;min-width:0}
.pj-zeile-kopf>.kf-item-t{grid-area:t}.pj-zeile-kopf>.pj-zeile-meta{grid-area:m}.pj-zeile-kopf>.pj-zeile-status{grid-area:s}
.kf-liste.pj-zeilen .pj-zeile-kopf>b.kf-item-t{font-size:var(--fs-md);font-weight:600;color:var(--tinte);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pj-zeile-meta{color:var(--tx-muted);font-size:var(--fs-xs);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pj-zeile-status{display:flex;flex-wrap:wrap;gap:4px;min-width:0}
.pj-zeile-hinweis{color:var(--tx-muted)}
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
 .pj-zeile-kopf{grid-template-columns:minmax(0,1fr);grid-template-areas:"t" "m" "s"}
 .pj-zeile-status{flex-wrap:wrap}
 .kf-liste.pj-zeilen .pj-zeile-kopf>b.kf-item-t{white-space:normal}
}
.pj-zeile-budget .pj-balken,[data-theme=dark] .pj-zeile-budget .pj-balken{background:var(--linie)}
.rf-qm-projekte :is(button,a.btn,.btn-ghost,.btn-dark):has(>.linien-icon){display:inline-flex;align-items:center;gap:6px}
.rf-qm-projekte :is(button,a.btn,.btn-ghost,.btn-dark)>.linien-icon,.rf-qm-projekte .fns>.linien-icon{flex:none}
.rf-qm-projekte .fns>.linien-icon{vertical-align:-2px;margin-right:4px;color:var(--tx-muted)}
.rf-qm-projekte .pj-sm-mlbl{white-space:nowrap}
.rf-qm-projekte .pj-sm-mlbl>.linien-icon{vertical-align:-1px;margin-left:2px;color:var(--tx-muted)}
/* ⑥ la carte d'un Nachtrag — le bloc de DÉCISION (04.12, M3 point 4) : un en-tête propre (Nr · Status · Betreff à
   gauche, le montant à droite, jamais « flottant » sur sa propre ligne), le motif en champ compact, UNE action
   principale (btn-dark) et les secondaires sur la même ligne ; au téléphone les secondaires et « Bearbeiten » passent
   derrière « … ». */
[data-anker=chefin-nachtrag].kf-item{flex-direction:row;flex-wrap:wrap;column-gap:var(--sp-2);row-gap:var(--sp-2);container-type:inline-size}
[data-anker=chefin-nachtrag].kf-item>*{flex:1 1 100%;min-width:0}
[data-anker=chefin-nachtrag].kf-item>.kf-lt-akt{flex:0 1 auto;margin:0}
[data-anker=chefin-nachtrag]>.kf-item-h{display:grid;grid-template-columns:auto auto minmax(0,1fr) auto;grid-template-areas:"nr st t z";align-items:center;column-gap:var(--sp-2)}
[data-anker=chefin-nachtrag]>.kf-item-h>.kf-chip:first-child{grid-area:nr}
[data-anker=chefin-nachtrag]>.kf-item-h>.kf-chip:nth-child(2){grid-area:st}
[data-anker=chefin-nachtrag]>.kf-item-h>.kf-item-t{grid-area:t;min-width:0;font-weight:600}
.shell .rf-qm-projekte [data-anker=chefin-nachtrag]>.kf-item-h>.pj-zahl,[data-anker=chefin-nachtrag]>.kf-item-h>.pj-zahl{grid-area:z;margin:0;align-items:flex-end;text-align:right;min-width:0}
[data-anker=chefin-nachtrag]>.kf-item-z{column-gap:var(--sp-3);row-gap:2px}
[data-anker=chefin-nachtrag]>.kf-item-z .linien-icon{vertical-align:-2px;margin-right:4px}
.rf-qm-projekte [data-anker=chefin-nachtrag]>label.lbl{display:flex;flex-direction:column;gap:4px;max-width:560px}
.rf-qm-projekte [data-anker=chefin-nachtrag]>label.lbl>.inp{min-height:44px;box-sizing:border-box;width:100%}
.pj-nt-akt{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2)}
.pj-nt-sek{display:contents}
.pj-nt-akt>.pj-nt-mehr{display:none}
.rf-qm-projekte .pj-nt-akt :is(.btn-ghost,.btn-dark).sm{min-height:44px}
@container (max-width:620px){
 [data-anker=chefin-nachtrag]>.kf-item-h{grid-template-columns:auto minmax(0,1fr) auto;grid-template-areas:"nr st z" "t t t";row-gap:var(--sp-1)}
 [data-anker=chefin-nachtrag]>.kf-item-h>.kf-chip:nth-child(2){justify-self:start}
 .rf-qm-projekte [data-anker=chefin-nachtrag]>label.lbl{max-width:none}
 .pj-nt-akt{width:100%}
 .pj-nt-akt>.pj-nt-primaer{flex:1 1 auto;justify-content:center}
 .pj-nt-akt>.pj-nt-mehr{display:inline-flex;align-items:center;justify-content:center;width:44px;min-width:44px;padding:0;font-size:var(--fs-lg);line-height:1}
 .pj-nt-akt:not(.mehr-offen)>.pj-nt-sek{display:none}
 .pj-nt-akt.mehr-offen>.pj-nt-sek{display:flex;flex-direction:column;align-items:stretch;gap:var(--sp-2);flex:1 1 100%;order:3}
 .pj-nt-akt.mehr-offen>.pj-nt-sek>button{justify-content:flex-start}
 .pj-nt-akt:not(.mehr-offen)~.kf-lt-akt:has([data-anker="projekte.nachtrag-aendern"]){display:none}
 [data-anker=chefin-nachtrag].kf-item>.kf-lt-akt:has([data-anker="projekte.nachtrag-aendern"]){flex:1 1 100%}
}
/* ⑦ la vue Los du Tracker (04.12, M3 a) : titre en casse normale avec le point du Los, « Tabelle » en vrai bouton 44 px,
   les états OK du Handlungsbedarf en ton discret, la légende du bas DANS un cadre, l'import et la case du modèle à taille normale */
.trk-los-titel{display:flex;align-items:center;gap:var(--sp-2);text-transform:none;letter-spacing:0;font-size:var(--fs-md);font-weight:600}
.trk-kurve>details>summary.trk-tabelle-k{display:inline-flex;align-items:center;gap:6px;min-height:44px;cursor:pointer;font-size:var(--fs-sm);color:var(--tinte);font-weight:500}
.trk-hb.trk-hb-ok .trk-hb-text{font-weight:400;color:var(--tx-muted)}
.trk-hb.trk-hb-ok{border-left-width:2px}
.trk-hb.trk-hb-ok .trk-st{font-size:var(--fs-xxs);font-weight:500}
.trk-fuss{margin-top:var(--sp-3);font-size:var(--fs-xs)}
:is(.sec.nm,.rf-qm-projekte .sec,[data-testid=lv-lose]) label.btn-ghost:has(>input[type=file]){width:auto;max-width:max-content;font-size:var(--fs-sm);font-weight:500;padding:0 var(--sp-3)}
.nm-schalter-l{display:inline-flex;align-items:center;gap:var(--sp-2);min-height:44px;font-size:var(--fs-sm);font-weight:500}
.nm-schalter-l.klickbar{cursor:pointer}
.nm-schalter-l>input[type=checkbox]{width:18px;height:18px;margin:0}
.trk-kurve>details>summary.trk-tabelle-k{list-style:none}
.trk-kurve>details>summary.trk-tabelle-k::-webkit-details-marker{display:none}
.trk-kurve>details>summary.trk-tabelle-k::before{content:"";width:6px;height:6px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(-45deg);margin-right:4px}
.trk-kurve>details[open]>summary.trk-tabelle-k::before{transform:rotate(45deg)}
/* ⑧ la vue « Nachträge » du MODÈLE (04.12, M3 tour 2) : tableaux qui tiennent (en-têtes courts, colonnes secondaires
   dans le ⌄), cartes au téléphone, une carte par NT à décider ; ⑨ la vue Los : 6 tuiles + méta, Erfassung lisible */
.nm-nachtraege{container-type:inline-size;display:flex;flex-direction:column;gap:var(--sp-3)}
.nm-tbl-wrap{overflow-x:auto;min-width:0}
.sec.nm .nm-nachtraege .tbl thead th{white-space:nowrap;text-transform:none;letter-spacing:0;font-size:var(--fs-xs);font-weight:600;color:var(--tx-muted)}
.sec.nm .nm-nachtraege .tbl thead th[title]{cursor:help}
.nm-nachtraege .tbl{min-width:0;width:100%}
.nm-nachtraege .nm-mehr-sp{display:none}
.nm-nachtraege [data-testid=nm-register] td:nth-child(4){min-width:12ch;max-width:30ch;white-space:normal}
.nm-nachtraege .nm-auf{width:44px;padding:0 0 0 var(--sp-1);text-align:right}
:root .sec.nm .nm-nachtraege tr.nm-detail>td,:root .sec.nm .nm-nachtraege tbody tr.nm-detail:nth-child(n)>td{background:var(--flaeche-tief);padding:var(--sp-2) var(--sp-3);white-space:normal}
.nm-nachtraege tr.nm-detail .nm-akt{margin-top:var(--sp-2)}
.nm-karten{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:var(--sp-3)}
.nm-karte.kf-item{gap:var(--sp-3)}
.nm-karte-kopf{display:grid;grid-template-columns:auto auto minmax(0,1fr) auto;align-items:center;column-gap:var(--sp-2);row-gap:var(--sp-1)}
.nm-karte-kopf>.kf-chip.rot{grid-column:auto}
.nm-karte-t{min-width:0;font-weight:600;color:var(--tinte);overflow-wrap:break-word}
.nm-karte-betrag{justify-self:end;font-size:var(--fs-md);font-weight:600;color:var(--tinte)}
.nm-karte-felder{display:flex;flex-wrap:wrap;align-items:flex-start;gap:var(--sp-3)}
.nm-karte-felder>[data-tracker=menge-genehmigt]{flex:0 1 auto;margin:0;padding:0;border:0;box-shadow:none;background:none}
.nm-karte-felder>[data-tracker=menge-genehmigt]>b.kf-item-t{font-size:var(--fs-xs);font-weight:500;color:var(--tx-muted)}
.nm-karte-felder>[data-tracker=menge-genehmigt] .tbl :is(th,td){padding:var(--sp-1) 6px}
.nm-grund-l{flex:1 1 260px;max-width:480px;display:flex;flex-direction:column;gap:4px;margin:0}
.nm-grund-l>.inp{min-height:44px;box-sizing:border-box;width:100%}
.nm-akt{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2)}
.nm-akt :is(.btn-dark,.btn-ghost).sm{min-height:44px}
.nm-mehr-d{position:relative}
.nm-mehr-d>summary{list-style:none;display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0;cursor:pointer;font-size:var(--fs-lg);line-height:1}
.nm-mehr-d>summary::-webkit-details-marker{display:none}
.nm-mehr-menue{display:flex;flex-wrap:wrap;gap:var(--sp-2);margin-top:var(--sp-2)}
@container (max-width:620px){
 .nm-nachtraege [data-testid=nm-uebersicht],.nm-nachtraege [data-testid=nm-uebersicht] tbody{display:block;width:auto}
 .nm-nachtraege [data-testid=nm-uebersicht] thead{display:none}
 .nm-nachtraege [data-testid=nm-uebersicht] tr{display:flex;flex-wrap:wrap;align-items:baseline;column-gap:var(--sp-2);row-gap:2px;padding:var(--sp-2) 0;border-bottom:1px solid var(--linie)}
 .sec.nm .nm-nachtraege [data-testid=nm-uebersicht] td:nth-child(n){display:inline;padding:0;border:0;text-align:left;white-space:nowrap;font-size:var(--fs-xs);color:var(--tx-muted);background:transparent}
 .sec.nm .nm-nachtraege [data-testid=nm-uebersicht] td:first-child{flex:1 1 100%;font-size:var(--fs-sm);font-weight:600;color:var(--tinte)}
 .nm-nachtraege [data-testid=nm-uebersicht] td:is(:nth-child(2),:nth-child(3),:nth-child(6),:nth-child(7))::after{content:" " attr(data-k)}
 .sec.nm .nm-nachtraege [data-testid=nm-uebersicht] td:nth-child(n):is(:nth-child(4),:nth-child(5),:nth-child(8),:nth-child(10)){display:none}
 .sec.nm .nm-nachtraege [data-testid=nm-uebersicht] td.nm-ue-gen{margin-left:auto;color:var(--tinte);font-weight:600}
 .nm-nachtraege [data-testid=nm-uebersicht] td.nm-ue-gen::before{content:attr(data-k) " "}
 .nm-nachtraege [data-testid=nm-register],.nm-nachtraege [data-testid=nm-register] tbody{display:block;width:auto}
 .nm-nachtraege [data-testid=nm-register] thead{display:none}
 .nm-nachtraege [data-testid=nm-register] tr[data-testid=nm-register-zeile]{display:grid;grid-template-columns:auto minmax(0,1fr) auto;grid-template-areas:"nr st auf" "lp lp bt" "kt kt bt";column-gap:var(--sp-2);row-gap:2px;padding:var(--sp-2) 0;border-bottom:1px solid var(--linie)}
 .sec.nm .nm-nachtraege [data-testid=nm-register] tr td:nth-child(n){display:none;padding:0;border:0;background:transparent;white-space:normal;text-align:left;max-width:none;min-width:0}
 .sec.nm .nm-nachtraege [data-testid=nm-register] tr td:nth-child(1){display:block;grid-area:nr;font-weight:600;color:var(--tinte)}
 .sec.nm .nm-nachtraege [data-testid=nm-register] tr td:nth-child(9){display:block;grid-area:st}
 .sec.nm .nm-nachtraege [data-testid=nm-register] tr td:nth-child(2){display:block;grid-area:lp;font-size:var(--fs-xs);color:var(--tx-muted)}
 .sec.nm .nm-nachtraege [data-testid=nm-register] tr td:nth-child(3){display:block;grid-area:lp;padding-left:8ch;font-size:var(--fs-xs);color:var(--tx-muted)}
 .sec.nm .nm-nachtraege [data-testid=nm-register] tr td:nth-child(4){display:block;grid-area:kt;font-size:var(--fs-sm)}
 .sec.nm .nm-nachtraege [data-testid=nm-register] tr td:nth-child(7){display:block;grid-area:bt;align-self:center;text-align:right;font-weight:600;color:var(--tinte)}
 .sec.nm .nm-nachtraege [data-testid=nm-register] tr td.nm-auf{display:block;grid-area:auf}
 .nm-nachtraege [data-testid=nm-register] tr.nm-detail{display:block}
 .sec.nm .nm-nachtraege [data-testid=nm-register] tr.nm-detail>td:nth-child(n){display:block}
 .nm-karte-kopf{grid-template-columns:auto minmax(0,1fr) auto}
 .nm-karte-t{grid-column:1/-1;grid-row:2}
 .nm-grund-l{max-width:none}
 .nm-akt>.btn-dark{flex:1 1 auto;justify-content:center}
}
.trl-meta{display:flex;flex-wrap:wrap;gap:2px var(--sp-3);margin:var(--sp-1) 0 var(--sp-3);color:var(--tx-muted)}
.trl-meta b{font-weight:600;color:var(--tinte)}
.sec.nm [data-testid=trl-brutto]{min-width:100px;width:100px;text-align:right;font-variant-numeric:tabular-nums}
.sec.nm [data-testid=lv-ln-erfassen]>summary{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 var(--sp-3);border:1px solid var(--linie);border-radius:var(--r-m);background:var(--flaeche);color:var(--tinte);font-size:var(--fs-sm);font-weight:600;text-decoration:none;cursor:pointer;list-style:none;margin-top:var(--sp-3)}
.sec.nm [data-testid=lv-ln-erfassen]>summary::-webkit-details-marker{display:none}
.nm-karte-kopf>.kf-chip{justify-self:start}
@container (max-width:620px){.nm-akt>.btn-dark{flex:1 1 0;min-width:0}.nm-akt>.btn-ghost{flex:0 1 auto}}
@container (max-width:620px){.nm-akt{flex-wrap:nowrap;gap:var(--sp-2)}.nm-akt>:is(.btn-dark,.btn-ghost){flex:1 1 0;min-width:0;white-space:nowrap;justify-content:center;gap:4px;padding-left:6px;padding-right:6px;font-size:var(--fs-sm)}.nm-akt>:is(.btn-dark,.btn-ghost)>.linien-icon{width:14px;height:14px}.nm-akt>.nm-mehr-d{flex:none}}
.sec.nm [data-testid=lv-ln-erfassen]>summary{width:max-content;max-width:100%}
.sec.nm [data-testid=trl-bemerkung]{width:110px}
.sec.nm .trk-tbl:has([data-testid=trl-brutto]) :is(th,td){padding-left:5px;padding-right:5px}
/* un tableau plus large que son cadre le DIT : barre de défilement toujours visible (pas de dégradé : plafond de la charte, 175) */
.sec.nm .table-scroll{overflow-x:auto;scrollbar-width:auto;scrollbar-color:var(--linie) transparent}
/* le Cockpit au téléphone (accord M3, 04.12) : chaque Los est replié — titre + un bouton qui dit % Rest et Alarme */
.trk-los-zeigen{display:none}
.trk-losblock{container-type:inline-size}
@media (max-width:620px){
 .trk-los-zeigen{display:inline-flex;align-items:center;justify-content:center;min-height:44px;width:100%;margin-top:var(--sp-2)}
 .trk-losblock:not(.auf)>:not(.trk-titel):not(.trk-los-zeigen){display:none}
}
/* ⑩ int15 (revue de l'app réelle, clés de prod, 04.12) */
/* #1 une seule carte par Bereich : Register / Preiskatalog posés à plat dans la carte, le titre de la carte dit le Bereich */
.rf-qm-projekte[data-pj-gruppe=register] .sec-b>.kf-item.pj-rg,.rf-qm-projekte[data-pj-gruppe=katalog] .sec-b>.kf-item.pj-kat{border:0;border-radius:0;box-shadow:none;background:transparent;padding:0}
.rf-qm-projekte[data-pj-gruppe=register] .kf-item.pj-rg>.kf-item-h,.rf-qm-projekte[data-pj-gruppe=katalog] .kf-item.pj-kat>.kf-item-h{display:none}
.rf-qm-projekte[data-pj-gruppe=lnversand]>section.sec:has(>.sec-h>.sec-t[data-pj-karte]){display:none}
/* #20 Register : la phrase en texte courant (14 px, gris), son icône EN LIGNE ; les numéros sans projet en jetons qui
   s'enchaînent (jamais empilés) ; une seule recherche sur l'écran — celle du registre */
.rf-qm-projekte .pj-notiz{display:block;font-size:var(--fs-sm);line-height:1.5;color:var(--tx-muted)}
.rf-qm-projekte .pj-notiz>.linien-icon{display:inline-block;vertical-align:-3px;margin-right:6px}
.rf-qm-projekte .kf-lt-akt.pj-vorschlaege{display:flex;flex-wrap:wrap;gap:var(--sp-2)}
.rf-qm-projekte .kf-lt-akt.pj-vorschlaege>button{flex:0 0 auto;width:auto;min-height:36px;font-size:var(--fs-sm);font-weight:500}
@media(pointer:coarse),(max-width:640px){.rf-qm-projekte .kf-lt-akt.pj-vorschlaege>button{min-height:44px}}
/* train 17 E (M3) : la recherche globale reste sur le Register comme sur les autres écrans ; le champ du Register filtre son tableau */
.rf-qm-projekte .pj-rg-suche .inp{min-height:44px;box-sizing:border-box}
/* #21 tableau du registre : A-Nr à gauche comme son en-tête, jamais coupée dans un numéro ; Wochen sur une ligne */
.rf-qm-projekte .pj-rg-tabelle td.pj-rg-anr{text-align:left}
.pj-nw{white-space:nowrap}
.rf-qm-projekte .pj-rg-tabelle td[data-lbl]:last-child{white-space:nowrap}
/* #22 Preiskatalog : « Kunde » en .lbl de la maison, champ 44 px, état vide */
.rf-qm-projekte .pj-kat-kunde .inp{min-height:44px;box-sizing:border-box}
.pj-leer{margin-top:var(--sp-2)}
/* #18 liste : étiquettes Soll / Ist / Abweichung lisibles (12 px), titres de rangée = taille du titre de carte */
.shell .rf-qm-projekte .pj-zeile .pj-mz .lbl,.pj-zeile .pj-mz .lbl{font-size:var(--fs-xs)}
.kf-liste.pj-zeilen .pj-zeile-kopf>b.kf-item-t{font-size:var(--fs-sm)}
.rf-qm-projekte .fsearch-ic{font-size:0;width:18px;height:18px;flex:none;color:var(--tx-muted);background:currentColor;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.8' stroke-linecap='round'%3E%3Ccircle cx='11' cy='11' r='7'/%3E%3Cpath d='m20 20-4-4'/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.8' stroke-linecap='round'%3E%3Ccircle cx='11' cy='11' r='7'/%3E%3Cpath d='m20 20-4-4'/%3E%3C/svg%3E") center/contain no-repeat}
/* #19 téléphone : « Neues Projekt » devient un bouton-icône 44 px dans l'en-tête ; le chevron centré sur la hauteur */
@media(max-width:620px){
 .rf-qm-projekte .sec>.sec-h:has(.pj-knopf-t){flex-wrap:nowrap}
 .rf-qm-projekte .sec>.sec-h>.sec-act>button:has(.pj-knopf-t){width:44px;min-width:44px;height:44px;padding:0;justify-content:center}
 .pj-knopf-t{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
}
@container (max-width:720px){
 .kf-liste.pj-zeilen>.kf-item.pj-zeile{grid-template-columns:20px repeat(3,minmax(0,1fr)) 20px;grid-template-areas:"ic kopf kopf kopf ch" "budget budget budget budget ch" "soll soll ist abw ch"}
 .pj-zeile-chevron{align-self:center}
}
/* #11 Baustellen : numéros rattachés en jetons de la maison (pa2), « zuordnen » sur la ligne de base de son champ */
.rf-qm-projekte .uk-fakten{display:flex;flex-wrap:wrap;gap:var(--sp-2)}
.rf-qm-projekte .uk-fakten>span:not(.fns){display:inline-flex;align-items:center;gap:4px;min-height:32px;padding:0 4px 0 var(--sp-3);border:1px solid var(--linie);border-radius:var(--r-s,6px);background:var(--flaeche);font-size:var(--fs-sm);font-weight:400;color:var(--tinte);line-height:1}
.rf-qm-projekte .uk-fakten>span>.pj-weg{min-width:28px;min-height:28px;display:inline-flex;align-items:center;justify-content:center}
.rf-qm-projekte .sec .fgrid{align-items:end}
.rf-qm-projekte .sec .fgrid>.fakt{align-self:end;display:flex;align-items:flex-end;gap:var(--sp-2)}
.rf-qm-projekte .sec .fgrid>.fakt>button{min-height:44px}
.shell .rf-qm-projekte .sec .fgrid .inp:not(.jw),.shell .rf-qm-projekte .pj-kat-kunde input.inp:not(.jw),.shell .rf-qm-projekte .pj-rg-suche input.inp:not(.jw),.shell .rf-qm-projekte .kf-item label.lbl>.inp:not(.jw){min-height:44px;box-sizing:border-box}
.rf-qm-projekte .sec .fgrid.pj-bst-hand{grid-template-columns:minmax(0,1fr) auto}
.rf-qm-projekte .sec .fgrid.pj-bst-hand>.f2{grid-column:auto}
/* textes d'explication : une ligne de texte, pas une boîte pointillée (#11 #12 #15 #16) */
.rf-qm-projekte .fns.pj-erkl{display:block;font-size:var(--fs-sm);color:var(--tx-muted);margin:0 0 var(--sp-2)}
/* #12 SOLL : au téléphone, seules les fonctions renseignées ; « + Funktion » montre le reste */
.pj-sm-mehr{display:none}
@container (max-width:819px){
 .pj-sm:not(.alle) .pj-sm-spalte[data-leer]{display:none}
 .pj-sm-mehr{display:inline-flex;align-items:center;gap:6px;min-height:44px;margin-top:var(--sp-2)}
}
/* #14 Verlauf : titre en capitales, chiffres en casse normale à côté ; KW / Monat / Jahr en commande segmentée */
.rf-qm-projekte .sec-t>.pj-sec-zahl{text-transform:none;letter-spacing:0;font-weight:400;color:var(--tx-muted);font-size:var(--fs-sm);margin-left:var(--sp-2)}
.rf-qm-projekte .pj-tabs.pj-seg{display:inline-flex;gap:0;padding:2px;border:1px solid var(--linie);border-radius:var(--r-m);background:var(--flaeche-tief)}
.rf-qm-projekte .pj-tabs.pj-seg>button{min-height:40px;min-width:56px;padding:0 var(--sp-3);border:0;border-radius:calc(var(--r-m) - 2px);background:transparent;color:var(--tx-muted);font-size:var(--fs-sm);font-weight:500;box-shadow:none}
.rf-qm-projekte .pj-tabs.pj-seg>button.on{background:var(--flaeche);color:var(--tinte);font-weight:600;box-shadow:var(--sh-1)}
.rf-qm-projekte .sec-h>.fns{letter-spacing:0;text-transform:none}
.shell .rf-qm-projekte .table-scroll .tbl thead th:nth-child(n){background:var(--grund)}
.rf-qm-projekte .ts-karten .pj-rg-chev{display:inline-block;margin-right:6px}
/* #15 #16 titres de rangée ≤ titre de carte ; une seule action principale par carte : « Als Nachtrag erfassen » est
   secondaire dans la liste des candidats ; boutons d'une même rangée à la même hauteur (44 px) */
.rf-qm-projekte .sec .kf-liste>.kf-item>.kf-item-h>.kf-item-t{font-size:var(--fs-sm);font-weight:600}
.rf-qm-projekte .kf-liste>.kf-item.orange .fgrid{grid-template-columns:minmax(0,1fr) auto}
.rf-qm-projekte .kf-liste>.kf-item.orange .fakt>.btn-dark{background:var(--flaeche);color:var(--tinte);border:1px solid var(--linie);box-shadow:none}
.rf-qm-projekte .kf-liste>.kf-item.orange .fakt>.btn-dark:hover{border-color:var(--akzent)}
.shell .rf-qm-projekte .pj-nt-akt>:is(.btn-dark,.btn-ghost),.shell .rf-qm-projekte .pj-nt-akt>.pj-nt-sek>:is(.btn-ghost,.btn-dark),.shell .rf-qm-projekte [data-anker=chefin-nachtrag]>.kf-lt-akt>button{min-height:44px;box-sizing:border-box}
[data-anker=chefin-nachtrag]>.kf-item-z>.fns{display:inline}
/* #17 sombre : le bouton principal reste PLEIN (or de la maison, texte foncé), jamais beige pâle */
/* train 17 (M3) : --akzent sombre = primSoft, un beige qui se lit « désactivé ». Le bouton principal prend l'or PLEIN de la
   palette (C.prim, celui du clair), texte --akzent-tinte : contraste ≈ 7:1 (AA), aspect actif. Porté par un jeton local. */
[data-theme=dark] :is(.rf-qm-projekte,.sec.nm,[data-testid=lv-lose]){--pj-prim:${C.prim}}
[data-theme=dark] :is(.rf-qm-projekte,.sec.nm,[data-testid=lv-lose]) :is(.btn-dark,.btn-prim):not(:disabled){background:var(--pj-prim);border-color:var(--pj-prim);color:var(--akzent-tinte);opacity:1;font-weight:600;box-shadow:none}
[data-theme=dark] :is(.rf-qm-projekte,.sec.nm,[data-testid=lv-lose]) :is(.btn-dark,.btn-prim):not(:disabled):hover{filter:brightness(1.08)}
[data-theme=dark] .rf-qm-projekte .kf-liste>.kf-item.orange .fakt>.btn-dark{background:var(--flaeche);color:var(--tinte);border-color:var(--linie)}
/* #25 sombre : les indications de champ lisibles (AA) */
[data-theme=dark] .rf-qm-projekte .inp::placeholder,[data-theme=dark] .sec.nm .inp::placeholder{color:var(--tx-muted);opacity:1}
.shell .rf-qm-projekte label.pj-lw-feld>.lbl,.rf-qm-projekte label.pj-lw-feld>.lbl{font-size:var(--fs-xs);font-weight:600;text-transform:uppercase;letter-spacing:.06em;color:var(--tx-muted)}
/* #16 « Grund der Entscheidung » : étiquette comme les autres champs (capitales, discrète) ; la saisie garde sa casse */
.shell .rf-qm-projekte .kf-item label.lbl{font-size:var(--fs-xs);font-weight:600;text-transform:uppercase;letter-spacing:.06em;color:var(--tx-muted)}
.shell .rf-qm-projekte .kf-item label.lbl>.inp{text-transform:none;letter-spacing:normal;font-weight:400;color:var(--tinte)}
/* #15 pas de double trait entre l'en-tête de carte et la première rangée */
.rf-qm-projekte .sec-b>.kf-liste:first-child>.kf-item:first-child{border-top-color:transparent}
/* #16 la bulle du commentaire sur la ligne de son texte */
.rf-qm-projekte .kf-item-z>.fns:has(>.linien-icon){display:inline-flex;align-items:center;gap:4px}
.rf-qm-projekte .sec-b>.kf-liste:first-child>.kf-item:first-child{padding-top:0}
/* #20 téléphone : les numéros proposés en jetons qui se suivent, pas un bouton par ligne */
.shell .rf-qm-projekte .kf-lt-akt.pj-vorschlaege{flex-direction:row;flex-wrap:wrap;align-items:flex-start}
@media(max-width:640px){.shell .rf-qm-projekte .kf-lt-akt.pj-vorschlaege>button{padding:0 var(--sp-2);gap:4px;font-size:var(--fs-xs)}}
/* #22 « Kunde » du Preiskatalog : la même étiquette que les autres champs */
.shell .rf-qm-projekte .pj-kat-kunde>.lbl{font-size:var(--fs-xs);font-weight:600;text-transform:uppercase;letter-spacing:.06em;color:var(--tx-muted)}
/* revue M3 13:38 (c) : « Menge genehmigt » et « Grund der Entscheidung » des cartes de décision en étiquette de champ */
.shell :is(.rf-qm-projekte,.sec.nm) [data-tracker=menge-genehmigt]>.kf-item-t,.shell .sec.nm .nm-grund-l>.lbl{font-size:var(--fs-xs);font-weight:600;text-transform:uppercase;letter-spacing:.06em;color:var(--tx-muted)}
/* int15 #10 : un pas entre « Noch kein LV » et le bouton d'import */
[data-testid=lv-lose]>.sec-b>.hint+label.btn-ghost{margin-top:var(--sp-3)}
/* 390 : le sous-titre passe sous le titre ; KW / Monat / Jahr sur sa ligne, pleine largeur, segments égaux ;
   les Baustellen proposées lisent leur texte à gauche */
@media(max-width:620px){
 .rf-qm-projekte .sec-t>.pj-sec-zahl{display:block;margin:2px 0 0}
 .rf-qm-projekte .sec>.sec-h:has(.pj-seg){flex-wrap:wrap}
 .rf-qm-projekte .sec>.sec-h>.sec-act:has(>.pj-seg){flex:1 0 100%;margin:0;padding:0 var(--sp-3) var(--sp-3)}
 .rf-qm-projekte .pj-tabs.pj-seg{display:flex;width:100%}
 .rf-qm-projekte .pj-tabs.pj-seg>button{flex:1 1 0}
 .rf-qm-projekte .sec .kf-lt-akt>button.btn-ghost{justify-content:flex-start;text-align:left}
}
.rf-qm-projekte .pj-sm-zelle>.pj-sm-mlbl{white-space:nowrap}
/* ===== train 17 (M3, 15:45Z) ===== */
/* #11 « zuordnen » sur la ligne de son champ : la maison met .fakt en pleine ligne (.fgrid .fakt{grid-column:1/-1}) */
.rf-qm-projekte .sec .fgrid.pj-bst-hand>.fakt{grid-column:auto}
/* #11 #16 les boutons d'une carte à 44 px : propositions de Baustellen, « Nachtrag frei erfassen », « + Funktion » */
.shell .rf-qm-projekte .sec-b>.kf-lt-akt>.btn-ghost.sm,.shell .rf-qm-projekte .sec-b>.pj-abstand>.btn-ghost.sm,.shell .rf-qm-projekte .sec-b>.fgrid>.fakt>.btn-ghost.sm{min-height:44px;box-sizing:border-box}
/* A la liste des Nachtrag-Kandidaten (et des Nachträge) se lit dans la page : la borne de la maison sur .kf-liste
   (min(60vh,560px), défilement interne sans indice) est levée dans les cartes du projet, comme pour .pj-zeilen */
.shell .rf-qm-projekte .sec-b>.kf-liste,.rf-qm-projekte .sec-b>.kf-liste{max-height:none;overflow:visible}
.shell .rf-qm-projekte .sec-b:has(>.kf-liste),.rf-qm-projekte .sec-b:has(>.kf-liste){max-height:none;overflow:visible}
/* C les champs date comme les autres champs : même bord (--rf-qm-feld), même rayon, indication droite et discrète ;
   dans SOLL, la ligne d'aide ne touche plus les dates */
.shell .rf-qm-projekte .inp.datum-feld:not(.jw){border:1px solid var(--rf-qm-feld);border-radius:10px;background:var(--flaeche)}
.rf-qm-projekte .datum-feld.leer .datum-anzeige,[data-theme=dark] .rf-qm-projekte .datum-feld.leer .datum-anzeige{font-style:normal;color:var(--tx-muted)}
.rf-qm-projekte .fgrid+.fns.pj-erkl{margin-top:var(--sp-2)}
/* D 390 : en carte, la cellule A-Nr est un flex « space-between » — les numéros restent ensemble, à droite de leur étiquette */
.rf-qm-projekte .pj-rg-tabelle td.pj-rg-anr{justify-content:flex-start;flex-wrap:wrap;column-gap:.3em}
.rf-qm-projekte .pj-rg-tabelle td.pj-rg-anr>.pj-nw:first-of-type{margin-left:auto}
/* V-C2-6 deux graisses par carte : 400 pour le texte, 600 pour ce qui se distingue (titre de carte, montants, boutons,
   étiquettes de champ, puces). Les 500 / 650 / 700 / 800 de la maison sont ramenés à l'une des deux. Bornées à .rf-qm-projekte
   (revue train 18) : les deux racines de ProjekteBereich la portent, seul hôte de NachtragModellPanel et LvLosePanel. */
.shell .rf-qm-projekte ${MEINE_KARTEN} :is(.sec-t,b,strong,th,dt,td.b,.kf-item-t,button,summary,label,.kf-chip,.lbl,.pj-rg-name,.pj-balken-t,.trk-k-wert,.trk-titel,.trk-hb-text,.trk-st,.trk-k-label,tfoot td,td.trk-rot,tr.trk-summe>td,.tbl-karten tbody td:first-child){font-weight:600}
.shell .rf-qm-projekte ${MEINE_KARTEN} :is(.pj-mz .lbl,summary.pj-hilfe-k,.pj-seg>button:not(.on),.pj-sec-zahl,.fns,.hint,p,dd,.pj-rg-zahl,.trk-hb-ok .trk-st,.trk-hb-ok .trk-hb-text){font-weight:400}
/* Audit 05.12 (carte de prod, profil lnb en lecture seule) : la règle de la refonte (qm.js, .inp:not(.jw):not(.datum-feld))
   repeint tout champ en blanc et à l'encre pleine — un champ VERROUILLÉ (disabled/readonly) se lisait comme un champ à remplir.
   Sur les cartes de M11 : fond du grund, encre atténuée, bord en tirets — « ici on lit, on n'écrit pas ». */
.shell .rf-qm-projekte ${MEINE_KARTEN} :is(input,select,textarea).inp:not(.jw):is(:disabled,[readonly]){background:var(--grund);color:var(--tx-muted);border-style:dashed;cursor:not-allowed}
/* … et le crayon de « Ist (h) » (« Editierbar ») ne promet rien à qui ne peut pas écrire : caché quand les champs Ist sont verrouillés. */
.shell .rf-qm-projekte section.sec:has([data-zeile=ist] input:disabled):not(:has([data-zeile=ist] input:not(:disabled))) :is(.pj-sm-legende .pj-sm-lbl,.pj-sm-mlbl)>svg.linien-icon{display:none}
`;
