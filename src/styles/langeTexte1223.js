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
.shell :where(.content,.modal) .antrag-body .linkbtn{text-align:start;padding-inline:0}
.shell .content .kf-chip.kf-chip{padding-block:.1875rem;line-height:1.3;height:auto}
.shell .content td>.kf-chip.kf-chip{border-radius:var(--r-m)}
.shell .content .mat-verf .kf-item-h>.linkbtn{height:auto;margin:0;justify-content:flex-start;text-align:start;gap:var(--sp-2)}
@media (min-width:641px){.shell :where(.content,.modal) .dispo-cockpit .drow>.b.w150{flex:1 1 9.375rem}}
@media (min-width:641px){.shell :where(.content,.modal) .rf-lohn-monat .drow>.b.w150{flex:0 1 26rem;width:auto}}
.shell :where(.content,.modal) .vw-tbl td>.linkbtn{white-space:nowrap}
.shell :where(.content,.modal) .stk .sec-h .st-sortl{white-space:nowrap;flex:0 0 auto}
.shell :where(.content,.modal) .sec-h>.sec-n+.sec-t:last-child{flex-basis:0}
.shell :where(.content,.modal) .drow.taa-row>.w150.dchip{flex:0 0 auto;width:auto}
.shell :where(.content,.modal) .drow.taa-row>.w150.dchip>.wchip{width:auto}
.shell :where(.content,.modal) .vlf-e-m>.kf-chip{column-gap:.3125rem}
/* 24.12., Telefon (MA-TELEFON) : Verlauf in der Schrift des Hauses, wer es war als Text statt als grauer Kasten */
@media (max-width:640px){.shell .content .vlf-liste .vlf-e :is(.vlf-zeit,.vlf-wer-m,.vlf-wandel){font-family:var(--jf)}.shell .content .vlf-liste .vlf-e-m>.kf-chip.kf-chip.kf-chip{display:block;min-height:0;padding:0;border:0;border-radius:0;background:none;text-align:start}.shell .content .vlf-liste .vlf-e-m .vlf-wer-m{display:block;margin-left:0;font-size:var(--fs-sm)}}
/* Zeile mit « Öffnen » : der Text links, der Knopf immer rechts, nie mal so, mal so */
@media (max-width:640px){.shell .content .koo-warnzeile{display:flex;flex-wrap:nowrap;align-items:center;gap:var(--sp-3)}.shell .content .koo-warnzeile>span:first-child{flex:1 1 auto;min-width:0}.shell .content .koo-warnzeile>.grow{display:none}.shell .content .koo-warnzeile>.btn-ghost{flex:none;margin:0}}
/* Material : was fehlt, wo und ab wann steht ganz da, auch bei 360 */
@media (max-width:640px){.shell .content .mat-engpass-card .mat-engpass-kurz.mat-engpass-kurz{display:block;flex:1 1 100%;min-width:0;max-width:100%;overflow:visible;white-space:normal;text-overflow:clip;text-transform:none;letter-spacing:0;font-size:var(--fs-sm);line-height:1.4}.shell .content .mat-engpass-card .mat-engpass-zeile.mat-engpass-zeile{height:auto;max-height:none;overflow:visible}}
/* Pastille que l'on touche, dans une carte de tableau : la surface de 44 px reste, la couleur garde sa hauteur de pastille */
@media (max-width:640px){.shell:not(#tel-tablet):not(#pille) .content td[data-lbl]>.wchip.wchip[role=button]{position:relative;min-height:0;overflow:visible}.shell:not(#tel-tablet):not(#pille) .content td[data-lbl]>.wchip.wchip[role=button]::after{content:"";position:absolute;inset:-10px 0}}
/* Anträge am Telefon : « Ablehnen » und « Genehmigen » nebeneinander, gleich breit ; die Box fasst einen ganzen Antrag mit der Zeile des Zwillings */
@media (max-width:640px){.shell .content .rf-komm-antr .antrag-btns.antrag-btns:has(>.ok){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));justify-content:stretch;gap:8px}.shell .content .rf-komm-antr .antrag-btns.antrag-btns:has(>.ok)>:where(.btn-ghost,.fns,.ziv,.zfg,.zfg-mehr,.no-print,.zfg-tun,.btn):not(.ok,.no){grid-column:1/-1;margin:0}.shell .content .rf-komm-antr .antrag-btns.antrag-btns:has(>.ok)>.no{order:-2}.shell .content .rf-komm-antr .antrag-btns.antrag-btns:has(>.ok)>.ok{order:-1}.shell .content .rf-komm-antr .antrag-btns.antrag-btns:has(>.ok)>:is(.ok,.no,.btn-ghost){width:100%;justify-content:center;text-align:center}.shell .content .rf-komm-antr .sec-b.sec-b:has(.zfg){max-height:min(82dvh,44rem)}}
/* « Warum? » einer Zwilling-Zeile : immer unter dem Grund, am selben Rand */
@media (max-width:640px){.shell .content .zvh-grund>.zvh-warum.zvh-warum-zeile{display:block;width:max-content;margin:.25rem 0 0}.shell .content .zvh-grund>.zvh-warum.zvh-warum-zeile[open]{width:auto}}
/* « Warum? » unter den Zahlen : gleiche Fläche und gleicher Rand wie die Zahl daneben */
@media (max-width:640px){.shell .ko-schirm .hk-zeile{padding:var(--sp-1) var(--sp-3);background:var(--flaeche)}}
.shell :where(.content,.modal) .rf-komm-wa .wax-list>.wax-row{flex:0 0 auto}
.shell :where(.content,.modal) .rf-komm-wa .wax-tag{white-space:nowrap;flex:0 0 auto}
/* longs noms : la colonne du nom d'abord, les pastilles sur plusieurs lignes sans coins ovales */
.shell .content .tbl.loehne:not(.tbl-karten) tbody td.b:first-child{min-width:11rem}
.shell .content .stamm-mitarbeiter .ma-name-feld>.inp{min-width:min(24rem,60vw)}
@media (min-width:1025px){.shell .content .tbl.loehne tbody td.b:first-child{min-width:11rem}.shell .content tr[data-anker="fzbedarf-zeile"]>td:nth-child(2){min-width:15rem}}
.shell :where(.content,.modal) .wis-rang-t,.shell :where(.content,.modal) .wis-rang-b{font-size:var(--fs-sm)}
.shell :where(.content,.modal) .rf-komm-wa .wax-tagz>.btn-ghost{white-space:nowrap;flex:0 0 auto}
.shell :where(.content,.modal) .rf-komm-wa .conf-badge{white-space:nowrap;flex:0 0 auto}
.shell :where(.content,.modal) .v2e-karte>ul{font-size:var(--fs-sm);line-height:1.5}
.shell :where(.content,.modal) .kf-lt.stk .uk-fakten{align-items:center}
.shell :where(.content,.modal) .ub-fall>details>summary{font-size:var(--fs-sm)}
.shell :where(.content,.modal) .stk .tbl.tbl-karten tbody td.b:first-child{min-width:12rem}
.shell .content .kf-lt.stk.stk.stk .sec-b>.drow>.wchip.wchip{border-radius:var(--r-m)}
.shell .content .kf-lt.stk.stk.stk .tbl-karten td>.wchip.wchip{border-radius:var(--r-m);white-space:normal}
@media (min-width:641px){.shell :where(.content,.modal) .wb-bilanz .dayblk>.drow>.b.w150{flex:0 0 15rem;width:auto}}
.shell .content .mat-verf.mat-verf>.sec>.sec-h>.sec-t{font-size:var(--fs-md);letter-spacing:.02em}
.shell :where(.content,.modal) .dz-tabelle td:first-child{white-space:nowrap}
.shell .content .dz-tabelle .tbl>*>tr>:last-child{border-inline-start:1px solid var(--linie-weich)}
.shell :where(.content,.modal) .tb-mzf .tb-mzf-neben{align-items:start}
/* ② rien ne se touche */
.shell :where(.content,.modal) .rf-verwaltung-speicher .sec-b>.chk{margin-block:var(--sp-3)}
.shell :where(.content,.modal) .rf-personal-schulungen .conf-pill:has(+.conf-pill){margin-inline-end:var(--sp-2)}
.shell :where(.content,.modal) .conf-pill+.conf-pill{margin-block-start:var(--sp-1)}
.shell :where(.content,.modal) .co-finanzen .fsearch-bar{margin-bottom:var(--sp-3)}
.shell :where(.content,.modal) .rf-komm-df .sec-h>.sec-act:has(>.btn-ghost){display:inline-flex;gap:var(--sp-2)}
.shell :where(.content,.modal) .kos-vpf-z{padding-bottom:var(--sp-2)}
.shell :where(.content,.modal) [data-anker="lohn.buero-personal"] .sec-b>.lbl{margin-inline-end:var(--sp-4)}
.shell :where(.content,.modal) .stk .sec-b>details>summary{min-height:var(--tap,44px);display:flex;align-items:center;gap:var(--sp-2)}
.shell :where(.content,.modal) .stk .sec-b>.tbl-wrap+.sec{margin-top:var(--sp-4)}
.shell :where(.content,.modal) .ps1215-tor>.v2hz{margin-top:var(--sp-4)}
.shell :where(.content,.modal) .rf-kraft .zvh{margin-bottom:var(--sp-4)}
.shell .content .mat-verf .table-scroll+.btn-ghost{margin-top:var(--sp-3)}
.shell .content div:has(>.table-scroll)>.table-scroll+.no-print:has(>.kf-lt-akt){margin-top:var(--sp-3)}
.shell :where(.content,.modal) .uk-karte>.uk-kopf+.warnrow{margin-top:var(--sp-2)}
/* ④ rien ne saute : tant qu'un bloc de l'écran montre son squelette, les bandes du bas gardent leur place sans se montrer ;
   elles étaient peintes sous le squelette, puis poussées hors de l'écran par le contenu */
