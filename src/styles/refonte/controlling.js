// REFONTE 2026-11 — Ressort Controlling (planches 12-17).
// Aspect seulement : sélecteurs bornés au domaine (sauf basis), aucun texte, aucune ancre retirée.
//
// LES RACINES DU DOMAINE. Chaque règle de ce fichier commence par l une d elles :
//   .co-monat            Monat (MonatView, App.jsx) — classe ajoutée sur sa racine
//   .co-finanzen         Finanzen (FinanzenView, App.jsx) — classe ajoutée sur sa racine
//   .wis                 Wirtschaft (Wirtschaft.jsx) — racine existante
//   .wis ~ .sec          Erlös je Schicht, monté sous Wirtschaft (même écran)
// Les quatre écrans de la Statistik (Rentabilität, Kosten-Zuordnung, Kostenmodell)
// ont pour racine « kf-lt stk », que Lohn, Unterkunft, Projekte et Abwesenheit
// portent aussi. Leur JSX (src/modules/statistik) n est pas dans le périmètre de ce
// lot : la racine est donc reconnue par ce qu elle seule contient (:has), sans
// toucher au code. Chaque marque est propre à l écran (vérifiée par grep) :
//   .st-sortl                       Rentabilität je Baustelle (tri + Kunden)
//   > .sec tr[data-baustelle]       Baustellen-Pilotage (Wirtschafts-Cockpit, même écran)
//   .ki-tabelle                     Kosten-Zuordnung (Inventar + Vorschläge)
//   > .sec > .sec-b > .st-form:not([style])   Kostenmodell (le formulaire du Lohn porte un style)
// Les règles :has sont écrites À PART des autres : un navigateur qui ne lirait pas
// :has jetterait la règle entière, et les écrans Monat/Finanzen/Wirtschaft
// perdraient leur mise en forme avec elle.
//
// Couleurs : uniquement les jetons sémantiques de la maison (clair et sombre suivent
// seuls) ; aucune couleur en dur, aucun dégradé, aucun !important.
// Tailles : les px EXACTS des planches 12-17 (Proprietaire, 05.11, « px exacts partout ») ; le jeton reste là où
// la planche n a pas d équivalent (.kv.long, chiffre long propre à l app). Au téléphone, le chiffre des tuiles
// prend la taille des planches 75-83 (.m-kpi b, 22 px).

const EBENE = [".co-monat", ".co-finanzen", ".wis", ".wis ~ .sec"];
const HAS = [ // M3 11.11 (PR-verw-l-06) : plus de :has hors sujet — l'élément témoin marque sa racine (src/modules/statistik/wurzelMarke.js) ; spécificité tenue
  ".kf-lt.stk[data-rf-sortl]",                 // = .kf-lt.stk:has(.st-sortl)                                  (0,3,0)
  "div.kf-lt.stk.stk[data-rf-pilotage]",       // = .kf-lt.stk:has(> .sec tr[data-baustelle])                  (0,4,1)
  ".kf-lt.stk[data-rf-kinv]",                  // = .kf-lt.stk:has(.ki-tabelle)                                (0,3,0)
  ".kf-lt.stk.stk.stk.stk[data-rf-form]",      // = .kf-lt.stk:has(> .sec > .sec-b > .st-form:not([style]))    (0,6,0)
];

/** Une règle posée sous chaque racine du domaine : une fois pour les racines
 *  simples, une fois pour les racines reconnues par :has. */
const r = (sels, body) => {
  const liste = [].concat(sels);
  const unter = (wurzeln) => wurzeln.flatMap((w) => liste.map((s) => w + " " + s)).join(",");
  return unter(EBENE) + "{" + body + "}\n" + unter(HAS) + "{" + body + "}\n";
};

