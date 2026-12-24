// ============================================================
//  23.12.2026 · LANGE TEXTE am Tablet und am Rechner (Chef : « Il y a plein d'autres défauts
//  de CSS. Tu dois les corriger tous. »). Chaque règle vient d'une image regardée à 768 ou
//  1440 px avec de longs noms inventés. Aucune règle sur le menu, la barre du bas ou les
//  onglets de Zentrale. Jetons seulement, aucune couleur, aucun !important.
//  S'accroche juste avant bueroEcrans.js (qui reste la dernière pièce) : gagne à poids égal, sauf où l'écran pèse plus
//  (alors la classe est doublée).
// ============================================================
export const LANGE_TEXTE_1223_CSS = `
/* LANGE-TEXTE 23.12 ① partout : le texte entier, aligné comme on le lit */
.shell .antrag-body .linkbtn{text-align:start;padding-inline:0}
.shell .content .kf-chip.kf-chip{padding-block:.1875rem;line-height:1.3;height:auto}
.shell .content td>.kf-chip.kf-chip{border-radius:var(--r-m)}
.shell .content .mat-verf .kf-item-h>.linkbtn{height:auto;margin:0;justify-content:flex-start;text-align:start;gap:var(--sp-2)}
@media (min-width:641px){.shell .dispo-cockpit .drow>.b.w150{flex:1 1 9.375rem}}
@media (min-width:641px){.shell .rf-lohn-monat .drow>.b.w150{flex:0 1 26rem;width:auto}}
.shell .vw-tbl td>.linkbtn{white-space:nowrap}
.shell .stk .sec-h .st-sortl{white-space:nowrap;flex:0 0 auto}
.shell .sec-h>.sec-n+.sec-t:last-child{flex-basis:0}
.shell .drow.taa-row>.w150.dchip{flex:0 0 auto;width:auto}
.shell .drow.taa-row>.w150.dchip>.wchip{width:auto}
.shell .vlf-e-m>.kf-chip{column-gap:.3125rem}
.shell .rf-komm-wa .wax-list>.wax-row{flex:0 0 auto}
.shell .rf-komm-wa .wax-tag{white-space:nowrap;flex:0 0 auto}
/* longs noms : la colonne du nom d'abord, les pastilles sur plusieurs lignes sans coins ovales */
.shell .content .tbl.loehne:not(.tbl-karten) tbody td.b:first-child{min-width:11rem}
.shell .content .stamm-mitarbeiter .ma-name-feld>.inp{min-width:min(24rem,60vw)}
@media (min-width:1025px){.shell .content .tbl.loehne tbody td.b:first-child{min-width:11rem}.shell .content tr[data-anker="fzbedarf-zeile"]>td:nth-child(2){min-width:15rem}}
.shell .wis-rang-t,.shell .wis-rang-b{font-size:var(--fs-sm)}
.shell .rf-komm-wa .wax-tagz>.btn-ghost{white-space:nowrap;flex:0 0 auto}
.shell .rf-komm-wa .conf-badge{white-space:nowrap;flex:0 0 auto}
.shell .v2e-karte>ul{font-size:var(--fs-sm);line-height:1.5}
.shell .kf-lt.stk .uk-fakten{align-items:center}
.shell .ub-fall>details>summary{font-size:var(--fs-sm)}
.shell .stk .tbl.tbl-karten tbody td.b:first-child{min-width:12rem}
.shell .content .kf-lt.stk.stk.stk .sec-b>.drow>.wchip.wchip{border-radius:var(--r-m)}
.shell .content .kf-lt.stk.stk.stk .tbl-karten td>.wchip.wchip{border-radius:var(--r-m);white-space:normal}
@media (min-width:641px){.shell .wb-bilanz .dayblk>.drow>.b.w150{flex:0 0 15rem;width:auto}}
.shell .content .mat-verf.mat-verf>.sec>.sec-h>.sec-t{font-size:var(--fs-md);letter-spacing:.02em}
.shell .dz-tabelle td:first-child{white-space:nowrap}
.shell .content .dz-tabelle .tbl>*>tr>:last-child{border-inline-start:1px solid var(--linie-weich)}
.shell .tb-mzf .tb-mzf-neben{align-items:start}
/* ② rien ne se touche */
.shell .rf-verwaltung-speicher .sec-b>.chk{margin-block:var(--sp-3)}
.shell .rf-personal-schulungen .conf-pill:has(+.conf-pill){margin-inline-end:var(--sp-2)}
.shell .conf-pill+.conf-pill{margin-block-start:var(--sp-1)}
.shell .co-finanzen .fsearch-bar{margin-bottom:var(--sp-3)}
.shell .rf-komm-df .sec-h>.sec-act:has(>.btn-ghost){display:inline-flex;gap:var(--sp-2)}
.shell .kos-vpf-z{padding-bottom:var(--sp-2)}
.shell [data-anker="lohn.buero-personal"] .sec-b>.lbl{margin-inline-end:var(--sp-4)}
.shell .stk .sec-b>details>summary{min-height:var(--tap,44px);display:flex;align-items:center;gap:var(--sp-2)}
.shell .stk .sec-b>.tbl-wrap+.sec{margin-top:var(--sp-4)}
.shell .ps1215-tor>.v2hz{margin-top:var(--sp-4)}
.shell .rf-kraft .zvh{margin-bottom:var(--sp-4)}
.shell .content .mat-verf .table-scroll+.btn-ghost{margin-top:var(--sp-3)}
.shell .content div:has(>.table-scroll)>.table-scroll+.no-print:has(>.kf-lt-akt){margin-top:var(--sp-3)}
.shell .uk-karte>.uk-kopf+.warnrow{margin-top:var(--sp-2)}
/* ④ rien ne saute : tant qu'un bloc de l'écran montre son squelette, les bandes du bas gardent leur place sans se montrer ;
   elles étaient peintes sous le squelette, puis poussées hors de l'écran par le contenu */
.shell .content:has(>:is(.skel-karte,.koo-skel,.vlf-skel),>.kf-lt.stk>.sec:only-child>.sec-b>.skel-karte,>.kf-lt.stk>.sec>.sec-b[aria-busy="true"],>.rf-qm-projekte [aria-busy="true"])>:is([data-anker="zwilling.modul-band"],[data-anker="t45-5.gf-abteilung-steuerung"],.jd-band-ende){visibility:hidden}
.shell [data-anker="auditmappe.schirm"]:has(>[data-anker="auditmappe.laedt"])~:where(div,section,details,button,p){visibility:hidden}
/* « Mein digitaler Zwilling » : tant que les étapes sont lues, ce qui suit garde sa place sans se montrer */
.content .tb-mzf>.tb-mzf-hinweis~:not([data-anker="mein-zwilling.leer"],:has([data-anker="mein-zwilling.leer"])){visibility:hidden}
/* « Meine Aufgaben », liste pas encore lue : un écran de place, comme à partir de 768 (koordination.js) */
@media (max-width:767.98px){.content>.aufg:has(>.aufg-leer){margin-bottom:100svh}}
/* ③ tablette : une colonne au lieu de deux trop étroites, 44 px pour le doigt */
@media (max-width:1024px){
 .shell .content .rf-komm-wa .wax-tagz{gap:var(--sp-2)}
 .shell .content .rf-komm-wa .wax-tagz>:is(.wax-tagn,.wax-tagst){min-width:0;flex:0 1 auto;width:auto}
 .shell .content .rf-komm-wa .wax-tagz>.wax-tagn{flex:0 0 5.5rem}
 .shell .antrag-row>.antrag-btns{flex:1 1 100%}
 .shell .mat-mod td:nth-child(2)>.gf,.shell .mat-mod td:nth-child(6)>.gf{min-width:15rem}
 .shell .content .ki-zeile>.ki-betrag{gap:var(--sp-2);align-items:baseline}
 .shell .content .ef-akt>.ef-btn,.shell .content .kf-lt-akt>:is(.bst-ok,.bst-nein),.shell .content .zp-aktion{min-height:var(--tap,44px)}
}
/* ⑤ téléphone : les deux champs du filtre « Meine Aufgaben » étaient écrasés à 80 px ; la croix de la Verteilung à 44 */
@media (max-width:40rem){.shell .content .aufg-filter .aufg-tf>.inp{flex:0 0 auto;width:11rem;max-width:none}}
/* ⑥ recherche au téléphone : Favoriten et « Zuletzt geöffnet » au même retrait que le champ et l'indice (styles.js .modal>.inp : 22 px, 12 px au téléphone) */
@media (max-width:47.99rem){.shell .modal.suche-modal>.suche-merk{margin-inline:1.375rem}.shell .modal.suche-modal>.suche-merk:last-child{margin-bottom:var(--sp-3)}}
@media (max-width:640px){.shell .modal.suche-modal>.suche-merk{margin-inline:.75rem}}
/* ⑦ Datencenter : « Von » et « Stand » étaient sous la colonne fixe des gestes ; le nom du fichier va à la ligne, les gestes se rangent par deux */
@media (min-width:641px) and (max-width:1759px){
 .shell .kf-lt.rf-dispo-datencenter .dz-tabelle .tbl.tbl>tbody>tr>td.b{min-width:10.5rem;max-width:10.5rem;overflow-wrap:break-word}
 .shell .content [data-anker="datencenter"] .dz-tabelle td:last-child>.kf-lt-akt{display:grid;grid-template-columns:5rem 5.5rem;justify-content:start;justify-items:start;gap:0 var(--sp-1);min-width:10.75rem}
 .shell .content [data-anker="datencenter"] .dz-tabelle .kf-lt-akt>.linkbtn{white-space:nowrap}
 .shell .content .dz-tabelle td[data-l="Stand"]>.jw{width:9rem;min-width:0}
}
/* ⑧ tablette : le quatrième chiffre reste sur la rangée ; les deux champs du filtre se partagent la leur */
@media (min-width:641px) and (max-width:1024px){
 .shell .ko-schirm .kpis>.kpi,.shell .ko-schirm .kf-lt-betraege>.kf-lt-b{flex-basis:9.375rem}
 .shell .content .aufg-filter>.aufg-tf{flex:1 1 40%;min-width:0}
 .shell .content .aufg-filter>.aufg-tf>.inp{flex:1 1 0;width:0;min-width:0;max-width:none}
}
.zvr-kopf-zeile>.zvr-zu{min-width:var(--tap,44px);min-height:var(--tap,44px)}
/* ---- fin LANGE-TEXTE 23.12 ---- */
`;
