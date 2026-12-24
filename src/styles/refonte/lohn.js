// REFONTE 2026-11 · domaine Lohn & Gehalt — planches 58 (Lohn-Monat), 59 (Lohn-Automatik), 60 (Lohnabrechnungen), 61 (Stundenlöhne), canvas v32.
// Aspect seulement : aucune règle métier, aucun texte, aucune ancre changés. Jetons : src/styles/tokens.js (clair/sombre), aucune couleur en dur.
//
// PORTÉES (rien ne sort de ces quatre racines) :
//   58  .rf-lohn-monat            LohnBereich/MonatTab (onglet « Lohn-Monat ») et App.jsx#LohnMonatView (.rf-lohn-monat-alt)
//   59  .rf-lohn-auto   racine de LohnBereich (ancre existante, aucune classe ajoutée)
//   60  .rf-lohnabr               App.jsx#LohnView (racine ; posée avec le marqueur de domaine .rf-lohn, sans règle propre)
//   61  div.rf-lohn-zustaendig-loehne (+ ~ frères) App.jsx#LohnSaetzeView (classe rf- écrite en dur sur le hint, la racine reste sans classe : ext08/ext08b)
//
// Les sélecteurs d'ancre s'écrivent entre apostrophes : le compteur des ancres littérales (wortlaut-abdeckung) ne compte que les poses
// d'ancre dans le JSX, et une feuille qui LIT une ancre ne doit pas le faire monter.
// Tailles : les px EXACTS des planches 58-61 (décision de Proprietaire, 05.11, « px exacts partout » ; banc design.schrift-einheitlich).
// LOIS DU TERRITOIRE LOHN (styles.js « lohn — premium 05.09 ») tenues : le padding de .sec-b n'est pas touché,
// 44 px au pouce gardés (toute hauteur réduite vit sous @media(min-width:…)), le régime en cartes sous 620 px
// garde le dernier mot (paddings de tableau seulement au-dessus de 620 px). Tout est sous @media screen :
// l'impression garde son papier blanc.