.shell .content:has(>:is(.skel-karte,.koo-skel,.vlf-skel),>.kf-lt.stk>.sec:only-child>.sec-b>.skel-karte,>.kf-lt.stk>.sec>.sec-b[aria-busy="true"],>.rf-qm-projekte [aria-busy="true"])>:is([data-anker="zwilling.modul-band"],[data-anker="t45-5.gf-abteilung-steuerung"],.jd-band-ende){visibility:hidden}
.shell :where(.content,.modal) [data-anker="auditmappe.schirm"]:has(>[data-anker="auditmappe.laedt"])~:where(div,section,article,details,fieldset,form,table,figure,aside,main,p,h1,h2,h3,h4,h5,h6,ul,ol,dl,pre,hr,button,a,label,input,textarea,span,b,strong,small,em,i,img,svg,canvas,output){visibility:hidden}
/* « Mein digitaler Zwilling » : tant que les étapes sont lues, ce qui suit garde sa place sans se montrer */
.content .tb-mzf>.tb-mzf-hinweis~:not([data-anker="mein-zwilling.leer"],:has([data-anker="mein-zwilling.leer"])){visibility:hidden}
/* « Meine Aufgaben », liste pas encore lue : un écran de place, comme à partir de 768 (koordination.js) */
@media (max-width:767.98px){.content>.aufg:has(>.aufg-leer){margin-bottom:100svh}}
/* ③ tablette : une colonne au lieu de deux trop étroites, 44 px pour le doigt */
@media (max-width:1024px){
 .shell .content .rf-komm-wa .wax-tagz{gap:var(--sp-2)}
 .shell .content .rf-komm-wa .wax-tagz>:is(.wax-tagn,.wax-tagst){min-width:0;flex:0 1 auto;width:auto}
 .shell .content .rf-komm-wa .wax-tagz>.wax-tagn{flex:0 0 5.5rem}
 .shell :where(.content,.modal) .antrag-row>.antrag-btns{flex:1 1 100%}
 .shell :where(.content,.modal) .mat-mod td:nth-child(2)>.gf,.shell :where(.content,.modal) .mat-mod td:nth-child(6)>.gf{min-width:15rem}
 .shell .content .ki-zeile>.ki-betrag{gap:var(--sp-2);align-items:baseline}
 .shell .content .ef-akt>.ef-btn,.shell .content .kf-lt-akt>:is(.bst-ok,.bst-nein),.shell .content .zp-aktion{min-height:var(--tap,44px)}
}
/* ⑤ téléphone : les deux champs du filtre « Meine Aufgaben » étaient écrasés à 80 px ; la croix de la Verteilung à 44 */
@media (max-width:40rem){.shell .content .aufg-filter .aufg-tf>.inp{flex:0 0 auto;width:11rem;max-width:none}}
/* ⑥ recherche au téléphone : Favoriten et « Zuletzt geöffnet » au même retrait que le champ et l'indice (styles.js .modal>.inp : 22 px, 12 px au téléphone) */
@media (max-width:47.99rem){.shell .modal.suche-modal>.suche-merk{margin-inline:1.375rem}.shell .modal.suche-modal>.suche-merk:last-child{margin-bottom:var(--sp-3)}}
@media (max-width:640px){.shell .modal.suche-modal>.suche-merk{margin-inline:.75rem}}
/* ⑦ Datencenter : « Von » et « Stand » étaient sous la colonne fixe des gestes ; le nom du fichier va à la ligne, les gestes se rangent par trois, sur deux rangées comme le 17.12. (25.12. : par deux, ils en faisaient trois et on voyait deux documents de moins) */
@media (min-width:641px) and (max-width:1759px){
 .shell .kf-lt.rf-dispo-datencenter .dz-tabelle .tbl.tbl>tbody>tr>td.b{min-width:10.5rem;max-width:10.5rem;overflow-wrap:break-word}
 .shell .content [data-anker="datencenter"] .dz-tabelle td:last-child>.kf-lt-akt{display:grid;grid-template-columns:repeat(3,max-content);justify-content:start;justify-items:start;gap:0 .5rem;min-width:12.5rem}
 .shell .content [data-anker="datencenter"] .dz-tabelle .kf-lt-akt>.linkbtn{white-space:nowrap}
 .shell .content .dz-tabelle td[data-l="Stand"]>.jw{width:9rem;min-width:0}
}
/* 25.12. : la recherche du Datencenter prend la place libre de sa ligne ; sa phrase « Name, Zuordnung, Person … » se lit en entier */
@media (min-width:641px){.shell .content .dz-suche>.fsearch-bar.fsearch-bar{flex:1 1 22rem;max-width:32rem}}
/* ⑧ tablette : le quatrième chiffre reste sur la rangée ; les deux champs du filtre se partagent la leur */
@media (min-width:641px) and (max-width:1024px){
 .shell .ko-schirm .kpis>.kpi,.shell .ko-schirm .kf-lt-betraege>.kf-lt-b{flex-basis:9.375rem}
 .shell .content .aufg-filter>.aufg-tf{flex:1 1 40%;min-width:0}
 .shell .content .aufg-filter>.aufg-tf>.inp{flex:1 1 0;width:0;min-width:0;max-width:none}
}
.zvr-kopf-zeile>.zvr-zu{min-width:var(--tap,44px);min-height:var(--tap,44px)}
/* ⑨ MA-TELEFON 24.12, téléphone : l'onglet choisi montre d'abord SON contenu. Kraftstoff gardait le même premier écran sur « Belege & Geld »,
   « Verbrauch & Bericht » et « Einstellungen » ; les avis communs viennent après. La saisie des heures : les gestes qui se font ailleurs sont dits
   par leur phrase, pas par des boutons morts. */
