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
@media(min-width:1100px){.sec .fgrid.pj-soll-felder{grid-template-columns:repeat(6,minmax(0,1fr))}.sec .fgrid.pj-soll-felder>.f2{grid-column:span 2}}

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
 .kf-item.pj-reg [data-tracker=zeilen] tr td{background:none}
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
 .kf-item.pj-reg [data-tracker=uebersicht] tr td{background:none}
 .pj-reg-filter>.lbl{flex:1 1 140px}
}
`;
