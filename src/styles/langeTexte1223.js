// ============================================================
//  24.12.2026 · L'INTÉRIEUR DES PAGES (Chef : « corriger tous les défauts de CSS »). Extrait de la feuille du même nom de
//  c4/css-tout-1223 : à la réunion des deux têtes, prendre celle de c4/css-spruenge-tel-1223, qui contient tout ceci.
//  Aucune règle sur l'en-tête, le menu, la barre du bas ou la Begrüßung. Jetons seulement, aucun !important.
//  S'accroche juste avant bueroEcrans.js, qui reste la dernière pièce.
// ============================================================
export const LANGE_TEXTE_1223_CSS = `
/* LANGE-TEXTE 23.12 : Datencenter */
.shell .dz-tabelle td:first-child{white-space:nowrap}
.shell .content .dz-tabelle .tbl>*>tr>:last-child{border-inline-start:1px solid var(--linie-weich)}
/* ④ rien ne saute : tant qu'un bloc de l'écran montre son squelette, les bandes du bas gardent leur place sans se montrer ;
   elles étaient peintes sous le squelette, puis poussées hors de l'écran par le contenu */
.shell .content:has(>:is(.skel-karte,.koo-skel,.vlf-skel),>.kf-lt.stk>.sec:only-child>.sec-b>.skel-karte,>.kf-lt.stk>.sec>.sec-b[aria-busy="true"],>.rf-qm-projekte [aria-busy="true"])>:is([data-anker="zwilling.modul-band"],[data-anker="t45-5.gf-abteilung-steuerung"],.jd-band-ende){visibility:hidden}
.shell [data-anker="auditmappe.schirm"]:has(>[data-anker="auditmappe.laedt"])~*{visibility:hidden}
/* « Mein digitaler Zwilling » : tant que les étapes sont lues, ce qui suit garde sa place sans se montrer */
.content .tb-mzf>.tb-mzf-hinweis~*{visibility:hidden}
/* « Meine Aufgaben », liste pas encore lue : un écran de place, comme à partir de 768 (koordination.js) */
@media (max-width:767.98px){.content>.aufg:has(>.aufg-leer){margin-bottom:100svh}}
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
/* ---- fin LANGE-TEXTE 23.12 ---- */
`;