const R61 = "div.rf-lohn-zustaendig-loehne"; // M3 11.11 : plus de div:has(> …) (invalidation :has, PR-verw-l-06) : le hint est le 1er enfant de la racine → frères (~), même spécificité (0,1,1)
const PORTEES = [".rf-lohn-monat", ".rf-lohn-auto", ".rf-lohnabr", R61]; const unter = (S, p) => S !== R61 ? [`${S} ${p}`] : p.startsWith(">") ? [`${S} ~ ${p.slice(1).trim()}`, ...(/^[.:[]/.test(p.slice(1).trim()) ? [`${S}${p.slice(1).trim()}`] : [])] : [`${S} ~ ${p}`, `${S} ~ * ${p}`, `${S} ${p}`, ...(/^[.:[]/.test(p) ? [`${S}${p}`] : [])];

// Préfixe chaque sélecteur de la liste par la portée, en clair ET sous [data-theme=dark]
// (les couches sombres de styles.js portent [data-theme=dark] : la variante préfixée les dépasse).
const pre = (S, sel) =>
  (sel.match(/(?:[^,(]|\((?:[^()]|\([^()]*\))*\))+/g) || []).map((p) => p.trim()).filter(Boolean)
    .flatMap((p) => unter(S, p)).map((f) => `${f},[data-theme=dark] ${f}`).join(",");

// Le langage commun de la planche : carte, en-tête de carte, tableau, puces, boutons, notes.
const bloc = (S) => {
  const k = (sel) => pre(S, sel);
  return `
/* — carte (.card v32 : rayon 20, filet --linie, ombre de carte) — */
${k(".sec")}{background:var(--flaeche);border:1px solid var(--linie);border-radius:20px;box-shadow:var(--sh-2)}
/* — en-tête de carte (.sech v32) : plus de bandeau, un filet doux — */
${k(".sec>.sec-h")}{background:var(--flaeche);background-image:none;border-bottom:1px solid var(--linie-weich);column-gap:10px}
${k(".sec>.sec-h:after")}{display:none}
${k(".sec-h>.sec-n")}{background:transparent;color:var(--akzent-tx);box-shadow:none;border-radius:0;font-size:16px;padding:14px 2px 14px 18px}
/* titre de Sec : taille, graisse et tracking viennent de la coque (basis.js) ; ici la couleur et le rembourrage seulement */
${k(".sec-h>.sec-t")}{color:var(--tinte);text-shadow:none;padding:14px 12px 14px 8px;min-width:0;overflow-wrap:break-word}
${k(".sec>.sec-sub")}{font-size:12.5px}
/* — puces (.chip v32 : pilule 12 px/600, casse de la source) — */
${k(".wchip,.kf-chip")}{border-radius:999px;font-size:12px;font-weight:600;line-height:1.5;text-transform:none;letter-spacing:0;box-shadow:none;padding:2px 10px;filter:none}
${k(".wchip.green")}{background:var(--st-ok-fl);color:var(--st-ok)}
${k(".wchip.amber")}{background:var(--st-warn-fl);color:var(--st-warn)}
${k(".wchip.red")}{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
${k(".wchip.blue")}{background:var(--st-info-fl);color:var(--st-info)}
${k(".kf-chip.grau")}{background:var(--st-neutral-fl);color:var(--tx-muted)}
/* — boutons : .ghost / .mini (blanc, filet fort) et .prim (or plein) — */
${k(".btn,.btn-ghost")}{background:var(--flaeche);border:1px solid var(--linie-stark);color:var(--tinte);border-radius:10px;font-weight:600;font-size:13px;box-shadow:none}
${k(".btn:hover:not(:disabled),.btn-ghost:hover:not(:disabled)")}{background:var(--grund)}
${k(".btn:disabled,.btn-ghost:disabled,.btn-prim:disabled")}{opacity:.5}
${k(".btn-prim")}{background:var(--akzent);background-image:none;color:var(--akzent-tinte);border:0;border-radius:10px;font-weight:650;letter-spacing:0;box-shadow:none}
${k(".btn-prim.sm,.btn-ghost.sm")}{border-radius:8px;font-size:12px}
/* — onglets (.seg v32) — */
${k(".seg2")}{background:var(--grund);border:1px solid var(--linie);border-radius:10px;padding:3px;gap:2px}
${k(".seg2 button")}{background:transparent;border-radius:8px;font-size:13px;font-weight:600;color:var(--tx-muted);box-shadow:none}
${k(".seg2 button.on")}{background:var(--flaeche);color:var(--tinte);box-shadow:var(--sh-1)}
${unter(S, ".seg2 button.on").map((f) => "[data-theme=dark] " + f).join(",")}{background:var(--flaeche-hoch)}
/* — mois (pilule « November 2026 ») — */
${k(".mp")}{border:1px solid var(--linie);background:var(--grund);border-radius:10px;padding:3px;gap:4px}
${k(".mp button")}{border:0;background:transparent;border-radius:8px;color:var(--tinte)}
${k(".mp button:hover:not(:disabled)")}{background:var(--linie-weich)}
${k(".mp-l")}{font-size:13.5px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--tinte)}
/* — recherche et champs — */
${k(".inp.search")}{border:1px solid var(--linie-stark);background:var(--flaeche);border-radius:10px;color:var(--tinte)}
/* — notes : la ligne « Zuständig hier » devient le sous-titre, les bandeaux deviennent des .note — */
${k(">.hint")}{background:transparent;border:0;padding:0;margin:0 0 14px;font-size:13.5px;color:var(--tx-muted)}
${k(">.hint b")}{color:var(--tinte);font-weight:650}
${k(".sec-b>.hint:not(.rot):not(.orange):not(.lohn-leer)")}{background:transparent;border:1px dashed var(--linie-stark);border-radius:12px;color:var(--tx-muted);font-size:12.5px}
${k(".hint.rot")}{background:var(--st-gefahr-fl);color:var(--st-gefahr);border:0;border-radius:12px;font-size:12.5px;font-weight:600}
${k(".hint.orange")}{background:var(--st-warn-fl);color:var(--st-warn);border:0;border-radius:12px;font-size:12.5px;font-weight:600}
/* — tableau (.tbl v32) — */
/* en-têtes de colonne : retour à la ligne permis (en 11 px nowrap, la table AZK débordait sa carte de 200 px) ; les en-têtes de chiffres (.r, « NETTO H », « BRUTTO € ») restent sur une ligne */
${k(".tbl th")}{color:var(--tx-muted);font-weight:600;letter-spacing:.07em;border-bottom:1px solid var(--linie);white-space:normal;overflow-wrap:break-word;vertical-align:bottom}
${k(".tbl th.r")}{white-space:nowrap}
${k(".tbl td")}{border-bottom-color:var(--linie-weich)}
${k(".tbl td.r,.tbl th.r")}{font-variant-numeric:tabular-nums}
${k("tr.lm-row:hover td")}{background:var(--grund)}
${k("tr.lm-det td")}{background:var(--grund)}
@media(min-width:621px){
 ${k(".tbl th")}{font-size:11px;padding:10px 8px;background:var(--grund)}
 ${k(".tbl td")}{padding:10px 8px}
 ${k(".tbl th:first-child,.tbl td:first-child")}{padding-left:12px}
 ${k(".tbl tr.st-sum td,.tbl tr.totrow2 td")}{background:var(--grund);border-top:1px solid var(--linie-weich)}
 ${k("tr.lm-row td.b:first-child")}{font-weight:650;color:var(--tinte)}
/* dans une cellule, la puce prend un cran de moins (11 px, la petite puce de la planche 58) : la colonne du nom garde sa largeur */
 ${k(".tbl td .wchip,.tbl td .kf-chip")}{font-size:11px;padding:1px 8px;border-radius:10px}
}
/* — hauteurs du bureau ; au pouce, les 44 px de la maison restent — */
@media(min-width:821px){
 ${k(".seg2 button")}{min-height:30px;padding:0 12px}
 ${k(".btn,.btn-ghost")}{min-height:36px;padding:0 12px}
 ${k(".btn-prim.sm,.btn-ghost.sm")}{min-height:28px;padding:0 10px}
 ${k(".mp button")}{width:32px;height:32px}
 ${k(".inp.search")}{min-height:36px}
}
/* — téléphone : carte resserrée, cartes de tableau alignées sur la carte v32 — */
@media(max-width:640px){
 ${k(".sec")}{border-radius:16px}
 ${k(".sec-h>.sec-n")}{padding:12px 2px 12px 14px}
 ${k(".sec-h>.sec-t")}{padding:12px 10px 12px 6px}
 ${k(".sec>.sec-h")}{column-gap:0}
}
@media(min-width:1600px){
 ${k(".hint,.sec>.sec-sub")}{max-width:90ch}
}
@media(max-width:620px){
 ${k(".tbl.tbl-karten tbody tr")}{background:var(--flaeche);border:1px solid var(--linie);border-left:4px solid var(--akzent);border-radius:16px}
 ${k(".tbl.tbl-karten tbody tr.st-sum")}{background:var(--grund);border-left-color:var(--tinte)}
 ${k(".table-scroll:has(>.tbl.tbl-karten)")}{max-height:62vh;overflow-y:auto;overscroll-behavior:auto}
}
`;
};

// — 59 · Lohn-Automatik : le Prüfassistent (chiffres = .kpi v32, causes = lignes .drow) —
const auto = (() => {
  const k = (sel) => pre(".rf-lohn-auto", sel);
  return `
${k(".lohn-pruef .kf-zahl")}{background:var(--flaeche);border:1px solid var(--linie);border-radius:16px;padding:14px 16px;box-shadow:none}
${k(".lohn-pruef .kf-zahl b")}{font-size:28px;font-weight:700;letter-spacing:-.025em;font-variant-numeric:tabular-nums;color:var(--tinte)}
${k(".lohn-pruef .kf-zahl b.red")}{color:var(--st-gefahr)}
${k(".lohn-pruef .kf-zahl b.green")}{color:var(--st-ok)}
@media(max-width:640px){
 ${k(".lohn-pruef .kf-zahl b")}{font-size:22px;white-space:nowrap}
}
${k(".lohn-pruef .kf-zahl:not([data-anker=lohn-pa-stunden]) small")}{font-size:11.5px;font-weight:600;letter-spacing:.09em;text-transform:uppercase;color:var(--tx-muted)}
${k(".lohn-pruef .kf-zahl[data-anker=lohn-pa-stunden] small")}{font-size:12.5px;font-weight:500;letter-spacing:normal;text-transform:none;color:var(--tx-muted);line-height:1.35}
${k(".lohn-pruef .kf-item")}{background:var(--flaeche);border:1px solid var(--linie);border-radius:14px;box-shadow:none}
${k(".lohn-pruef .kf-item.orange")}{background:var(--akzent-weich)}
${k(".lohn-pruef .kf-item.rot")}{background:var(--st-gefahr-fl)}
${k(".lohn-pruef .kf-item-t")}{font-weight:650;color:var(--tinte)}
/* == ANKER-css-seite-lohnauto == ① les chiffres du Prüfassistent : une bande à filets au lieu de cinq
   pavés empilés sur deux rangées ; ② la colonne Mitarbeiter du Lohn-Monat prend la place de sa pastille
   et de ses lignes AZK (101 px : serpent de quatre lignes) ; ③ la colonne Mitarbeiter de l AZK-Entscheid
   garde son nom et son taux sur deux lignes, et sous 1280 px (où la table défile de
   toute façon) ses têtes de colonne ne montent plus sur cinq lignes ; ④ le Monatsabschluss en grille : point, intitulé, état, explication et
   renvoi chacun dans sa colonne, au lieu d un renvoi qui retombe au bord gauche. Les tableaux défilent
   déjà dans leur cadre : rien ne déborde de la page. */
${k(".lohn-pruef .kf-zahlen")}{display:flex;flex-wrap:wrap;gap:0;border:1px solid var(--linie);border-radius:16px;background:var(--flaeche);overflow:hidden}
${k(".lohn-pruef .kf-zahlen>.kf-zahl")}{flex:1 1 150px;min-width:0;margin:0;border:0;border-left:1px solid var(--linie-weich);border-radius:0;background:transparent}
${k(".lohn-pruef .kf-zahlen>.kf-zahl:first-child")}{border-left:0}
${k(".sec-b>.drow:has(>.ma-punkt)")}{display:grid;grid-template-columns:20px minmax(140px,220px) minmax(84px,max-content) minmax(0,1fr);column-gap:12px;row-gap:2px;align-items:baseline}
${k(".sec-b>.drow:has(>.ma-punkt)>.w150")}{width:auto;min-width:0}
${k(".sec-b>.drow>:nth-child(n+5):is(.ma-punkt,.ma-punkt~*,:has(~.ma-punkt))")}{grid-column:4}
${k(".sec-b>.drow>:nth-child(3):is(.ma-punkt,.ma-punkt~*,:has(~.ma-punkt))")}{justify-self:start;margin-left:0}
@media(min-width:621px){
 ${k(".lohn-tbl td.b:first-child")}{min-width:220px}
 ${k(".table-scroll>.tbl:not(.lohn-tbl)>tbody>tr>td.b:first-child")}{min-width:150px}
}
@media(min-width:621px) and (max-width:1279px){
 ${k(".table-scroll>.tbl:not(.lohn-tbl)>thead>tr>th")}{min-width:120px}
}
@media(max-width:620px){
 ${k(".lohn-pruef .kf-zahlen")}{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
 ${k(".lohn-pruef .kf-zahlen>.kf-zahl")}{min-width:0;border-left:0;border-top:1px solid var(--linie-weich)}
 ${k(".lohn-pruef .kf-zahlen>.kf-zahl:nth-child(2n)")}{border-left:1px solid var(--linie-weich)}
 ${k(".lohn-pruef .kf-zahlen>.kf-zahl:nth-child(-n+2)")}{border-top:0}
 ${k(".lohn-pruef .kf-zahl b")}{font-size:clamp(17px,5vw,22px)}
 ${k(".sec-b>.drow:has(>.ma-punkt)")}{grid-template-columns:20px minmax(0,1fr) auto}
 ${k(".sec-b>.drow>:nth-child(n+4):is(.ma-punkt,.ma-punkt~*,:has(~.ma-punkt))")}{grid-column:2/-1}
}
/* ---- fin ANKER-css-seite-lohnauto ---- */
`;
})();

// — 60 · Lohnabrechnungen : formulaire en barre d'actions, archive en lignes de tableau —
const abr = (() => {
  const k = (sel) => pre(".rf-lohnabr", sel);
  return `
${k(".lohn-form .lbl")}{font-size:11.5px;font-weight:600;letter-spacing:.09em;text-transform:uppercase;color:var(--tx-muted)}
${k(".lohn-form .inp")}{border:1px solid var(--linie-stark);border-radius:10px;background:var(--flaeche);color:var(--tinte)}
${k(".lohn-form .btn-ghost.filebtn")}{border-radius:10px}
${k(".dayblk")}{margin:0 0 12px;border:1px solid var(--linie);border-radius:14px}
${k(".dayname")}{background:var(--grund);font-size:11px;font-weight:600;letter-spacing:.07em;color:var(--tx-muted);padding:10px 12px;margin:0;border-bottom:1px solid var(--linie)}
${k(".dayblk>.drow")}{padding:10px 12px;border-bottom:1px solid var(--linie-weich);gap:12px;font-size:13px;align-items:center;flex-wrap:wrap}
${k(".dayblk>.drow:last-child")}{border-bottom:0}
${k(".dayblk>.drow:hover")}{background:var(--akzent-weich)}
${k(".dayblk>.drow .fns")}{font-size:12px;color:var(--tx-muted);min-width:0;overflow-wrap:break-word}
${k(".dayblk>.drow .linkbtn")}{display:inline-flex;align-items:center;min-height:28px;padding:0 9px;border:1px solid var(--linie-stark);border-radius:8px;background:var(--flaeche);color:var(--tinte);font-size:12px;font-weight:600}
${k(".dayblk>.drow .edp-del")}{min-width:28px;min-height:28px;border-radius:8px;color:var(--st-gefahr)}
${k(".dayblk>.drow .edp-del:hover")}{background:var(--st-gefahr-fl)}
${k(".empty")}{background:transparent;border:1px dashed var(--linie-stark);border-radius:12px;color:var(--tx-muted);font-size:12.5px;padding:24px 18px}
@media(max-width:420px){
 ${k(".dayblk>.drow .w150")}{width:auto;flex:1 1 100%}
}
`;
})();

// — 61 · Stundenlöhne : champs de cellule, notes, Konditionen mit Gültig-ab —
const saetze = (() => {
  const k = (sel) => pre(R61, sel);
  return `
${k(">.hint:not(.rf-lohn-betrag-hinweis):not(.rf-lohn-zustaendig)")}{border:1px dashed var(--linie-stark);border-radius:12px;padding:12px 14px;font-size:12.5px}
${k(".tbl.loehne .inp.cell")}{border:1px solid var(--linie);border-radius:8px;background:var(--flaeche);color:var(--tinte)}
${k(".tbl.loehne .inp.cell:disabled")}{background:transparent;border-color:transparent}
${k(".tbl.loehne .linkbtn")}{display:inline-flex;align-items:center;min-height:28px;padding:0 9px;border:1px solid var(--linie);border-radius:8px;background:var(--flaeche);font-size:12px;font-weight:600}
${k(".kge-neu.card,.kge-serie.card,.kge-ruecknahme.card")}{background:var(--flaeche);border:1px solid var(--linie);border-radius:20px;box-shadow:var(--sh-2)}
${k(".kge-feld>span")}{font-size:11.5px;font-weight:600;letter-spacing:.09em;text-transform:uppercase;color:var(--tx-muted)}
${k(".kge-version")}{border-top-color:var(--linie-weich)}
@media(max-width:390px){
 ${k(".kge-stichtag")}{min-width:0}
}
`;
})();

// — le bandeau 🔒 « Beträge … » posé AU-DESSUS des quatre écrans (hors racine) : une mention discrète —
const hinweis = `
.rf-lohn-betrag-hinweis,[data-theme=dark] .rf-lohn-betrag-hinweis{background:var(--st-neutral-fl);color:var(--tx-muted);border:0;border-radius:10px;font-size:12.5px}
@media(min-width:1600px){.rf-lohn-betrag-hinweis{max-width:90ch}}
`;

export const REFONTE_LOHN_CSS = `
@media screen{
${PORTEES.map(bloc).join("")}${auto}${abr}${saetze}${hinweis}}
/* 23.12 · CSS-BUERO lot 11, tablette. Prüfassistent : le montant et son « € » restent sur une ligne. */
@media(min-width:641px) and (max-width:1024px){.shell .rf-lohn-monat .kf-zahlen .kf-zahl>b{font-size:23px;white-space:nowrap}}
/* 23.12 · CSS-BUERO : Lohn (automatisch) et Lohn-Monat ne sautent plus au chargement (affichage seulement). Le squelette de « Lohnkosten für die
   Statistik » prend la hauteur de la carte qui vient, pas celle d'une page : le mois, déjà là, était poussé hors de l'écran. */
@media(min-width:768px){.content>.stk:has(>.sec:only-child>.sec-b[aria-busy="true"]){margin-bottom:100vh;margin-bottom:100svh}
.shell .content>.skel-lade:has(~[data-anker="lohnmonat"]){box-sizing:border-box;min-height:154px;margin:12px 0}}
/* 24.12 · A6 : Stundenlöhne au téléphone. 1 092 px de tableau dans 306 : on glissait sans voir la fonction. Une personne = une carte, chaque champ
   porte son nom au-dessus (data-lbl), trois par ligne. Affichage seulement ; au-dessus de 620 px et à l'impression, le tableau reste le même. */
@media screen and (max-width:620px){
.shell .content .table-scroll.tarif-matrix>.tbl.loehne{display:block;width:100%;min-width:0}
.shell .content .table-scroll.tarif-matrix>.tbl.loehne>thead{display:none}
.shell .content .table-scroll.tarif-matrix>.tbl.loehne>tbody{display:block}
.shell .content .table-scroll.tarif-matrix>.tbl.loehne>tbody>tr{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--sp-3) var(--sp-2);padding:var(--sp-3);border-bottom:1px solid var(--linie-stark);background:var(--flaeche)}
.shell .content .table-scroll.tarif-matrix>.tbl.loehne>tbody>tr>td{display:flex;flex-direction:column;justify-content:flex-end;gap:var(--sp-1);min-width:0;max-width:none;padding:0;border:0;text-align:start;white-space:normal;background:transparent}
.shell .content .table-scroll.tarif-matrix>.tbl.loehne>tbody>tr>td::before{content:attr(data-lbl);color:var(--tx-muted);font-size:var(--fs-xs);line-height:1.25;overflow-wrap:break-word}
.shell .content .table-scroll.tarif-matrix>.tbl.loehne>tbody>tr>td:not([data-lbl])::before{content:none}
.shell .content .table-scroll.tarif-matrix>.tbl.loehne>tbody>tr>:is(td.b:first-child,td[colspan],td:has(>.w-vertrag)){grid-column:1/-1}
.shell .content .table-scroll.tarif-matrix>.tbl.loehne>tbody>tr>td.b:first-child{position:static;flex-flow:row wrap;justify-content:flex-start;align-items:center;gap:var(--sp-2)}
.shell .content .table-scroll.tarif-matrix>.tbl.loehne>tbody>tr>td>:is(.inp,.jw,span,div){max-width:100%}
.shell .content .table-scroll.tarif-matrix>.tbl.loehne>tbody>tr>td .inp.inp.cell{box-sizing:border-box;width:100%;min-width:0;max-width:none}
.shell .content .table-scroll.tarif-matrix>.tbl.loehne>tbody>tr>td.tm-leer,.shell .content .table-scroll.tarif-matrix>.tbl.loehne>tbody>tr.lm-det:where(:has(>td.tm-leer)):not(:has(>td[class="r fns"])){display:none}
}
`;