@media (max-width:40rem){
 .shell .kf-lt[data-kf-zentrale]:not([data-kf-gruppe="eingang"]){display:flex;flex-direction:column}
 .shell .kf-lt[data-kf-zentrale]:not([data-kf-gruppe="eingang"])>*{min-width:0;max-width:100%}
 .shell .kf-lt[data-kf-zentrale]:not([data-kf-gruppe="eingang"])>:is(.warn-gross,.kme){order:9}
 .shell .content .kf-einst{padding:var(--sp-4);margin-bottom:var(--sp-3);border:1px solid var(--linie-weich);border-radius:1rem;background:var(--flaeche)}
 .shell .content .kf-einst .kf-einst{padding:var(--sp-4) 0 0;margin:0;border:0;border-top:1px solid var(--linie-weich);border-radius:0;background:none}
 .shell .content .kf-einst>h3{margin:0;font-size:var(--fs-lg);line-height:1.35}
 .shell .content .kf-einst>p{margin:0}
 .shell .content .kf-einst-zeile>.lbl{flex:1 1 100%;margin:0}
 .shell .content [data-anker="kraftstoff.buchhaltung"] .kfv-wahl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--sp-3) var(--sp-2);align-items:end}
 .shell .content [data-anker="kraftstoff.buchhaltung"] .kfv-wahl>label{min-width:0;font-size:var(--fs-sm);color:var(--tx-muted)}
 .shell .content [data-anker="kraftstoff.buchhaltung"] .kfv-wahl>label>*{width:100%;max-width:none;margin-top:var(--sp-1)}
 .shell .content [data-anker="kraftstoff.buchhaltung"] .kfv-wahl .datum-anzeige{left:.625rem;right:1.875rem;font-size:var(--fs-sm);letter-spacing:0}
 .shell .content [data-anker="kraftstoff.buchhaltung"] .kfv-wahl>button{grid-column:1/-1}
 .shell .content [data-anker="fzbedarf-zeile"] div[data-fahrzeug]{display:flex;flex-direction:column;gap:var(--sp-2);margin-top:var(--sp-1);line-height:1.45}
 .shell .content [data-anker="fzbedarf-zeile"] div[data-fahrzeug]>.btn-ghost{align-self:stretch;margin:0}
 .shell .content .ze>.ze-kopf{padding:var(--sp-4);margin-bottom:var(--sp-3);border:1px solid var(--linie-weich);border-radius:1rem;background:var(--flaeche)}
 .shell .content .ze>.ze-kopf .ze-akt>[data-woanders]:disabled,.shell .content .ze>.ze-unten>[data-anker="ze-ruecknahme"]:disabled{display:none}
 .shell .content .ze>.ze-kopf .ze-wo{margin:var(--sp-2) 0 0;padding:0;background:none;border:0;color:var(--tx-muted);font-size:var(--fs-sm);line-height:1.5}
}
/* ⑩ MA-TELEFON 24.12, téléphone, cartes d'une liste (Fuhrpark, Kraftstoff) : les boutons remplissent leur ligne au lieu de descendre en escalier ;
   les pastilles commencent toutes au même bord et gardent leur hauteur, la surface du doigt reste à 44 px ; une phrase n'est pas une pastille. */
