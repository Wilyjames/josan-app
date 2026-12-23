// REFONTE 2026-11 — Bausteine de contenu communs à tous les écrans : cartes, tableaux, pastilles de statut, boutons, champs, tuiles de chiffres (planches 01-83, éléments récurrents).
// Aspect seulement : sélecteurs bornés au domaine (sauf basis), aucun texte, aucune ancre retirée.
//
// LOT BASIS (canvas v32, planches 01, 05, 12, 19, 40, 51, 63). Les briques
// génériques de la maison (.sec, .kpi, .tbl, .wchip/.kf-chip, .btn-prim,
// .btn-ghost, .btn-mini, .lbl, .empty, .card) prennent la voix du canvas :
// carte blanche au filet tiède, en-tête de carte sans liseré d or, titre en
// casse normale ; tuile chiffrée avec l étiquette en sourcil AU-DESSUS du
// chiffre ; tête de tableau sur fond papier ; pastilles en casse normale ;
// bouton secondaire au filet tiède, sans ombre.
//
// MÉTHODE, celle de hautDeGamme.js : préfixe .shell (la coque de la Dispo ;
// l app MA est rendue hors d elle et n est pas touchée), donc la même
// spécificité que la couche haut de gamme, battue par la place (feuille
// posée en dernier). Uniquement des jetons de la maison (var(--…),
// color-mix) : aucune couleur en dur, aucun !important, rien de fixe ni
// de collant, aucun display/position/overflow d un élément structurant.
// Les seules tailles qui grandissent le font au-dessus de 640 px : au
// téléphone, rien ne s élargit (casse normale = mots plus étroits).
export const REFONTE_BASIS_CSS = `
.shell .sec{border-color:var(--linie)}
.shell .sec-h{background:var(--flaeche);border-bottom-color:var(--linie-weich)}
.shell .sec-h:after{display:none}
.shell .sec-t{color:var(--tinte);font-weight:700;letter-spacing:.02em}
/* 06.11 (inventaire coque D6) : 119 des 138 titres de carte sont écrits EN CAPITALES dans le code. En
   16 px gras ils criaient (« LEISTUNGSNACHWEISE · AUSGABE · … » sur toute la ligne). Sans toucher au
   texte, ils redeviennent l'intitulé tenu de l'original : 14 px, gras, légèrement espacé, et le titre
   long passe à la ligne au lieu de déborder. */
.shell .sec-t{overflow-wrap:break-word}
@media(max-width:760px){.shell .sec-h .sec-t{white-space:normal;overflow:visible;text-overflow:clip}}

/* 06.11 (inventaire coque D2-D4) : ce qui gardait le style natif du navigateur (13,333 px, texte noir,
   cadre en relief) prend la voix de la maison. Spécificité NULLE (:where) : seul le style natif est
   remplacé, toute règle de classe garde la main. */
:where(.shell .content) :where(button,input,select,textarea){font-family:inherit;font-size:13px;line-height:inherit;color:inherit}
:where(.shell .content) :where(input:not([type=checkbox],[type=radio],[type=range],[type=file],[type=color]),select,textarea):not([class]){border:1px solid var(--linie-stark);border-radius:10px;background:var(--flaeche);padding:6px 10px;min-height:34px;box-sizing:border-box}
.shell .content :where(input[type=checkbox],input[type=radio]){accent-color:var(--st-ok)}
:where(.shell .content) :where(h2,h3,h4){font-size:16px;font-weight:650;line-height:1.3}
/* 06.11 (exigence du propriétaire : « tous les textes s'adaptent à la largeur ») : la description d'un Bereich
   (LN, modules) était coupée à 2 lignes, puis 1, avec « … » (zentraleV2.js:76 et :166). Elle s'affiche
   entière et passe à la ligne. Au téléphone, la maison la retire toujours (lnModul.js:29), inchangé. */
.shell .mod-bereich-unter,.shell .ln-bereich-unter{-webkit-line-clamp:unset;line-clamp:none;overflow:visible}

.shell .kpi{display:flex;flex-direction:column;border-color:var(--linie);background:var(--flaeche)}
.shell .kpi>.kl{order:-1;margin:0 0 var(--sp-2);font-weight:600;letter-spacing:.09em;color:var(--tx-muted)}
.shell .kpi .kv{letter-spacing:-.025em}

/* HOTFIX-FUHRPARK-KW (11.11.2026, ordre du propriétaire « Hotfix corrige ») : LA TUILE CHIFFRÉE TIENT SON TEXTE.
   Relevé dans l'app à 412 px (Fuhrpark › Auto ↔ Mitarbeiter, carte « Fahrzeugbedarf aus dem Wochenplan ») :
   « 2/12 gedeckt · 10 offen » sortait de sa case et « 10 offen » passait SOUS « 0/0 gedeckt », la case KW 47
   d'à côté — deux textes superposés, aucun des deux lisible. La brique .kf-lt-b est partout un élément flex
   que sa couche de domaine met à min-width:0 (fuhrpark, material, koordination, personal) : sa largeur descend
   sous celle de son texte, et ce qui ne peut pas passer à la ligne déborde sur la tuile voisine.
   LA GARDE COMMUNE, donc, pour TOUS les usages de .kf-lt-b (Fuhrpark, Kraftstoff, Material, Koordination,
   Personal, Lohn, Abschluss, Verwaltung) : l'étiquette et le montant passent à la ligne DANS leur case, et un
   mot plus large que la case (un long montant) se coupe au lieu d'en sortir. Jamais d'ellipse : le chiffre
   reste lisible et entier. Rien d'autre ne bouge — ni largeur de tuile, ni fond, ni taille de texte.
   Banc : src/__tests__/hotfix-fuhrpark-kw-1111/. */
.shell .kf-lt-b>*{min-width:0;max-width:100%}
.shell .kf-lt-b :is(b,.lbl,.kf-k){white-space:normal;overflow-wrap:break-word}

.shell .tbl thead th{background:var(--grund);color:var(--tx-muted);font-weight:600;letter-spacing:.07em;box-shadow:inset 0 -1px 0 var(--linie)}
.shell .table-scroll .tbl thead th:first-child{background:var(--grund)}

.shell .wchip,.shell .kf-chip{text-transform:none;letter-spacing:.005em;font-weight:600}

.shell .btn-prim{border-color:var(--akzent);box-shadow:0 1px 2px color-mix(in srgb,var(--hg-schatten-farbe) 10%,transparent)}
.shell .btn-ghost{border-color:color-mix(in srgb,var(--linie-stark) 93%,var(--tinte));box-shadow:none}
.shell .btn-ghost:hover:not(:disabled){background:color-mix(in srgb,var(--akzent) 6%,var(--flaeche));border-color:color-mix(in srgb,var(--akzent) 55%,transparent)}
.shell .btn-mini{border-radius:8px;font-weight:600}

.shell .lbl{text-transform:none;letter-spacing:0;font-weight:600;color:var(--tinte)}

.shell .empty{background:color-mix(in srgb,var(--akzent) 3%,var(--flaeche));border:1px dashed color-mix(in srgb,var(--linie-stark) 93%,var(--tinte));border-radius:var(--hg-r-kachel);color:var(--tx-muted)}

@media(min-width:641px){
 .shell .sec-t{font-size:14px}
 .shell .kpi>.kl{font-size:11.5px}
 .shell .tbl thead th{font-size:11px}
 .shell .wchip,.shell .kf-chip{font-size:12px;padding:3px 10px}
 .shell .lbl{font-size:13.5px}
 /* D1 : un seul champ .inp (il en existait trois tailles, 15/13/12 px) ; le téléphone garde 15 px et 44 px (cible tactile, pas de zoom iOS) */
 .shell :where(.content) .inp:not(.jw){font-size:13.5px;border-width:1px;border-color:var(--linie-stark);border-radius:10px}
}
@media(min-width:1021px){.shell :where(.content) input.inp{min-height:38px;padding-top:7px;padding-bottom:7px}}
@media(min-width:761px){
 .shell .sec-n:has(>.sec-ic){padding:10px 2px 10px 18px}
 .shell .sec-ic{width:36px;height:36px;border-radius:11px;background:var(--akzent-weich)}
 .shell .card{border-radius:var(--hg-r-kachel)}
}
/* LONGUES LISTES : une liste longue défile dans sa boîte, comme .table-scroll (62vh), la ligne des titres reste en haut ; arrivée au bout, la page reprend la molette. Papierkorb (Dokumente), écarts de la Durchführung, lacunes de l'Auditmappe, Verlauf des LN. */
@media screen{
 .shell .content .pk-rahmen{max-height:62vh;overflow:auto;overscroll-behavior:auto;scrollbar-width:thin;scrollbar-color:var(--linie-stark) transparent}
 .shell .content .pk-rahmen>.tbl>thead>tr>th{position:sticky;top:0;z-index:2}
 .shell .content :is(.amp-liste,.ln-verlauf):has(>:nth-child(9)){max-height:62vh;overflow-y:auto;overscroll-behavior:auto;scrollbar-width:thin;scrollbar-color:var(--linie-stark) transparent}
 .shell .content .sec-b:has(>.kf-item:nth-of-type(9)){max-height:62vh;overflow-y:auto;overscroll-behavior:auto;scrollbar-width:thin;scrollbar-color:var(--linie-stark) transparent}
}
/* TÉLÉPHONE : la valeur d'un sélecteur passe à la ligne au lieu d'être coupée ; un lien d'action se touche au doigt (40 px). */
@media (max-width:620px){
 .shell .content .jw .jw-wert{white-space:normal;overflow-wrap:break-word;text-overflow:clip;overflow:visible}
 .shell .content .jw{height:auto;min-height:40px}
 .shell .content .table-scroll.tbl-karten>.tbl{display:block;max-height:62vh;overflow-y:auto;overscroll-behavior:auto}
 .shell .content .table-scroll:has(>.tbl.tbl-karten):not(.tbl-karten){max-height:62vh;overflow-y:auto;overscroll-behavior:auto}
}
@media (max-width:620px) and (pointer:coarse){
 .shell .content .linkbtn{min-height:40px;display:inline-flex;align-items:center}
}
[data-theme=dark] .datum-feld.leer .datum-anzeige.datum-anzeige{color:var(--tx-muted)}
/* == ANKER-css-seite-josan-zeile == RÈGLE COMMUNE (la bande « Josan denkt mit » en bas des écrans de
   la coque). Au téléphone, la pastille du lieu (nowrap) prenait toute la place et laissait 58 px au
   texte, coupé à deux lignes : la phrase disparaissait. La rangée passe à la ligne : le texte garde
   sa largeur, la pastille et la flèche vont dessous. L app MA (hors .shell) n est pas touchée. */
@media (max-width:620px){
 .shell .content .jd-band-zeile .jd-zeile-knopf{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;align-items:center;gap:2px var(--sp-2)}
 .shell .content .jd-band-zeile .jd-zeile-knopf>*{grid-row:1}
 .shell .content .jd-band-zeile .jd-zeile-knopf .jd-zeile-text{grid-column:2;min-width:0;-webkit-line-clamp:3;line-clamp:3}
 .shell .content .jd-band-zeile .jd-zeile-knopf .jd-zeile-art{grid-row:2;grid-column:2/-1;justify-self:start;max-width:100%;padding:0;border:0;border-radius:0;white-space:normal}
}
/* ---- fin ANKER-css-seite-josan-zeile ---- */
/* == ANKER-css-seite-karten-titel == RÈGLE COMMUNE. Sous 620 px, la première colonne d un tableau
   est plafonnée à 45vw parce qu elle colle à gauche (styles.js, « LA COLONNE COLLANTE »). Un tableau
   devenu fiches (.tbl-karten) ne colle pas : son titre de fiche s arrêtait à 45vw et sa ligne
   « Voraussetzung für … » était coupée. Le plafond est levé pour les fiches seulement, et une fiche sur deux n est plus grisée (le zèbre est
   celui d un tableau ; une ligne choisie, .on, garde sa teinte). */
@media screen and (max-width:620px){
 .shell .table-scroll .tbl.tbl-karten td.b:first-child,.shell .table-scroll .tbl.tbl-karten th:first-child{max-width:none}
 :where(.shell .table-scroll) .tbl.tbl-karten tbody tr:nth-child(even):not(.on)>td{background:transparent}
}
/* ---- fin ANKER-css-seite-karten-titel ---- */
/* == ANKER-css-seite-kp-karten == RÈGLE COMMUNE (les cartes de faits .kp-a, sur la Lage et le
   GF-Cockpit). Le bouton prend une colonne de 38 % à droite ; dans un cadre de 600 px la liste
   dt/dd ne gardait que 197 px et la phrase « Die Schicht trägt den Problem-Status … » montait sur
   quatre lignes. Entre 431 et 1279 px, le geste passe sous les champs, aligné à gauche. */
@media (min-width:431px) and (max-width:1279px){
 .shell .content .kp .kp-a{grid-template-columns:minmax(0,1fr)}
 .shell .content .kp .kp-a>.kp-akt{grid-column:1;grid-row:auto;justify-content:flex-start}
}
/* ---- fin ANKER-css-seite-kp-karten ---- */
/* 12.11.2026 · RESTES SOURIS AU CRAN 160 (chef-preuves @13edeb23c7). Au cran 160 la colonne du menu suit la police
   (448 px) : à 1024 px d'écran .content n'a que 576 px, mais les @media lisent l'écran et ne replient rien. Les
   onglets segmentés d'une barre (.plan-toolbar>.seg2) coupaient la page : /finanzen +188, /lohnauto +412 (+156 à
   1280), /lohnmonat +36. Le rang se replie maintenant selon la PLACE : entre deux boutons, jamais dans un mot ;
   quand il tient, rien ne bouge. Les onglets à défilement (ln-reiter, mat-reiter) gardent leur règle. */
.plan-toolbar>.seg2:not(.ln-reiter):not(.mat-reiter){flex-wrap:wrap;max-width:100%;min-width:0;row-gap:4px}
.plan-toolbar>.seg2:not(.ln-reiter):not(.mat-reiter)>button{white-space:nowrap}
`;