// ---- les cartes (planches 12-17 : .card, rayon 20, filet clair, en-tête blanc) ----
const KARTEN = [
  r(".sec", "background:var(--flaeche);border:1px solid var(--linie);border-radius:var(--r-l);margin-bottom:var(--sp-4)"),
  // l en-tête de carte : blanc sur blanc, séparé par un filet doux (.sech)
  r(".sec>.sec-h", "background:var(--flaeche);border-bottom:1px solid var(--linie-weich)"),
  r(".sec>.sec-h::after", "content:none"),
  r(".sec>.sec-h .sec-t", "color:var(--tinte)"),
  // la note de bas de carte (« Stand… », « Annahme… ») : fond papier, filet
  r(".hint", "background:var(--grund);border:1px solid var(--linie-weich);color:var(--tx-muted)"),
].join("");

// ---- Erlös je Schicht (sous Wirtschaft) : la carte elle-même ----
const ERLOES = `
.wis ~ .sec{background:var(--flaeche);border:1px solid var(--linie);border-radius:var(--r-l)}
.wis ~ .sec>.sec-h{background:var(--flaeche);border-bottom:1px solid var(--linie-weich)}
.wis ~ .sec>.sec-h::after{content:none}
.wis ~ .sec>.sec-h .sec-t{color:var(--tinte)}
`;

// ---- les tableaux (.tbl : en-tête sur fond papier, filets, survol) ----
const TABELLEN = [
  r([".tbl th", ".table-scroll thead th"], "background:var(--grund);color:var(--tx-muted);font-size:11px;letter-spacing:.07em;padding:10px 12px;border-bottom:0;box-shadow:inset 0 -1px 0 var(--linie)"),
  r(".tbl td", "padding:10px 12px;border-bottom:1px solid var(--linie-weich)"),
  r(".tbl tbody tr:hover>td", "background:var(--grund)"),
  // l inventaire des coûts : sa ligne d en-tête parle comme un en-tête de tableau
  r(".ki-kopf", "background:var(--grund);color:var(--tx-muted);letter-spacing:.07em"),
].join("");

// ---- les tuiles de chiffres (.kpi : sur-titre en haut, chiffre dessous) ----
const KPI = [
  r(".kpis", "grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),1fr));gap:14px"),
  r(".kpi", "display:flex;flex-direction:column;gap:6px;padding:16px 18px;border-radius:var(--r-m);background:var(--flaeche);border:1px solid var(--linie);box-shadow:var(--sh-1)"),
  // le liseré de couleur de gauche n existe pas au canvas : le chiffre porte déjà sa couleur
  r(".kpi>.ka", "display:none"),
  r(".kpi>.kl", "order:-1;margin:0;font-size:11.5px;font-weight:600;letter-spacing:.09em;color:var(--tx-muted)"),
  r(".kpi .kv", "font-size:28px;font-weight:700;letter-spacing:-.025em;line-height:1"),
  r(".kpi .kv.long", "font-size:var(--fs-2xl)"),
].join("");

// ---- les commandes : segments, pager du mois, boutons, pastilles ----
const KNOEPFE = [
  r([".seg2", ".st-period .seg"], "background:var(--grund);border:1px solid var(--linie);border-radius:var(--r-s);padding:3px;gap:2px"),
  r([".seg2 button", ".st-period .seg button"], "background:transparent;border:0;border-radius:8px;padding:7px 12px;font-size:13px;font-weight:600;color:var(--tx-muted);box-shadow:none"),
  r([".seg2 button.on", ".st-period .seg button.on"], "background:var(--flaeche);color:var(--tinte);box-shadow:var(--sh-1)"),
  r([".mp button", ".st-nav button"], "background:var(--flaeche);border:1px solid var(--linie-stark);border-radius:var(--r-s);color:var(--tinte);font-weight:600"),
  r(".mp-l", "font-weight:700;color:var(--tinte)"),
  r([".btn-ghost", ".btn.ghost"], "background:var(--flaeche);border:1px solid var(--linie-stark);border-radius:var(--r-s);color:var(--tinte);font-weight:600;box-shadow:none"),
  // le bouton principal du canvas : or plein, sans dégradé ni ombre
  r([".btn-prim", ".btn.ok"], "background:var(--akzent);border-color:transparent;border-radius:var(--r-s);color:var(--auf-akzent);font-weight:650;box-shadow:none"),
  // les pastilles du canvas (.chip) : pilule, casse de la phrase
  r(".wchip", "border-radius:var(--r-voll);padding:3px 10px;font-size:12px;font-weight:600;letter-spacing:0;text-transform:none"),
  // dans une cellule de tableau, la pastille reste d un seul tenant (« Unvollständig · vorläufig »
  // se cassait en deux lignes dans une pilule ronde)
  r(".tbl td .wchip", "white-space:nowrap"),
  // le bouton « Speichern » du Kostenmodell : la taille du .prim de la planche
  r(".st-form>.btn", "font-size:13.5px"),
].join("");