@media (max-width:40rem){
 .shell .content .kf-item>.kf-lt-akt.kf-lt-akt{justify-content:flex-start;align-items:stretch}
 .shell .content .kf-item>.kf-lt-akt.kf-lt-akt>:is(.btn-prim,.btn-ghost,.bst-ok,.bst-nein){flex:1 1 auto;margin:0;justify-content:center;text-align:center}
 .shell .content .kf-item>.kf-item-h>.grow{display:none}
 .shell .content .kf-item>.vb-leiste{width:100%;margin-top:.5rem}
 .shell .content .kf-item>.vb-leiste>button{width:100%;margin:0;justify-content:center}
 .shell:not(#tel-tablet):not(#pille) .content .kf-item .kf-chip.kf-chip[role=button]{position:relative;min-height:0;overflow:visible}
 .shell:not(#tel-tablet):not(#pille) .content .kf-item .kf-chip.kf-chip[role=button]::after{content:"";position:absolute;inset:-10px 0}
 .shell .content .rf-kraft .kf-zahlen.kf-zahlen:has(>.kf-chip){gap:.375rem;border:0;border-radius:0;background:none;overflow:visible}
 .shell .content .rf-fuhrpark-ereignis .conf-pill{display:block;padding:0;border:0;border-radius:0;background:none;color:var(--tx-body);font-weight:500;line-height:1.5}
 .shell .content .kf-item>.kf-item-g{font-style:normal;line-height:1.45}
 .shell .content .kf-item>.kf-item-g>.kf-chip{font-style:normal;margin:0 .375rem .375rem 0}
 .shell .content .mat-mod.mat-mod>.plan-toolbar.plan-toolbar{grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem;padding-bottom:.75rem}
 .shell .content .mat-mod.mat-mod>.plan-toolbar.plan-toolbar>*{grid-column:auto;width:100%;min-width:0;margin:0;justify-content:center}
 .shell .content .mat-mod.mat-mod>.plan-toolbar.plan-toolbar>.mat-reiter>button{flex:1 1 auto}
 .shell .content .mat-mod.mat-mod>.plan-toolbar.plan-toolbar>.conf-pill{order:2;grid-column:1/-1;text-align:center}
 .shell .content .mat-verf.mat-verf [data-anker="material-qr-scannen"]{flex:1 1 100%;width:100%;justify-content:center}
 .shell .content .lohn-bar>.seg2:has(>button:only-child){display:none}
 .shell .content .sec-h.sec-h>.hint{margin:0;padding:0;border:0;background:none;letter-spacing:0}
 .shell .content .jd-anderswo.jd-anderswo{gap:.5rem;margin-top:.625rem;line-height:1.45}
 .shell .content .kf-lt[data-kf-zentrale] .btn-prim{padding-block:.625rem;line-height:1.35}
 .shell .content .jd-anderswo.jd-anderswo>span:first-child{flex:1 1 0;min-width:0}
 .shell .content .jd-anderswo.jd-anderswo>button{flex:1 1 100%;margin:0}
}
/* ⑪ MA-TELEFON 24.12 : une rangée de filtres se plie au téléphone, « Suche » reste ; au bureau le bouton n'existe pas */
.shell .tel-filter-knopf.tel-filter-knopf{display:none}
/* textes sous 4,5 : 1 (mesurés) : « Σ Pauschale », la phrase d'un groupe du Postfach, le zéro d'une case Lexoffice (gros chiffre, 3 : 1) */
.shell .content :is(.kf-vorschlag>.kf-vt,.lnp-g-kopf.lnp-g-kopf.lnp-g-kopf.lnp-g-kopf>.lnp-hinweis.lnp-hinweis){color:var(--tx-body)}
.shell .content [data-kf-lx="1212"]:not(#kfl) .kflx-kachel[data-leer] .kflx-kachel-n{color:var(--tx-muted)}
@media (max-width:40rem){
 .shell .content [data-tel-filter]>.tel-filter-knopf.tel-filter-knopf{display:flex;align-items:center;justify-content:space-between;order:1;flex:1 1 100%;width:100%;min-height:var(--tap,44px);margin:0}
 .shell .content [data-tel-filter]>.tel-filter-knopf::after{content:"";width:.5rem;height:.5rem;margin-right:.25rem;color:var(--tx-muted);border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg)}
 .shell .content [data-tel-filter]>.tel-filter-knopf[aria-expanded="true"]::after{transform:rotate(225deg)}
 .shell .content [data-tel-filter]>*{order:2}
 .shell .content .wm .wm-ansicht.wm-ansicht{border-radius:.75rem}
 .shell .content [data-anker="plan.vertrag-kontingent"][data-anker][data-anker][data-stufe="ohne_vertrag"]{display:block;border-radius:.625rem;padding:.375rem .5rem;font-size:var(--fs-xs);line-height:1.35;white-space:normal;letter-spacing:0;text-align:left;hyphens:auto;overflow-wrap:break-word;height:auto}
 body .kf-lt-akt.kf-lt-akt:has(>.btn-prim+.btn-ghost)>:is(.btn-prim,.btn-ghost){flex:1 1 auto;margin:0;justify-content:center;text-align:center}
 .shell .content .wis-pilot.tbl-karten td>small.muted{white-space:normal;min-width:0;overflow-wrap:break-word}
 #komm-maquette.teamapp .km-anf-row .pv>.km-anf-txt{white-space:normal;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}
 .shell .content .ko-aufgaben .sec-act.taa-kopf-akt{flex:1 1 100%;width:100%;display:grid;grid-template-columns:minmax(0,1fr);gap:.5rem;margin:0}
 .shell .content .ko-aufgaben .taa-kopf-akt>*{width:100%;margin:0;justify-content:center}
 .shell .content .ko-aufgaben .taa-kopf-akt>.td-seg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
 .shell .content .ko-aufgaben .sec-h>.kf-chip{margin-inline:0 auto}
 .shell .content [data-tel-filter][data-tel-filter]>:is(.wide,.conf-pill){order:0}
 .shell .content [data-tel-filter][data-tel-filter][data-zu]>:not(.wide,.conf-pill,.tel-filter-knopf){display:none}
 .shell .content .taa-filter[data-tel-filter]>.taa-f.taa-f:not(.wide){flex:1 1 calc(50% - .5rem);min-width:8rem;max-width:100%}
 .shell .content .sec-b>.kf-lt-akt:has(>:is(.btn-prim,.btn-ghost)+:is(.btn-prim,.btn-ghost))>:is(.btn-prim,.btn-ghost){flex:1 1 auto;margin:0;justify-content:center;text-align:center}
}
/* ⑫ MA-TELEFON 24.12, téléphone, Wochenplan, les personnes d'une Schicht : une carte par personne au lieu d'un tableau replié en deux colonnes
   (en-têtes sans leur colonne, cases vides, logement dit deux fois). Fonction et ×, nom et corbeille, « → » qui part à sa place, logement et auto. */
@media (max-width:40rem){
 .dispo-plan.dispo-plan .k2-teamwrap:where(:has(>.k2-team)):not(:has(>.k2-team.k2-mat)){max-height:min(72dvh,40rem)}
 .dispo-plan.dispo-plan.dispo-plan .k2-teamwrap>.k2-team:not(.k2-mat)>thead:not(:has(.wchip)){display:none}
 .dispo-plan.dispo-plan.dispo-plan .k2-teamwrap>.k2-team:not(.k2-mat)>thead>tr{display:flex;gap:.75rem}
 .dispo-plan.dispo-plan.dispo-plan .k2-teamwrap>.k2-team:not(.k2-mat)>thead>tr>th{border:0;padding:0 0 .375rem}
 .dispo-plan.dispo-plan.dispo-plan .k2-teamwrap>.k2-team:not(.k2-mat)>thead>tr>th:not(:has(.wchip)){display:none}
 .dispo-plan.dispo-plan.dispo-plan .k2-teamwrap>.k2-team:not(.k2-mat)>tbody>tr{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:.5rem;margin:0 0 .625rem;padding:.75rem;border:1px solid var(--linie);border-radius:.875rem;background:var(--flaeche)}
 .dispo-plan.dispo-plan.dispo-plan .k2-teamwrap>.k2-team:not(.k2-mat)>tbody>tr>td:is(td,.c){display:flex;flex-wrap:wrap;align-items:center;gap:.375rem .5rem;min-width:0;padding:0;border:0;background:none;text-align:left}
 .dispo-plan.dispo-plan.dispo-plan .k2-teamwrap>.k2-team:not(.k2-mat)>tbody>tr>td:nth-child(1){order:1;flex-wrap:nowrap}
 .dispo-plan.dispo-plan.dispo-plan .k2-teamwrap>.k2-team:not(.k2-mat)>tbody>tr>td:nth-child(6){order:2;justify-content:flex-end}
 .dispo-plan.dispo-plan.dispo-plan .k2-teamwrap>.k2-team:not(.k2-mat)>tbody>tr>td:nth-child(2){order:3;grid-column:1/-1;flex-wrap:nowrap}
 .dispo-plan.dispo-plan.dispo-plan .k2-teamwrap>.k2-team:not(.k2-mat)>tbody>tr>td:nth-child(3){order:4;grid-column:1/-1}
 .dispo-plan.dispo-plan.dispo-plan .k2-teamwrap>.k2-team:not(.k2-mat)>tbody>tr>td:nth-child(4){order:5}
 .dispo-plan.dispo-plan.dispo-plan .k2-teamwrap>.k2-team:not(.k2-mat)>tbody>tr>td:nth-child(5){order:6;justify-content:flex-end}
 .dispo-plan.dispo-plan.dispo-plan .k2-teamwrap>.k2-team:not(.k2-mat)>tbody>tr>td:nth-child(1)>.jw.jw{flex:1 1 auto;width:auto;padding:0;border:0;background:none}
 .dispo-plan.dispo-plan.dispo-plan .k2-teamwrap>.k2-team:not(.k2-mat)>tbody>tr>td:nth-child(2)>.nwahl{flex:1 1 0;min-width:0}
 .dispo-plan.dispo-plan.dispo-plan .k2-teamwrap>.k2-team:not(.k2-mat)>tbody>tr>td:nth-child(3){align-items:flex-start}
 .dispo-plan.dispo-plan.dispo-plan .k2-teamwrap>.k2-team:not(.k2-mat)>tbody>tr>td:nth-child(3)::before{content:"→";color:var(--tx-muted);line-height:var(--tap,44px)}
 .dispo-plan.dispo-plan.dispo-plan .k2-teamwrap>.k2-team:not(.k2-mat)>tbody>tr>td>.nwahl{display:flex;flex-wrap:wrap;align-items:center;gap:.375rem}
 .dispo-plan.dispo-plan.dispo-plan .k2-teamwrap>.k2-team:not(.k2-mat)>tbody>tr>td>.nwahl>.nwahl-feld{flex:1 1 100%}
 .dispo-plan.dispo-plan.dispo-plan .k2-teamwrap>.k2-team:not(.k2-mat)>tbody>tr>td>.nwahl>.kontingent-anker{flex:1 1 100%;max-width:100%}
 .dispo-plan.dispo-plan.dispo-plan .k2-teamwrap>.k2-team:not(.k2-mat)>tbody>tr>td:nth-child(3)>.nwahl{flex:1 1 calc(100% - 2rem);min-width:0;max-width:calc(100% - 1.75rem)}
 .dispo-plan.dispo-plan.dispo-plan .k2-teamwrap>.k2-team:not(.k2-mat)>tbody>tr>td .wchip.wchip{margin:0}
 .dispo-plan.dispo-plan.dispo-plan .k2-teamwrap>.k2-team:not(.k2-mat)>tbody>tr>td>.kontingent-anker{flex:1 1 100%;max-width:100%}
 .dispo-plan.dispo-plan.dispo-plan .k2-teamwrap>.k2-team:not(.k2-mat)>tbody>tr>td .kontingent-anker>.kontingent-marke.kontingent-marke{max-width:100%;width:100%}
 .dispo-plan.dispo-plan.dispo-plan .k2-teamwrap>.k2-team:not(.k2-mat)>tbody>tr>td>.k2-in-uk.k2-in-uk{display:inline-flex;align-items:center;flex:1 1 0;min-width:0;width:auto;min-height:var(--tap,44px);padding-block:0}
 .dispo-plan.dispo-plan.dispo-plan .k2-teamwrap>.k2-team:not(.k2-mat)>tbody>tr>td>.k2-uk-vorhanden+.uk-chip.ok{display:none}
 .dispo-plan.dispo-plan.dispo-plan .k2-teamwrap>.k2-team:not(.k2-mat)>tbody>tr>td:has(>.k2-uk-vorhanden)>.k2-marke{font-size:0;gap:0}
 .dispo-plan.dispo-plan.dispo-plan .k2-teamwrap>.k2-team:not(.k2-mat)>tbody>tr>td:has(>.k2-uk-vorhanden)>.k2-marke>:where(span,svg,i,b):not(input){display:none}
}
/* ⑬ MA-TELEFON 24.12, téléphone, décision d'un Antrag : « In Prüfung nehmen » sur sa ligne, « Genehmigen » et « Ablehnen » côte à côte */
@media (max-width:40rem){
 .shell .content [data-anker="chefin-vorschuss"].kf-lt-akt.kf-lt-akt{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem}
 .shell .content [data-anker="chefin-vorschuss"].kf-lt-akt>:not(button){grid-column:1/-1}
 .shell .content [data-anker="chefin-vorschuss"].kf-lt-akt>button.btn-ghost{width:100%;margin:0;justify-content:center;text-align:center;min-height:var(--tap,44px)}
 .shell .content [data-anker="chefin-vorschuss"].kf-lt-akt:has(>button:nth-of-type(3)):not(:has(>button:nth-of-type(4)))>button:first-of-type{grid-column:1/-1}
 .shell .content .rf-komm-antr .antrag-tl-schritt+.antrag-tl-schritt::before{content:none}
}
/* ⑭ MA-TELEFON 24.12, téléphone, Lohn-Monat : le tableau reste un tableau (ordre du Chef) ; nom, heures et montant dans l'écran, le nom reste en place, le reste glisse */
@media (max-width:40rem){
 .shell .content .table-scroll>table.tbl.tbl:has(>tbody>.lm-row>[data-lbl]){display:block;width:max-content;min-width:100%}
 .shell .content .table-scroll>table.tbl.tbl:has(>tbody>.lm-row>[data-lbl]) tr{display:flex;width:max-content;min-width:100%}
 .shell .content .table-scroll>table.tbl.tbl:has(>tbody>.lm-row>[data-lbl]) tr>:is(th,td):is(th,td){flex:none;box-sizing:border-box;width:5.5rem;max-width:none;min-width:0;padding:.625rem .25rem;white-space:normal;order:3;font-size:var(--fs-sm)}
 .shell .content .table-scroll>table.tbl.tbl:has(>tbody>.lm-row>[data-lbl]) tr>th:is(th){letter-spacing:0;text-transform:none;font-size:var(--fs-xs)}
 .shell .content .table-scroll>table.tbl.tbl.tbl.tbl.tbl:has(>tbody>.lm-row>[data-lbl]) tr>:is(th,td):is(th,td):nth-child(1){order:0;width:7.25rem;position:sticky;left:0;z-index:2;padding-inline:.5rem .25rem;overflow-wrap:break-word}
 .shell .content .table-scroll>table.tbl.tbl:has(>tbody>.lm-row>[data-lbl]) tr>td:is(td,.b):nth-child(1){background:var(--flaeche)}
 .shell .content .table-scroll>table.tbl.tbl:has(>tbody>.lm-row>[data-lbl]) tr>:is(th,td):is(th,td):nth-child(3){order:1;width:5.75rem}
 .shell .content .table-scroll>table.tbl.tbl:has(>tbody>.lm-row>[data-lbl]) tr>:is(th,td):is(th,td):nth-child(6){order:2;width:5.75rem}
 .shell .content .table-scroll>table.tbl.tbl:has(>tbody>.lm-row>[data-lbl]) tr>:is(th,td):is(th,td):nth-child(2){width:4.5rem}
 .shell .content .table-scroll>table.tbl.tbl:has(>tbody>.lm-row>[data-lbl]) tr>:is(th,td):is(th,td):nth-child(8){order:4;width:2.5rem}
 .shell .content .table-scroll>table.tbl.tbl:has(>tbody>.lm-row>[data-lbl]) td>.wchip{display:inline-flex;margin:.25rem 0 0!important;padding-inline:.375rem;max-width:100%;border-radius:.625rem;white-space:normal}
 .shell .content .table-scroll>table.tbl.tbl:has(>tbody>.lm-row>[data-lbl]) td>.wchip:not(.amber,.red,.ok,.blue){background:var(--flaeche-hoch);border:1px solid var(--linie)}
 .shell .content .table-scroll>table.tbl.tbl:has(>tbody>.lm-row>[data-lbl]) .lm-det>td{font-size:var(--fs-xs)}
 .shell .content .table-scroll>table.tbl.tbl:has(>tbody>.lm-row>[data-lbl])>thead, .shell .content .table-scroll>table.tbl.tbl:has(>tbody>.lm-row>[data-lbl])>thead>tr{position:static;overflow:visible}
 .shell .content .table-scroll>table.tbl.tbl.tbl.tbl.tbl:has(>tbody>.lm-row>[data-lbl])>thead>tr>th:is(th):first-child{position:sticky;left:0;z-index:3}
 .shell .content .table-scroll>table.tbl.tbl:has(>tbody>.lm-row>[data-lbl]) td>.chk{min-height:0;height:1.5rem;padding:0;margin:0;justify-content:center}
 .shell .content .plan-toolbar.plan-toolbar:has(>.mp):has(>.search)>:is(.btn-ghost,.mp){flex:1 1 auto;margin:0;justify-content:center}
 .shell .content .plan-toolbar.plan-toolbar:has(>.mp):has(>.search)>.mp{flex:1 1 100%;justify-content:space-between}
 .shell .content .plan-toolbar.plan-toolbar:has(>.mp):has(>.search)>.chk{padding-left:0}
 .shell .content .sec-b>.drow:has(>.mono):has(>.w150):has(>.linkbtn){display:grid;grid-template-columns:minmax(0,1fr) auto;gap:.125rem .75rem;align-items:center}
 .shell .content .sec-b>.drow:has(>.mono):has(>.w150):has(>.linkbtn)>:is(.mono,.w150,.fns){grid-column:1;width:auto;min-width:0;text-align:left}
 .shell .content .sec-b>.drow:has(>.mono):has(>.w150):has(>.linkbtn)>.linkbtn{grid-column:2;grid-row:1/5;align-self:center}
}
/* ⑮ MA-TELEFON 24.12, téléphone, Bestätigungen : la personne et son compte sur une ligne, le risque dessous ; les gestes sur toute la largeur */
@media (max-width:40rem){
 .shell .content .sec-act:has(>[data-anker^="best-stand.filter"]){display:grid;flex:1 1 100%;width:100%;margin:0;grid-template-columns:repeat(2,minmax(0,1fr));gap:.25rem;padding:.25rem}
 .shell .content .sec-act:has(>[data-anker^="best-stand.filter"])>button{width:100%;min-width:0;margin:0;padding-inline:.25rem;justify-content:center;text-align:center;font-size:var(--fs-sm)}
 .shell .content .sec-act:has(>[data-anker^="best-stand.filter"])>button:first-child{grid-column:1/-1}
 .shell .content .ub-row .ub-name.ub-name>.zvh-warum{order:9;flex:1 1 100%}
 .shell .content .ub-row .ub-name.ub-name{row-gap:.25rem}
 .shell .content .ub-row .ub-btns.ub-btns>*{flex:1 1 100%;min-height:0;justify-content:center}
 .shell .content .ub-row .ub-btns.ub-btns>button{min-height:var(--tap,44px)}
 .shell .content .ub-row .ub-btns.ub-btns>span{text-align:left}
 .shell .content [data-anker="bestaetigung.ablehnung-korrigieren"] .btn-ghost.btn-ghost,.shell .content .ub-meta.ub-meta>.linkbtn:only-child{flex:1 1 100%;width:100%;margin:0;justify-content:center;text-align:center}
}
/* ⑯ MA-TELEFON 24.12, téléphone, Leistungsnachweise : les trois gestes de la carte ont la même forme */
@media (max-width:40rem){
 .shell .content .zp-band-gesten.zp-band-gesten>.zp-aktion.zp-aktion{flex:1 1 100%;width:100%;margin:0;border-radius:.75rem;justify-content:center}
 .shell .content .ln-mgmt.rf-ln.rf-ln{gap:.75rem}
 .shell .content .ln-mgmt.rf-ln.rf-ln>.ln-done{margin-block:0}
}
/* ⑰ MA-TELEFON 24.12, téléphone, Lage : la valeur sous son nom au lieu d'une colonne de quatre lignes ; la semaine entre ses deux flèches ; boutons sur une ligne ; le bas d'une liste s'efface en douceur */
@media (max-width:40rem){
 .shell .content .kvl.kvl :is(.kvl-kopf,.kvl-posten li){grid-template-columns:minmax(0,1fr);gap:.125rem}
 .shell .content .kvl.kvl :is(.kvl-kopf>b,.kvl-posten b){justify-self:start;text-align:start}
 .shell .content .zkr4 .zkr4-liste.zkr4-liste>li{grid-template-columns:minmax(0,1fr);gap:.125rem}
 .shell .content .zkr4 .zkr4-liste.zkr4-liste>li>b{text-align:start;hyphens:none}
 .shell .content .zqz.zqz{display:flex;flex-wrap:nowrap;width:100%;justify-content:space-between}
 .shell .content .zqz.zqz>.zqz-woche{flex:1 1 0;min-width:0;padding:0}
 .shell .content .zqz.zqz>.zqz-pfeil{flex:none;width:2.75rem;min-height:2.75rem}
 .shell .content .v2t-gesten.v2t-gesten{display:flex;flex-wrap:wrap}
 .shell .content .v2t-gesten.v2t-gesten>.v2e-knopf{flex:1 1 auto;width:auto;padding-inline:.75rem;white-space:nowrap}
 .shell .content .v2t-karten .v2e-quellen.v2e-quellen{flex-direction:row;flex-wrap:wrap;align-items:center}
 .shell .content .v2t-karten .v2e-quellen.v2e-quellen>.v2e-chip{display:inline-flex;width:auto}
 .shell .content [data-anker="v2.nicht_zugeordnet"] .v2e-stapel>.v2e-satz{font-size:var(--fs-md);font-weight:500;line-height:1.5;letter-spacing:0;margin:0}
 .shell .content [data-lb-mehr][data-lb-mehr][data-lb-mehr][data-lb-mehr][data-lb-mehr]::after{height:2rem;margin-top:-2rem;border-radius:0 0 1rem 1rem;background:none;box-shadow:inset 0 -1.5rem 1rem -.75rem var(--flaeche)}
 .shell .content .kvl.kvl .kvl-posten.kvl-posten{gap:.5rem;margin-top:.375rem}
 .shell .content .kvl.kvl>.kvl-projekt{gap:1rem}
 .shell .content [data-anker="v2.stammqualitaet"] details.v2e-karte:not([open]){display:block;padding-block:.375rem}
}
/* ⑱ MA-TELEFON 24.12, téléphone, Material : le tableau reste un tableau ; dans la Planung, jour, article et quantité tiennent dans l'écran ; dans le Lager, Verfügbar et Gesamt sont à côté du nom */
@media (max-width:40rem){
 .shell .content .table-scroll>table.tbl:has(>tbody>[data-anker="mat.position"]) :is(th,td){padding-inline:.25rem}
 .shell .content .table-scroll>table.tbl:has(>tbody>[data-anker="mat.position"]) td:first-child{white-space:normal!important;vertical-align:top}
 .shell .content .table-scroll>table.tbl:has(>tbody>[data-anker="mat.position"]) td{vertical-align:top}
 .shell .content .table-scroll>table.tbl:has(>tbody>[data-anker="mat.position"]) td:first-child>.jw{width:4.25rem;min-width:0}
 .shell .content .table-scroll>table.tbl:has(>tbody>[data-anker="mat.position"]) td:first-child .jw-knopf{padding-inline:.625rem .5rem}
 .shell .content .table-scroll>table.tbl:has(>tbody>[data-anker="mat.position"]) td:first-child>.fns{display:block;margin:.125rem 0 0!important}
 .shell .content .table-scroll>table.tbl:has(>tbody>[data-anker="mat.position"]) td:nth-child(2)>.gf,.shell .content .table-scroll>table.tbl:has(>tbody>[data-anker="mat.position"]) td:nth-child(2) .inp{width:10rem;min-width:0}
 .shell .content .table-scroll>table.tbl:has(>tbody>[data-anker="mat.position"]) td:nth-child(2) .inp{padding-inline:.625rem}
 .shell .content .table-scroll>table.tbl:has(>tbody>[data-anker="mat.position"]) th{letter-spacing:0;text-transform:none;font-size:var(--fs-xs)}
 .shell .content .table-scroll>table.tbl:has(>tbody>[data-anker="mat.position"]) td:nth-child(2) .inp.inp.inp.inp::-webkit-calendar-picker-indicator{display:none}
 .shell .content .table-scroll>table.tbl:has(>tbody>[data-anker="mat.position"]) td:nth-child(3)>.gf,.shell .content .table-scroll>table.tbl:has(>tbody>[data-anker="mat.position"]) td:nth-child(3) .inp{width:3.25rem;min-width:0}
 .shell .content .table-scroll>table.tbl:has(>tbody>[data-anker="mat.position"]) td:nth-child(3) .inp{padding-inline:.375rem;text-align:center}
 .shell .content .table-scroll>table.tbl:has(>tbody>[data-anker="mat.position"]) td:nth-child(6)>.gf,.shell .content .table-scroll>table.tbl:has(>tbody>[data-anker="mat.position"]) td:nth-child(6) .inp{width:11rem;min-width:0}
 .shell .content [data-anker="mat.inventar"] .table-scroll>table.tbl.tbl tr{display:flex;width:max-content}
 .shell .content [data-anker="mat.inventar"] .table-scroll>table.tbl.tbl :is(th,td){box-sizing:border-box;flex:none;width:6rem;padding-inline:.375rem;white-space:normal;order:3}
 .shell .content [data-anker="mat.inventar"] .table-scroll>table.tbl.tbl th{letter-spacing:0;text-transform:none;font-size:var(--fs-xs)}
 .shell .content [data-anker="mat.inventar"] .table-scroll>table.tbl.tbl :is(th,td):nth-child(1){order:0;width:9.5rem;max-width:none;min-width:0}
 .shell .content [data-anker="mat.inventar"] .table-scroll>table.tbl.tbl :is(th,td):nth-child(7){order:1;width:4.5rem}
 .shell .content [data-anker="mat.inventar"] .table-scroll>table.tbl.tbl :is(th,td):nth-child(4){order:2;width:5rem}
 .shell .content [data-anker="mat.inventar"] .table-scroll>table.tbl.tbl :is(th,td):is(:nth-child(5),:nth-child(6)){width:4.75rem}
 .shell .content [data-anker="mat.inventar"] .table-scroll>table.tbl.tbl :is(th,td):nth-child(3){width:11rem}
 .shell .content [data-anker="mat.inventar"] .table-scroll>table.tbl.tbl :is(th,td):nth-child(2){width:8rem}
 .shell .content [data-anker="mat.inventar"] .table-scroll>table.tbl.tbl :is(th,td):nth-child(11){width:7rem;order:4}
 .shell .content [data-anker="mat.inventar"] .table-scroll>table.tbl.tbl td:first-child>.wchip{margin:.25rem 0 0!important}
 .shell .content [data-anker="mat.inventar"] .table-scroll>table.tbl.tbl td:first-child>.vb-leiste{padding:0;margin:.375rem 0 0;justify-content:flex-start}
}
/* ⑲ MA-TELEFON 24.12, téléphone, Dokumente : le même tableau, des colonnes trois fois moins larges, le nom reste à gauche */
@media (max-width:40rem){
 .shell .content [data-anker="verwaltung.uebersicht"] .table-scroll>table.tbl.tbl th{white-space:normal;letter-spacing:0;text-transform:none;font-size:var(--fs-xs);line-height:1.3;vertical-align:bottom;hyphens:auto;overflow-wrap:break-word}
 .shell .content [data-anker="verwaltung.uebersicht"] .table-scroll>table.tbl.tbl :is(th,td):not(:first-child){min-width:6.75rem;max-width:7.5rem;padding-inline:.375rem}
 .shell .content [data-anker="verwaltung.uebersicht"] .table-scroll>table.tbl.tbl :is(th,td):first-child{min-width:11rem;max-width:11rem}
}
/* ⑳ MA-TELEFON 24.12, téléphone, Statistik Monat : les quatre colonnes tiennent dans l'écran, « Ist Std. » n'est plus coupé */
@media (max-width:40rem){
 .shell .content .table-scroll>table.tbl.monat-ist.monat-ist{width:100%;min-width:0;table-layout:fixed}
 .shell .content .table-scroll>table.tbl.monat-ist.monat-ist :is(th,td){padding-inline:.25rem;white-space:normal;min-width:0;max-width:none;width:auto}
 .shell .content .table-scroll>table.tbl.monat-ist.monat-ist th{letter-spacing:0;text-transform:none;font-size:var(--fs-xs)}
 .shell .content .table-scroll>table.tbl.monat-ist.monat-ist :is(th,td):first-child{width:30.5%}
 .shell .content .table-scroll>table.tbl.monat-ist.monat-ist :is(th,td):nth-child(2){width:17.5%;padding-left:0}
 .shell .content .table-scroll>table.tbl.monat-ist.monat-ist :is(th,td):nth-child(3){width:17%}
 .shell .content .table-scroll>table.tbl.monat-ist.monat-ist td small{font-size:var(--fs-xs);line-height:1.25;letter-spacing:-.01em}
}
/* ㉑ MA-TELEFON 24.12, téléphone, Statistik Zuordnung et Rentabilität : les boutons partagent la largeur */
@media (max-width:40rem){
 .shell .content .stk :is(.st-massen,.st-actions)>:is(button,.btn,.btn-ghost,.btn-prim,.inp,.jw){flex:1 1 auto;justify-content:center;margin:0}
 .shell .content .stk .st-massen>.fns{flex:1 1 100%}
 .shell .content :has(>[data-anker="statistiker-wirtschaftsregeln-aendern"])>.btn-ghost{flex:1 1 auto;justify-content:center;margin:0}
 .shell .content .stk table.st-rent.st-rent tbody td[data-lbl]:last-child{justify-content:space-between;padding-top:.5rem}
}
/* ㉒ MA-TELEFON 24.12, téléphone, Unterkunft : les filtres remplissent leurs lignes */
@media (max-width:40rem){
 .shell .content .uke-filter.uke-filter>.chip-pick{flex:1 1 auto;justify-content:center;margin:0}
 .shell .content .uke-neu.uke-neu>summary{display:flex;width:auto;justify-content:center}
}
/* ㉓ MA-TELEFON 24.12, téléphone, Fuhrpark : pas de ligne « Vorschlag » vide ; Postfach sur toute la largeur */
@media (max-width:40rem){
 .shell .content [data-anker="fzbedarf-zeile"][data-anker][data-anker][data-anker][data-anker]>td:empty{display:none}
 .shell .content .fp-postfach-liste.fp-postfach-liste.fp-postfach-liste.fp-postfach-liste.fp-postfach-liste{width:100%;max-width:none;margin-inline:0;padding-right:0;box-sizing:border-box}
 .shell .content .fp-postfach-liste .fp-postfach-kopf.fp-postfach-kopf{grid-template-columns:minmax(0,1fr);justify-items:stretch}
 .shell .content .fp-postfach-liste .fp-postfach-kopf .kf-chip{justify-self:start}
}
/* ㉔ MA-TELEFON 24.12, téléphone, Schulungen et Ereignisse : une phrase de deux lignes est un encadré, pas une pastille */
@media (max-width:40rem){
 .shell .content .sec-b>.conf-pill.conf-pill{display:block!important;margin:0 0 .625rem!important;border-radius:.75rem;text-align:start}
}
/* ㉕ MA-TELEFON 24.12, téléphone, Wily : plus de bande de texte coupé entre le champ et la barre du bas */
@media (max-width:40rem){
 .shell .content .ja.ja-gross>.ja-eingabe.ja-eingabe.ja-eingabe.ja-eingabe.ja-eingabe{clip-path:inset(0 -1.5rem -.5rem)}
}
/* ---- fin LANGE-TEXTE 23.12 ---- */
`;