// ---- Statistik : libellés du formulaire, sommaires dépliables ----
const FORM = [
  // les libellés du formulaire « Eigene Kosten erfassen » : 10 px graisse 800 serrés → sourcil de la planche
  r(".st-form>label", "font-size:11px;font-weight:600;letter-spacing:.07em;color:var(--tx-muted)"),
  // « ▸ DATEV-Einstellungen … » : un sommaire natif en 16 px maigre, sans style
  r("details>summary", "font-size:13.5px;font-weight:600;color:var(--tinte);cursor:pointer"),
  // l inventaire des coûts sous 1100 px : sa grille (≥ 818 px) était rognée, la colonne « Betrag »
  // sortait de l écran sans défilement → le tableau défile au lieu de rogner
  r(".ki-tabelle", "overflow-x:auto"),
  // « Rentabilität je Kunde » au téléphone : le tableau (1 240 px) n est pas mis en cartes et son
  // enveloppe rognait tout au-delà de 334 px → l enveloppe défile
  r(".tbl-wrap", "overflow-x:auto"),
].join("");

// ---- Monat : colonne principale + colonne de côté, barres fines, lignes filetées ----
const MONAT = `
.co-monat .cock-cols{grid-template-columns:minmax(0,1fr) minmax(300px,360px)}
.co-monat .bar{margin-bottom:var(--sp-2)}
.co-monat .bl{font-size:13.5px;font-weight:600}
.co-monat .bt{height:10px;border-radius:5px;background:var(--linie-weich)}
.co-monat .bf{border-radius:5px}
.co-monat .bv{font-size:13.5px;color:var(--tinte)}
.co-monat .drow{padding:8px 0;font-size:13.5px}
.co-monat .drow+.drow{border-top:1px solid var(--linie-weich)}
@media(min-width:561px){
.co-monat .bl{width:auto;flex:0 1 110px;min-width:0;overflow-wrap:break-word}
.co-monat .bv{width:auto;flex:0 0 auto;min-width:44px;text-align:right}
}
`;

// ---- Finanzen : la carte de chaque Baustelle est blanche comme les cartes de la planche
// (son dégradé froid laissait la 1re colonne collante, blanche, en bande sur fond teinté) ----
const FINANZEN = `
.co-finanzen .bst-card{background:var(--flaeche);border-color:var(--linie)}
`;

// ---- Wirtschaft : en-tête en carte, trois niveaux en tuiles, tableau papier ----
const WIRTSCHAFT = `
.wis .wis-kopf{border-radius:var(--r-l);background:var(--flaeche)}
.wis .wis-stufe{border-radius:var(--r-m);padding:16px 18px}
.wis .wis-stufe-titel{font-size:11.5px;font-weight:600;color:var(--tx-muted)}
.wis .wis-stufe-zahl{font-size:28px;font-weight:700;letter-spacing:-.025em}
.wis .wis-vergleich>div{background:var(--flaeche);border:1px solid var(--linie);border-radius:var(--r-m);padding:12px 14px}
.wis .wis-tabelle-halt{border-radius:var(--r-m)}
.wis .wis-tabelle th{background:var(--grund);font-size:11px;letter-spacing:.07em;text-transform:uppercase;font-weight:600}
.wis .wis-tabelle tbody tr:hover{background:var(--grund)}
.wis .wis-rang-z{border-radius:var(--r-m)}
.wis .wis-titel{font-weight:700;letter-spacing:-.01em}
.wis .wis-h3{font-size:16px;font-weight:650}
.wis .wis-tabelle-halt+.wis-h3{margin-top:16px}
.wis .wis-rang-t{font-size:13.5px;overflow-wrap:break-word}
.wis .field>span{font-size:13px;font-weight:600;color:var(--tinte)}
.wis .wis-form{align-items:start}
`;

// ---- tablette et téléphone : une colonne, deux tuiles par rang, le pouce ----
const SCHMAL = `
@media(max-width:1020px){
${r(".cock-cols", "grid-template-columns:minmax(0,1fr)")}}
@media(max-width:640px){
${r(".kpis", "grid-template-columns:repeat(2,minmax(0,1fr));gap:10px")}${r(".kpi", "padding:14px")}${r(".kpi .kv", "font-size:22px")}${r(".kpi .kv.long", "font-size:var(--fs-xl)")}${r([".seg2 button", ".st-period .seg button"], "min-height:var(--tap)")}${r(".st-form", "grid-template-columns:minmax(0,1fr)")}}
`;

// ---- téléphone : une liste de cartes (tableau replié) reste dans sa boîte, la case à cocher a une vraie cible ----
// Finanzen, Erlös je Baustelle : l enveloppe .fin-bst-liste ne compte pas au bureau (display:contents),
// au téléphone elle devient la boîte de 62vh — une liste de chantiers n allonge plus la page sans fin.
const KARTENLISTE = `
.co-finanzen .fin-bst-liste{display:contents}
@media(max-width:620px){
${r(".table-scroll:has(>.tbl.tbl-karten)", "max-height:62vh;overflow-y:auto;overscroll-behavior:auto")}${r(".st-wahl", "min-width:44px;justify-content:center")}.co-finanzen .fin-bst-liste{display:block;max-height:62vh;overflow-y:auto;overscroll-behavior:auto}}
`;

// ---- très grand écran : un paragraphe de note ne court pas sur 2000 px, la carte garde sa pleine largeur ----
const LESBAR = `
@media(min-width:1600px){
${r([".hint", ".sec>.sec-sub"], "max-width:90ch")}}
`;

// == ANKER-css-seite-controlling == Monat & Statistik (huit chiffres sur deux rangées), Kosten & Erlöse
// (quatre tuiles), Wirtschaft et la Statistik : les chiffres en une bande à filets au lieu de tuiles
// séparées (une case enveloppée, comme « Lohnsumme », est vêtue avec sa tuile). Le filet est le fond du cadre vu à travers un interstice de 1 px : il reste juste quand la
// bande passe à la ligne. Au bureau quatre par rangée, au téléphone deux. Et la colonne Baustelle des
// tableaux qui défilent déjà dans leur cadre (Rentabilität je Baustelle et je Kunde, partout ; le Pilotage
// sous 1280 px seulement, car à 1440 px il tient sans défiler) prend 180 px : « Demo · Zweibrücken Hbf
// (läuft) » ne monte plus sur trois lignes.
const BANDE = `
${r(".kpis", "display:flex;flex-wrap:wrap;gap:1px;padding:0;border:1px solid var(--linie);border-radius:16px;background:var(--linie-weich);overflow:hidden;box-shadow:none")}${r(".kpis>.kpi", "flex:1 1 calc(25% - 1px);min-width:0;margin:0;border:0;border-radius:0;background:var(--flaeche);box-shadow:none")}${r(".kpis>:not(.kpi)", "display:flex;flex:1 1 calc(25% - 1px);min-width:0;margin:0;background:var(--flaeche)")}${r(".kpis>:not(.kpi)>.kpi", "flex:1 1 auto;min-width:0;margin:0;border:0;border-radius:0;background:var(--flaeche);box-shadow:none")}
@media(min-width:621px){
${r(".tbl-wrap>.tbl>tbody>tr>td:first-child", "min-width:180px")}}
@media(min-width:621px) and (max-width:1279px){
${r(".table-scroll>.tbl>tbody>tr>td.b:first-child", "min-width:180px")}}
@media(max-width:640px){
${r([".kpis>.kpi", ".kpis>:not(.kpi)"], "flex-basis:calc(50% - 1px)")}}
`;
// ---- fin ANKER-css-seite-controlling ----

export const REFONTE_CONTROLLING_CSS = `
/* REFONTE 2026-11 · Controlling (planches 12-17) — racines : .co-monat, .co-finanzen, .wis, et les racines kf-lt stk de la Statistik reconnues par :has */
${KARTEN}${ERLOES}${TABELLEN}${KPI}${KNOEPFE}${FORM}${MONAT}${FINANZEN}${WIRTSCHAFT}${SCHMAL}${KARTENLISTE}${LESBAR}${BANDE}
/* 23.12 · CSS-BUERO lot 3. Kosten-Zuordnung et Kostenmodell : la valeur choisie se lit en entier (elle va à la ligne),
   les libellés d'une rangée sont à la même hauteur, le texte de « Speichern » au milieu, les notes décollées. */
.kf-lt.stk :is(.ki-tabelle,.st-form) .jw-wert{white-space:normal;overflow-wrap:break-word;overflow:visible;text-overflow:clip}
.kf-lt.stk :is(.ki-tabelle,.st-form) .jw-knopf{padding-top:5px;padding-bottom:5px}
.kf-lt.stk .hint+:is(.ki-tabelle,.st-massen){margin-top:10px}
/* A6 · 23.12 : le choix grandit avec son texte (44 figés pour trois lignes) ; de 821 à 1199 les cinq colonnes ne tenaient pas à
   côté du menu, « Ergebnis » et « Betrag » sortaient du cadre : la ligne se range comme sous 820. */
.kf-lt.stk .ki-tabelle .ki-wahl{height:auto}
@media(min-width:821px) and (max-width:1199px){
 .kf-lt.stk .ki-tabelle .ki-kopf{display:none}
 .kf-lt.stk .ki-tabelle .ki-zeile{grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:8px 16px;padding:12px 14px}
 .kf-lt.stk .ki-tabelle .ki-kat{grid-column:1;grid-row:1}
 .kf-lt.stk .ki-tabelle .ki-wahl-z{grid-column:2;grid-row:1}
 .kf-lt.stk .ki-tabelle .ki-status{grid-column:1;grid-row:2}
 .kf-lt.stk .ki-tabelle .ki-wirkt{grid-column:2;grid-row:2;justify-content:flex-start;text-align:left}
 .kf-lt.stk .ki-tabelle .ki-betrag{grid-column:1/-1;justify-content:space-between;align-items:baseline}
 .kf-lt.stk .ki-tabelle .ki-betrag:before{content:attr(data-lbl);font-size:var(--fs-xxs);font-weight:600;text-transform:uppercase;color:var(--tx-muted)}
}
@media(min-width:641px){
.kf-lt.stk .st-form{align-items:start}
.kf-lt.stk .st-form>label input.inp{min-height:44px}
.kf-lt.stk .st-form>.btn{justify-content:center}}
/* Wirtschaft : le texte au milieu de sa pastille ; le champ « Frist » a son cadre ; boutons, liste de choix et tableaux décollés ;
   une cause « non comptée » se distingue par son fond, plus par un texte pâle (2,92 → au-dessus de 4,5). */
.wis .wis-chip{padding:5px 13px}
.wis .field>.datum-feld{border:1px solid var(--linie);border-radius:var(--r-s);background:var(--flaeche)}
.wis .wis-sim+.btn,.wis .wis-aktionen+.wis-leer{margin-top:var(--sp-3)}
.wis .wis-rang-z.wis-stumm{opacity:1;background:var(--grund)}
@media(min-width:641px){
.wis .wis-form>.field>input:not([type=checkbox]){min-height:44px}
.wis ~ .sec .sec-b>.jw+*,.wis ~ .sec .table-scroll+.table-scroll,.wis ~ .sec [data-anker="erloes-mehrfach"]+.table-scroll{margin-top:var(--sp-3)}
.wis ~ .sec [data-anker="erloes-mehrfach"]>.table-scroll:first-child td>.btn{margin-left:8px}}
/* 23.12 · CSS-BUERO lot 4. Kosten & Erlöse : la note du Kraftstoff ne colle plus à la bande de chiffres. */
.co-finanzen .kpis:has(+.hint){margin-bottom:var(--sp-3)}
/* 23.12 · CSS-BUERO lot 5. Rentabilität : « Kunde » et « Sortierung » à côté de leur liste ; au-dessus, le mot touchait le filet de la carte. */
@media(min-width:641px){
.stk .sec-h .st-sortl{flex-direction:row;align-items:center;gap:var(--sp-2)}
.stk .sec-h .st-sortl>.jw{padding:0}}
/* 23.12 : les zéros du tableau restent discrets mais lisibles (3,17 avant) */
.tb-modul.tb-modul[data-design] .tb-cp .tb-spiegel>table td[data-null]{color:color-mix(in oklab,var(--tbd-muted) 94%,var(--tbd-card))}
/* 23.12 : « Kraftstoff … noch nicht berechnet » au téléphone : la phrase puis son bouton (flex:1 en ligne dans App.jsx) */
@media(max-width:620px){.co-finanzen .hint:has(>.btn-ghost)>span:first-child{min-width:100%}.co-finanzen .hint:has(>.btn-ghost){flex-wrap:wrap}}
/* 23.12 · CSS-BUERO : les quatre écrans de Controlling ne sautent plus au chargement (principe de .skel-lade, voir la fin de koordination.js). */
@media(min-width:768px){.content>.stk:has(>.sec:only-child>.sec-b>.skel-karte[aria-busy="true"]){margin-bottom:100vh;margin-bottom:100svh}}
/* 23.12 · CSS-BUERO : Rentabilität. Une alarme tient sur une ligne : le nom, répété en entier dans la phrase, prenait quatre lignes dans sa puce ; les réglages DATEV ne collent plus aux notes. */
@media(min-width:1024px){.stk .drow[data-anker="statistiker-alarme"]>.wchip{flex:0 0 15rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}
@media(min-width:768px){.stk .sec-b>.st-period~details{margin-block:var(--sp-2)}
.stk .sec-h>.sec-act:has(>.st-sortl){padding-left:14px}
.co-finanzen .kpi>.kl{hyphens:auto;overflow-wrap:break-word}}
/* CSS-TELEFON 24.12.2026 — un graphique de vingt-six semaines ne se tasse plus dans 300 px (montants superposés, dates coupées) : il garde sa largeur et glisse sous le doigt */
@media screen and (max-width:40rem){.chartbox>.stackbars{overflow-x:auto;padding-bottom:var(--sp-2);scrollbar-width:thin}
 .chartbox>.stackbars>.sb-col{flex:1 0 4.75rem}
 .chartbox:has(>svg){overflow-x:auto;scrollbar-width:thin}
 .chartbox>svg{min-width:36rem}
 .chartbox>svg~.chart-legend{position:sticky;left:0;max-width:100%}}
`;
