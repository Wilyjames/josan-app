// REFONTE 2026-11 — Ressort Disposition, bureau et téléphone (planches 18-25, 82-83).
// Aspect seulement : sélecteurs bornés au domaine (sauf basis), aucun texte, aucune ancre retirée.
//
// Les racines des écrans du domaine (chaque sélecteur de ce fichier commence par l'une d'elles) :
//   .dispo-cockpit                        Cockpit (planche 20) — classe posée sur la racine, App.jsx
//   .dispo-plan                           Wochenplan (planche 19, 83) — classe posée sur la racine, App.jsx
//   .dispo-quartal                        Wochen-Übersicht (planche 21) — classe posée sur la racine, App.jsx
//   .wb-bilanz                            Wochenbilanz (planche 22) — classe existante
//   .ln-mgmt.rf-dispo-postfach       Baustellen-Postfach (planche 23) — classe existante + classe rf- ajoutée
//   .kf-lt.rf-dispo-datencenter      Datencenter (planche 24) — classe existante + classe rf- ajoutée
//   .kf-lt.rf-dispo-notation         Notation & Stellungnahme (planche 25) — classe existante + classe rf- ajoutée
//
// Jetons seuls (aucune couleur en dur, aucun rgba, aucun !important, aucune graisse 900) : le clair
// et le sombre suivent les variables de la maison. Tailles de texte : les px EXACTS des planches
// (décision de Proprietaire, « px exacts partout ») ; un jeton --fs-* ne reste que sur un élément propre
// à l'app, sans pendant dans la planche.
// Le canvas v32 : carte 20 px, tuile 16 px, ombre douce, étiquette en petites capitales
// au-dessus du chiffre, en-tête de carte 40 px d'or pâle, tableau à en-tête ivoire.

/** Les écrans qui reçoivent le jeu commun (cartes, tuiles, tableaux, puces). */
const KIT = [
  ".dispo-cockpit",
  ".dispo-quartal",
  ".wb-bilanz",
  '.ln-mgmt.rf-dispo-postfach',
  '.kf-lt.rf-dispo-datencenter',
  '.kf-lt.rf-dispo-notation',
];

/** Une règle posée sous chaque racine du jeu : « R sous{corps} ». */
const alle = (sous, corps) => KIT.map((r) => sous.split(",").map((s) => `${r} ${s.trim()}`).join(",")).join(",") + `{${corps}}`;
/** La même, pour le thème sombre explicite (quand une règle sombre de la maison est plus forte). */
const alleDunkel = (sous, corps) => KIT.map((r) => sous.split(",").map((s) => `[data-theme=dark] ${r} ${s.trim()}`).join(",")).join(",") + `{${corps}}`;

const SCHATTEN = "0 1px 2px color-mix(in srgb,var(--tinte) 4%,transparent),0 14px 36px -24px color-mix(in srgb,var(--tinte) 22%,transparent)";
const PAPIER_ALT = "color-mix(in srgb,var(--flaeche-tief) 50%,var(--flaeche))";

export const REFONTE_DISPO_CSS = `
/* ---- REFONTE · DISPO : le jeu commun des écrans de la Disposition ---- */
${alle(".sec", `background:var(--flaeche);border:1px solid var(--linie);border-radius:20px;box-shadow:${SCHATTEN};margin-bottom:0`)}
${alle(".sec-h", "background:var(--flaeche);padding:14px 20px;gap:12px;min-height:0;align-items:center;border-bottom:1px solid var(--linie-weich)")}
${alleDunkel(".sec-h", "background:var(--flaeche);border-bottom-color:var(--linie-weich)")}
${alle(".sec-n", "display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;width:40px;height:40px;padding:0;border-radius:12px;background:var(--akzent-weich);color:var(--akzent-tx);font-size:var(--fs-lg)")}
${alle(".sec-sub", "padding:12px 20px 0;color:var(--tx-muted)")}
${alle(".sec-b", "padding:16px 20px")}

${alle(".kpis", "gap:12px")}
${alle(".kpi", "display:flex;flex-direction:column;gap:8px;position:relative;min-width:0;padding:18px 20px;background:var(--flaeche);border:1px solid var(--linie);border-radius:16px;box-shadow:none")}
${alleDunkel(".kpi", "background:var(--flaeche);border-color:var(--linie)")}
${alle(".kpi .ka", "display:none")}
${alle(".kpi .kl", "order:-1;margin:0;font-size:11.5px;font-weight:600;letter-spacing:.09em;line-height:1.3;text-transform:uppercase;color:var(--tx-muted)")}
${alle(".kpi .kpi-row", "align-items:center;gap:10px")}
${alle(".kpi .kv", "font-size:30px;font-weight:700;letter-spacing:-.025em;line-height:1;color:var(--tinte)")}
.wb-bilanz .kpi .kv{font-size:28px}
${alle(".kpi .kv.long", "font-size:var(--fs-2xl)")}
${alle(".kpi.klickbar", "cursor:pointer;transition:border-color var(--tr),box-shadow var(--tr)")}
${alle(".kpi.klickbar:hover", `border-color:var(--akzent);box-shadow:${SCHATTEN}`)}

@media screen and (min-width:621px){
${alle(".tbl th", `background:${PAPIER_ALT};color:var(--tx-muted);font-size:11px;font-weight:600;letter-spacing:.07em;text-transform:uppercase;padding:10px 12px;box-shadow:none;border-bottom:1px solid var(--linie)`)}
${alle(".tbl td", "padding:11px 12px;border-bottom:1px solid var(--linie-weich);vertical-align:middle")}
${alle(".tbl tbody tr:hover td", `background:${PAPIER_ALT}`)}
}
@media screen and (min-width:621px) and (max-width:1199px){
${alle(".tbl th,.tbl td", "padding-left:8px;padding-right:8px")}
}

${alle(".drow", "border-color:var(--linie-weich)")}
${alle(".drow.klickbar:hover", `background:${PAPIER_ALT}`)}
${alle(".wchip", "display:inline-flex;align-items:center;gap:6px;min-height:24px;padding:2px 10px;border-radius:999px;font-size:12px;font-weight:600;letter-spacing:.01em")}

${alle(".kf-item", "background:var(--flaeche);border-style:solid;border-width:1px 1px 1px 3px;border-top-color:var(--linie-weich);border-right-color:var(--linie-weich);border-bottom-color:var(--linie-weich);border-radius:14px;padding:14px 16px")}
${alle(".kf-item-t", "font-size:14px;font-weight:650;color:var(--tinte)")}
${alle(".kf-chip", "border-radius:999px;padding:2px 10px")}

/* ---- Cockpit (planche 20) : le jour en titre, quatre tuiles, deux colonnes ---- */
.dispo-cockpit{display:flex;flex-direction:column;gap:20px}
.dispo-cockpit>*{margin-top:0;margin-bottom:0}
.dispo-cockpit .cock-head{background:transparent;border:0;border-radius:0;box-shadow:none;padding:4px 0 0;align-items:flex-end;gap:18px}
[data-theme=dark] .dispo-cockpit .cock-head{background:transparent;border:0}
.dispo-cockpit .cock-date{font-size:30px;font-weight:700;letter-spacing:-.02em;line-height:1.1;color:var(--tinte)}
[data-theme=dark] .dispo-cockpit .cock-date{color:var(--tinte)}
.dispo-cockpit .cock-sub{margin-top:6px;font-size:14px;font-weight:500;color:var(--tx-muted)}
[data-theme=dark] .dispo-cockpit .cock-sub{color:var(--tx-muted)}
.dispo-cockpit .cock-cols{gap:20px;margin-top:0;align-items:start}
.dispo-cockpit .heute-zeile{border-color:var(--linie-weich)}
.dispo-cockpit .time-pill{background:var(--akzent-weich);color:var(--akzent-tx);font-weight:700;font-variant-numeric:tabular-nums}
[data-theme=dark] .dispo-cockpit .time-pill{background:var(--akzent-weich);color:var(--akzent-tx)}
.dispo-cockpit .warnrow{background:var(--flaeche);color:var(--tinte);border:1px solid var(--linie-weich);border-left-width:4px;border-radius:12px;padding:12px 14px;font-weight:600;margin-bottom:8px}
[data-theme=dark] .dispo-cockpit .warnrow{background:var(--flaeche);color:var(--tinte)}
.dispo-cockpit .warnrow.klickbar:hover{background:${PAPIER_ALT}}
.dispo-cockpit .okrow{color:var(--st-ok)}
.dispo-cockpit .ring-wrap text{fill:var(--tinte)}
[data-theme=dark] .dispo-cockpit .ring-wrap text{fill:var(--tinte)}
.dispo-cockpit .trend-lbl{color:var(--tx-muted)}

/* ---- Wochen-Übersicht (planche 21) : la grille dans une carte, en-tête ivoire ---- */
.dispo-quartal{display:flex;flex-direction:column;gap:16px}
.dispo-quartal>*{margin-top:0;margin-bottom:0}
.dispo-quartal .matrix-scroll{background:var(--flaeche);border:1px solid var(--linie);border-radius:20px;box-shadow:${SCHATTEN}}
[data-theme=dark] .dispo-quartal .matrix-scroll{background:var(--flaeche);border-color:var(--linie)}
.dispo-quartal .matrix th{background:${PAPIER_ALT};color:var(--tx-muted);font-size:11px;font-weight:600;letter-spacing:.07em;text-transform:uppercase;border-bottom:1px solid var(--linie);padding:10px 12px}
[data-theme=dark] .dispo-quartal .matrix th{background:${PAPIER_ALT};color:var(--tx-muted)}
.dispo-quartal .matrix th.kwcol:hover{background:var(--akzent-weich);color:var(--akzent-tx)}
.dispo-quartal .matrix .kwcol small{display:block;margin-top:2px;color:var(--tx-muted);font-weight:500;letter-spacing:0;text-transform:none}
.dispo-quartal .matrix td{border-color:var(--linie-weich)}
.dispo-quartal .matrix td.stick{background:var(--flaeche);color:var(--tinte);font-weight:600}
[data-theme=dark] .dispo-quartal .matrix td.stick{background:var(--flaeche);color:var(--tinte)}
.dispo-quartal .matrix .mcell.has b{font-weight:700;color:var(--tinte)}
.dispo-quartal .matrix .mcell.has span{color:var(--tx-body);opacity:1}
.dispo-quartal .matrix .sumcol{background:${PAPIER_ALT};color:var(--tinte);font-weight:700;font-variant-numeric:tabular-nums}
[data-theme=dark] .dispo-quartal .matrix .sumcol{background:${PAPIER_ALT};color:var(--tinte)}
.dispo-quartal .matrix .totrow td{background:${PAPIER_ALT};color:var(--tinte);font-weight:700;border-top:1px solid var(--linie)}
[data-theme=dark] .dispo-quartal .matrix .totrow td{background:${PAPIER_ALT};color:var(--tinte)}

/* ---- Wochenbilanz (planche 22) : les tuiles en tête, une seule colonne de cartes pleine largeur ---- */
.wb-bilanz{display:flex;flex-direction:column;gap:16px}
.wb-bilanz>.sec{margin:0}
.wb-bilanz .table-scroll .totrow2 td{position:sticky;bottom:0;z-index:1}
.wb-bilanz .bar .bt{height:8px;border-radius:4px;background:var(--linie-weich);overflow:hidden}
.wb-bilanz .bar .bf{border-radius:4px}
.wb-bilanz .bar .bv{font-variant-numeric:tabular-nums;color:var(--tinte)}
.wb-bilanz .dayname{color:var(--tx-muted);font-size:11px;font-weight:600;letter-spacing:.07em;text-transform:uppercase}

/* ---- Baustellen-Postfach (planche 23) : la fiche du chantier en carte ---- */
.ln-mgmt.rf-dispo-postfach{display:flex;flex-direction:column;gap:16px}
.ln-mgmt.rf-dispo-postfach>*{margin-top:0;margin-bottom:0}
.ln-mgmt.rf-dispo-postfach .ln-card{background:var(--flaeche);border:1px solid var(--linie);border-radius:20px;box-shadow:${SCHATTEN};padding:18px 20px}
.ln-mgmt.rf-dispo-postfach .ln-card-h{gap:10px}
.ln-mgmt.rf-dispo-postfach .ln-card-g{color:var(--tx-muted)}
.ln-mgmt.rf-dispo-postfach .team-pill{border-radius:999px}

/* ---- Datencenter (planche 24) et Notation (planche 25) : la pile de cartes ---- */
.kf-lt.rf-dispo-datencenter{gap:16px}
.kf-lt.rf-dispo-notation{gap:16px}
.kf-lt.rf-dispo-datencenter .dc-zahl{font-variant-numeric:tabular-nums}

/* ---- Wochenplan (planche 19) : les commutateurs de vue en segments, au bureau ---- */
@media screen and (min-width:1024px){
.dispo-plan .wm-dichte{display:inline-flex;gap:2px;padding:3px;border:1px solid var(--linie);border-radius:10px;background:${PAPIER_ALT}}
.dispo-plan .wm-dichte .pa2-chip{border:0;border-radius:8px;background:transparent;color:var(--tx-muted);font-weight:600;box-shadow:none}
.dispo-plan .wm-dichte .pa2-chip.pa2-chip-an{background:var(--tinte);color:var(--flaeche)}
.dispo-plan .wm-dichte .pa2-chip:not(.pa2-chip-an):hover{background:var(--flaeche);color:var(--tinte)}
}

/* ---- Bureau large : les grilles de la maquette ---- */
@media screen and (min-width:1024px){
.dispo-cockpit .kpis.big{grid-template-columns:repeat(4,minmax(0,1fr))}
.wb-bilanz .kpis.big{grid-template-columns:repeat(4,minmax(0,1fr))}
}
@media screen and (min-width:1100px){
.dispo-cockpit .cock-cols{grid-template-columns:minmax(0,1.8fr) minmax(320px,1fr)}
}

/* ---- Téléphone (planches 82-83) : tout rentre dans 390 px, le pouce garde ses 44 px ---- */
@media screen and (max-width:620px){
${alle(".sec-h", "padding:12px 14px;gap:10px")}
${alle(".sec-n", "width:34px;height:34px;border-radius:10px")}
${alle(".sec-sub", "padding:10px 14px 0")}
${alle(".sec-b", "padding:14px")}
${alle(".kpi", "padding:14px 16px;gap:6px")}
${alle(".kpi .kv", "font-size:26px")}
${alle(".kf-item", "padding:12px 14px")}
.dispo-cockpit{gap:14px}
.dispo-cockpit .cock-head{flex-wrap:wrap;align-items:flex-start}
.dispo-cockpit .cock-date{font-size:26px}
.dispo-quartal .matrix-scroll{border-radius:16px}
.dispo-quartal .matrix th{padding:8px}
.ln-mgmt.rf-dispo-postfach .ln-card{border-radius:16px;padding:14px}
}

/* ---- Écrans variables : le plancher de lisibilité et les cibles au toucher (revue 06.11) ---- */
@media screen and (max-width:620px){
.dispo-plan .wm-inhalt-liste button small{font-size:11px}
.dispo-plan .wm-marke small{font-size:11px}
.ln-mgmt.rf-dispo-postfach .lnp-nur{min-height:44px}
.ln-mgmt.rf-dispo-postfach .lnp-nur input[type=checkbox]{width:28px;height:28px;flex:0 0 28px}
}

/* 06.11 (le propriétaire : « sur le Wochenplan, où est la duplication et toutes les fonctions ? ») : à la souris,
   ⧉ dupliquer, ⟳ Zwilling et × supprimer n'apparaissaient qu'au survol de la carte, déjà dans l'original,
   donc on ne les voyait pas. Au bureau ils restent visibles en permanence, en pleine couleur. Rien ne change au toucher (déjà visibles, 44 px)
   ni à l'impression (toujours retirés). */
@media screen and (hover:hover){
 .shell .wm-card .wm-dup,.shell .wm-card .wm-del{opacity:1}
 /* vue Linien (cases de 150 px de haut) : il n'y a pas la place de les montrer en permanence. Dans la rangée,
    ils écrasaient l'heure de la Schicht à 1-2 px ; sur une ligne à eux, ils prenaient la place des noms ; par-dessus
    le pied, ils prenaient le clic de « 2/3 bestätigt ». Ils gardent donc le comportement de l'original : ils
    apparaissent au survol ou au focus de la carte. Les règles de la maison (wochenplan.js:271, styles.js:15061)
    s'appliquent telles quelles. */
}

/* == ANKER-css-seite-wochenplan == 08.11.2026, CSS page par page avec le propriétaire (« corrige tous les problèmes
   de design sur cette page » ; ses règles : aucune fonction cachée, pas de menu ⋯, pas de serpent, la grille ne
   défile pas dans une boîte, les cases ont toutes la même taille). Aspect seulement, sous .dispo-plan, jetons seuls.
   ① Linien, au bureau : ⧉ ⟳ × toujours visibles, sur une bande à eux sous le pied de la carte. La case gagne la
      hauteur de cette bande (28 px) dans les trois densités : toutes les cases restent égales entre elles, le pied
      et « 2/3 » ne sont plus recouverts, l'heure et les noms gardent leur place.
   ② Linien, de 621 à 1279 px : l'heure passe sur une ligne à elle, la pastille « fehlt » dessous ; « 05:… » ne se
      coupe plus. La pastille sépare le chiffre du mot.
   ③ La barre de la Baustelle : gestes resserrés, la barre tient sur moins de lignes, rien n'est retiré.
   ④ Téléphone : plus de feuille « ⋯ ». Früh, Spät, Nacht, Rund um die Uhr, ↑ ↓, Soll, Zwilling, Zeile et
      Baustelle sont tous visibles sous « + Schicht », au pouce (44 px). Le nom long de la Baustelle passe à la
      ligne en entier, A-Nr. comprise, au lieu de s'enrouler dans une colonne.
   ⑤ Au bureau, le « + » d un jour vide (« Tag für diese Baustelle ») n apparaît plus seulement au survol :
      il est toujours là, discret à l encre douce ; le survol le fonce. */
@media screen and (min-width:621px){
.dispo-plan .wm-grid.wm-zeilen.wm-linien{--wm-karte-h:178px}
.dispo-plan .wm-dichte-normal .wm-grid.wm-zeilen.wm-linien{--wm-karte-h:150px}
.dispo-plan .wm-dichte-uebersicht .wm-grid.wm-zeilen.wm-linien{--wm-karte-h:92px}
.dispo-plan .wm .wm-linien .wm-linie:not(.wm-linie-neu) .wm-card{padding-bottom:28px}
.dispo-plan .wm .wm-linien .wm-card .wm-k1 :is(.wm-dup,.wm-del,.wm-ztag){display:inline-flex;opacity:1;box-shadow:none}
.dispo-plan .wm .wm-linien .wm-card .wm-foot{border-bottom:1px solid var(--linie-weich)}
.dispo-plan .wm .wm-band-tun>.wm-zl-plus{padding:0 var(--sp-2)}
.dispo-plan .wm .wm-band-tun{gap:var(--sp-1)}
.dispo-plan .wm .wm-linien .wm-leer .wm-tag-plus{opacity:1;color:var(--tx-muted);background:transparent}
.dispo-plan .wm .wm-linien .wm-leer:hover .wm-tag-plus,.dispo-plan .wm .wm-linien .wm-leer .wm-tag-plus:focus-visible{color:var(--tinte);background:var(--akzent-weich)}
}
@media screen and (min-width:621px) and (max-width:1279px){
.dispo-plan .wm .wm-linien .wm-k1{flex-wrap:wrap;row-gap:2px}
.dispo-plan .wm .wm-linien .wm-k1 .wm-zeit{flex:1 0 100%;max-width:none;overflow:visible;text-overflow:clip;white-space:nowrap}
.dispo-plan .wm .wm-schicht-tuer>button{padding-left:var(--sp-2);padding-right:var(--sp-2)}
.dispo-plan .wm .wm-linien .wm-mat>span{min-width:0;max-width:100%;overflow:hidden;text-overflow:ellipsis}
}
@media screen{
.dispo-plan .wm .wm-marke{gap:2px}
}
@media screen and (max-width:620px){
.dispo-plan .wm .wm-band-tun:not(.wm-blatt-offen){flex-wrap:wrap;row-gap:var(--sp-2)}
.dispo-plan .wm .wm-band-tun:not(.wm-blatt-offen) .wm-schicht-tuer{flex:1 1 100%;flex-wrap:wrap;gap:var(--sp-2)}
.dispo-plan .wm .wm-band-tun:not(.wm-blatt-offen) .wm-schicht-tuer>.wm-tuer-kopf{flex:1 1 100%}
.dispo-plan .wm .wm-band-tun:not(.wm-blatt-offen) .wm-schicht-tuer>button:not(.wm-tuer-kopf){display:inline-flex;align-items:center;justify-content:center;flex:1 1 0;min-width:0;min-height:var(--tap,44px);border:1px solid var(--linie);border-radius:12px;background:var(--flaeche);color:var(--tinte);font-weight:700}
.dispo-plan .wm .wm-band-tun:not(.wm-blatt-offen)>.wm-zl-plus{display:inline-flex;align-items:center;justify-content:center;flex:1 1 auto;min-height:var(--tap,44px);margin:0;border-radius:12px}
.dispo-plan .wm .wm-band-tun:not(.wm-blatt-offen)>.wm-zl-plus.wm-zl-loeschen{flex:1 1 calc(50% - var(--sp-1));color:var(--st-gefahr);border-color:var(--st-gefahr-fl);background:var(--flaeche)}
.dispo-plan .wm .wm-band-tun:not(.wm-blatt-offen)>.wm-mehr{display:none}
.dispo-plan .wm .wm-zl{flex-wrap:wrap;row-gap:2px}
.dispo-plan .wm .wm-zl .wm-zl-meta{white-space:nowrap}
}
/* 23.12.2026 · CSS-BUERO : LES NOMS SE LISENT EN ENTIER (« Enn… », « A.. » à 768 et 1024 ; « Dario … » à 1440).
   La case garde la même taille pour toutes (clause 469), la grille ne défile pas, les sept jours restent visibles.
   Case étroite (≤ 170 px) : les marges se resserrent et un nom trop long passe à la ligne, au mot.
   Case très étroite (≤ 120 px, fenêtre de 621 à 1279 px) : la fonction et les repères sur une ligne, le nom entier dessous.
   La hauteur commune grandit d'autant ; une équipe plus nombreuse défile toujours dans sa case. */
@media screen and (min-width:621px){
.dispo-plan .wm .wm-linien .wm-card{container:wm-karte/inline-size}
.dispo-plan .wm .wm-linien .wm-mat>span{min-width:0;max-width:100%;overflow:hidden;text-overflow:ellipsis}
}
@media screen and (min-width:621px) and (max-width:1599px){
.dispo-plan .wm-grid.wm-zeilen.wm-linien{--wm-karte-h:204px}
.dispo-plan .wm-dichte-normal .wm-grid.wm-zeilen.wm-linien{--wm-karte-h:168px}
}
@media screen and (min-width:621px) and (max-width:1279px){
.dispo-plan .wm-grid.wm-zeilen.wm-linien{--wm-karte-h:276px}
.dispo-plan .wm-dichte-normal .wm-grid.wm-zeilen.wm-linien{--wm-karte-h:216px}
.dispo-plan .wm-dichte-uebersicht .wm-grid.wm-zeilen.wm-linien{--wm-karte-h:92px}
.dispo-plan .wm .wm-linien .wm-kopf{gap:4px}
.dispo-plan .wm .wm-linien .wm-kopf .wm-today{letter-spacing:0;font-size:var(--fs-3xs)}
}
/* 24.12.2026 · FONCTIONS-1 : UNE ÉQUIPE DE TROIS TIENT DANS SA CASE, COMME LE 22.12. Depuis que les noms, le matériel et le pied passent à la ligne
   (bloc ci-dessus), la hauteur commune était trop courte : à 1280, 15 cases sur 23 défilaient, jusqu'à 84 px cachés (22.12. : 5 cases, 16 px) ;
   à 1440, 9 cases (22.12. : 2 cases, 2 px). La case garde la même taille pour toutes (clause 469) ; une équipe plus nombreuse défile toujours dans sa case.
   Mesuré au navigateur à chaque bord de tranche, monde inventé : densité « Detail » 0 case qui défile ; « Normal » au niveau du 22.12. Le téléphone ne change pas. */
@media screen and (min-width:621px) and (max-width:767px){
.dispo-plan .wm-grid.wm-zeilen.wm-linien{--wm-karte-h:376px}
.dispo-plan .wm-dichte-normal .wm-grid.wm-zeilen.wm-linien{--wm-karte-h:298px}
}
@media screen and (min-width:768px) and (max-width:1149px){
.dispo-plan .wm-grid.wm-zeilen.wm-linien{--wm-karte-h:332px}
.dispo-plan .wm-dichte-normal .wm-grid.wm-zeilen.wm-linien{--wm-karte-h:250px}
}
@media screen and (min-width:1150px) and (max-width:1279px){
.dispo-plan .wm-grid.wm-zeilen.wm-linien{--wm-karte-h:300px}
.dispo-plan .wm-dichte-normal .wm-grid.wm-zeilen.wm-linien{--wm-karte-h:230px}
}
@media screen and (min-width:1280px) and (max-width:1365px){
.dispo-plan .wm-grid.wm-zeilen.wm-linien{--wm-karte-h:288px}
.dispo-plan .wm-dichte-normal .wm-grid.wm-zeilen.wm-linien{--wm-karte-h:230px}
}
@media screen and (min-width:1366px) and (max-width:1439px){
.dispo-plan .wm-grid.wm-zeilen.wm-linien{--wm-karte-h:258px}
.dispo-plan .wm-dichte-normal .wm-grid.wm-zeilen.wm-linien{--wm-karte-h:200px}
}
@media screen and (min-width:1440px) and (max-width:1599px){
.dispo-plan .wm-grid.wm-zeilen.wm-linien{--wm-karte-h:226px}
.dispo-plan .wm-dichte-normal .wm-grid.wm-zeilen.wm-linien{--wm-karte-h:202px}
}
@media screen and (min-width:1600px) and (max-width:1749px){
.dispo-plan .wm-grid.wm-zeilen.wm-linien{--wm-karte-h:212px}
.dispo-plan .wm-dichte-normal .wm-grid.wm-zeilen.wm-linien{--wm-karte-h:170px}
}
@container wm-karte (max-width:170px){
.dispo-plan .wm .wm-linien .wm-crew{padding-left:6px;padding-right:6px}
.dispo-plan .wm .wm-linien .wm-crow{column-gap:4px;line-height:1.3;padding-bottom:3px;white-space:normal}
.dispo-plan .wm .wm-linien .wm-crow .wm-fn{white-space:nowrap}
.dispo-plan .wm .wm-linien .wm-crow b{overflow:visible;text-overflow:clip;overflow-wrap:break-word}
.dispo-plan .wm .wm-linien .wm-mat{white-space:normal}
.dispo-plan .wm .wm-linien .wm-mat>span{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow-wrap:break-word;line-height:1.3}
}
@container wm-karte (max-width:120px){
.dispo-plan .wm .wm-linien .wm-crew{padding-left:5px;padding-right:8px}
.dispo-plan .wm .wm-linien .wm-crow{display:flex;flex-wrap:wrap;gap:0 3px;padding-bottom:4px;line-height:1.2}
.dispo-plan .wm .wm-linien .wm-crow .wm-fn{flex:1 0 auto;max-width:none}
.dispo-plan .wm .wm-linien .wm-crow b{order:2;flex:1 0 100%;letter-spacing:-.01em}
.dispo-plan .wm .wm-linien .wm-crow>:not(.wm-fn,.wm-zusatz,b){order:3}
}
/* 23.12.2026 · CSS-BUERO : « Frage an Josan » et « Tausch-Anträge » collaient à la bande suivante ; le Filter empilait
   son icône sur son mot ; sous 1700 px le champ « Datum wählen » restait seul à droite sur sa ligne. */
@media screen and (min-width:621px){
.dispo-plan>.card.ja,.dispo-plan>.v2e{margin-bottom:var(--sp-2)}
.dispo-plan>.v2e ul:empty{display:none}
.dispo-plan .fsearch-fbtn{display:inline-flex;align-items:center;gap:6px}
}
@media screen and (min-width:621px) and (max-width:1699px){
.dispo-plan>.plan-toolbar::before{content:"";order:1;flex:0 0 100%;height:0;margin-bottom:-10px}
.dispo-plan[data-anker="plan"]:has(>.wm)>.plan-toolbar>.conf-pill{order:2;margin-left:0}
.dispo-plan>.plan-toolbar>.addweek{order:2;margin-left:auto;width:auto}
}
/* ⑤ Le Baustellenkasten ouvert (kasten-N) : pleine largeur comme la grille au-dessus (il était bridé à 980 px) ;
   « ⚠ Adresse unvollständig » passe sous l'adresse sur une seule ligne au lieu de s'enrouler sur quatre ;
   dans l'équipe, une pastille ne se coupe plus en deux (« ⚠ » sur une ligne, « >10h » sur l'autre) ;
   l'Unterkunft tient sur sa ligne, le nom complet reste dans son title. */
@media screen{
.dispo-plan .k2-detail{max-width:none}
.dispo-plan .k2-strip .k2-paar{flex-wrap:wrap}
.dispo-plan .k2-strip .k2-paar>.gf{flex:1 1 0;min-width:0}
.dispo-plan .k2-strip .k2-paar>.hint{order:9;flex:1 1 100%;white-space:nowrap;padding-left:calc(21px + var(--sp-2))}
.dispo-plan .k2-team .wchip{white-space:nowrap}
.dispo-plan .k2-team .k2-in-uk{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.dispo-plan .k2-team .uk-chip{max-width:100%;overflow:hidden;text-overflow:ellipsis}
}
/* ⑥ 13.11 (train 38, wagon 36, ba-24) — téléphone ≤ 420 px : l'équipe du Kasten ne déborde plus de côté.
   Sous 820 px la table prend min-width:max-content (styles.js) : à 390 px le select « Funktion » sortait à
   gauche, les « Name … » de « Gemeldet als » à droite (104→416 px). Ici chaque ligne se replie en grille de
   deux colonnes ; l'en-tête suit la MÊME grille, chaque titre reste au-dessus de sa cellule. Rien n'est retiré. */
@media screen and (max-width:420px){
.dispo-plan .k2-teamwrap table.k2-team{display:block;width:100%;min-width:0}
.dispo-plan .k2-team>thead,.dispo-plan .k2-team>tbody{display:block}
.dispo-plan .k2-team tr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:var(--sp-2)}
.dispo-plan .k2-team th,.dispo-plan .k2-team td,.dispo-plan .k2-team th.c,.dispo-plan .k2-team td.c{min-width:0;padding-left:4px;padding-right:4px}
.dispo-plan .k2-team td>*,.dispo-plan .k2-team .nwahl,.dispo-plan .k2-team .nwahl-feld{max-width:100%;min-width:0}
.dispo-plan .k2-team select,.dispo-plan .k2-team .k2-in{min-width:0;max-width:100%}
.dispo-plan .k2-team .nwahl-refus{white-space:normal;max-width:100%}
}
/* ---- fin ANKER-css-seite-wochenplan ---- */
/* == ANKER-css-seite-postfach-datencenter == ① Postfach : la phrase d aide des filtres (« Erst „Von
   Mitarbeitern eingegangen“ … ») occupait une seule case de la grille des champs, 188 px, en serpent de
   cinq lignes ; elle court maintenant sous les champs, sur toute la largeur. ② Datencenter : le nom de
   fichier (une seule chaîne sans espace) montait sur quatre lignes dans 182 px ; sa colonne prend 260 px
   au bureau, la table défile déjà dans son cadre. */
.ln-mgmt.rf-dispo-postfach .lnp-filter>.lnp-hinweis{grid-column:1/-1}
@media (min-width:621px){
 .kf-lt.rf-dispo-datencenter .dz-tabelle .tbl>tbody>tr>td.b{min-width:260px}
}
/* ---- fin ANKER-css-seite-postfach-datencenter ---- */
/* == ANKER-css-seite-cockpit == Cockpit de la Disposition : les huit chiffres (Einsätze heute … Warnungen)
   en une bande à filets au lieu de huit tuiles en deux rangées ; chaque case reste cliquable, le survol
   la teinte. Le filet est le fond du cadre vu à travers un interstice de 1 px : juste à chaque retour.
   Au bureau quatre par rangée (4 + 4) ; au téléphone deux. Au téléphone aussi, « Heute im Einsatz » ne
   coupe plus l heure (« 05:45 – 13:… ») ni le nom de la Baustelle : la colonne de l heure prend sa largeur
   et le nom passe à la ligne. */
.shell .dispo-cockpit .kpis{display:flex;flex-wrap:wrap;gap:1px;padding:0;border:1px solid var(--linie);border-radius:16px;background:var(--linie-weich);overflow:hidden;box-shadow:none}
.shell .dispo-cockpit .kpis>.kpi{flex:1 1 200px;min-width:0;margin:0;border:0;border-radius:0;background:var(--flaeche);box-shadow:none}
.shell .dispo-cockpit .kpis>.kpi.klickbar:hover{background:var(--flaeche-tief);box-shadow:none;transform:none}
@media (min-width:621px){
 .shell .dispo-cockpit .kpis>.kpi{flex-basis:calc(25% - 1px)}
}
@media (max-width:620px){
 .shell .dispo-cockpit .kpis>.kpi{flex-basis:calc(50% - 1px)}
 .shell .dispo-cockpit .heute-zeile{grid-template-columns:auto minmax(0,1fr)}
 .shell .dispo-cockpit .heute-zeile .time-pill{overflow:visible;text-overflow:clip}
}
/* 23.12 : le nom et la Baustelle entiers à toute largeur ; la rangée grandit avec le texte */
.shell .dispo-cockpit .heute-zeile{grid-template-rows:none;grid-auto-rows:minmax(26px,auto)}
.shell .dispo-cockpit .heute-zeile :is(.w150,.grow.fns){white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:break-word}
/* ---- fin ANKER-css-seite-cockpit ---- */
/* 23.12 · textes longs : la Baustelle choisie s'écrit entière dans le Postfach ; la note « noch keine Rechnung »
   porte son gris en ligne dans App.jsx (2,89 de contraste) ; au téléphone, l'avertissement d'une carte à 12 au moins. */
.ln-mgmt.rf-dispo-postfach .jw-knopf>.jw-wert{white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:break-word}
.dispo-plan .geld-banner>span[style*="136, 148, 162"]{-webkit-text-fill-color:color-mix(in srgb,var(--tinte) 72%,var(--flaeche))}
@media (max-width:620px){
 .dispo-plan .wm .wm-warn>small{font-size:max(var(--fs-xs),.75rem)}
 .shell .content label.chk{min-width:var(--tap,44px)}
}
/* == ANKER-css-seite-wochenbilanz == Wochenübersicht : les neuf chiffres en une bande à filets (quatre par
   rangée, la dernière rangée s étire) au lieu de neuf tuiles dont la dernière restait seule. */
.shell .wb-bilanz .kpis{display:flex;flex-wrap:wrap;gap:1px;padding:0;border:1px solid var(--linie);border-radius:16px;background:var(--linie-weich);overflow:hidden;box-shadow:none}
.shell .wb-bilanz .kpis>.kpi{flex:1 1 calc(25% - 1px);min-width:0;margin:0;border:0;border-radius:0;background:var(--flaeche);box-shadow:none}
@media (max-width:620px){
 .shell .wb-bilanz .kpis>.kpi{flex-basis:calc(50% - 1px)}
}
/* ---- fin ANKER-css-seite-wochenbilanz ---- */
/* CSS-TELEFON 23.12 : les deux gestes du Datencenter sur une rangée, au lieu de deux rangées en escalier */
@media (max-width:620px){
 .shell .rf-dispo-datencenter .sec-h>.dz-kopf{flex:1 1 auto;margin:0;padding-inline:.5rem;justify-content:center}
}

/* 12.11.2026 · M2.reste-non-fait (403, /postfach coupé de 31 px à 1024 px / 160 %, relevé chef-preuves @6199a4bd13) :
   le label « Baustelle » (.lbl.grow) s'écrasait à 40 px sous son propre mot (97 px) — .feld-reihe>.lbl{min-width:0}
   + .grow{flex:1 1 0}. Il prend la base de son champ (24ch, comme .inp.w-text) : la barre passe à la ligne. */
.ln-mgmt.rf-dispo-postfach>.plan-toolbar>.lbl.grow{flex:1 1 24ch;min-width:min(100%,24ch)}
/* 14.11.2026 · RETOUR VOULU PAR LE PROPRIÉTAIRE (deux captures de la Dispo du bureau) : tout le bloc du hotfix du 13.11 (Planungsassistent « respire » : marges, barre, colonnes, bouton, lignes .geld-banner.reihe) est retiré ; le Planungsassistent et les lignes de la Dispo reprennent le CSS d'avant. Le hotfix 2 ci-dessous reste (dégagement de la bulle « J »). */
/* 14.11.2026 · PASTILLES DE LA DISPO DU BUREAU (capture du propriétaire : « Karlsruhe West · 2026-11-09 (2) Antworten », ~2,2× plus hautes que « 26× überfällig »).
   Cause mesurée : le bouton « Antworten » est un .linkbtn DANS la pastille ; la loi du pouce de styles.js (button / .linkbtn : min-height 44 px) le fait
   monter à 44 px, donc la pastille à 50 px au lieu de 22,8 px (même chose avant le 13.11). À la souris seulement : au doigt la cible de 44 px reste. */
@media (pointer:fine){
 .dispo-plan .wchip>.linkbtn{min-height:0;min-width:0;display:inline;padding:0 2px;font-size:inherit;line-height:inherit;vertical-align:baseline}
}
/* 13.11.2026 · HOTFIX 2 (nav37 …bpl4, défauts vus sur @95a8ef68c4). Une règle restante, bornée à .dispo-plan :
   ① RETIRÉ le 14.11 (décision M4 18:45Z : le propriétaire veut le panneau aussi mince que la référence) : le corps défilant ne garde plus
      72 px libres en bas à ≥ 621 px ;
   ② sous 431 px la ligne passe en colonne, et « .pa2-was » (flex: 1 1 12ch) y prenait 12ch de HAUTEUR : un grand
      vide avant la note jaune du bloc « Frei geworden ». En colonne, la phrase prend sa hauteur, rien de plus. */
@media (max-width:430px){
 .dispo-plan .pa2-zeile>.pa2-was{flex:0 0 auto;min-width:0}
}
/* ---- fin HOTFIX Planungsassistent ---- */
/* 23.12 · CSS-BUERO lot 3 (Tagesübersicht, Wochen-Übersicht) : l'icône est au milieu de sa pastille (le retrait commun de .sec-n
   à icône s'ajoutait aux 40) ; « ablehnen » reste à côté de « bestätigen » (le vide du milieu gardait 18 lettres) ;
   la carte du Zwilling ne colle plus à la carte du dessus. */
.shell :is(.dispo-cockpit,.dispo-quartal,.wb-bilanz,.rf-dispo-postfach,.rf-dispo-datencenter,.rf-dispo-notation) .sec-n:has(> .sec-ic){padding:0}
.dispo-cockpit .drow>.grow:empty{min-width:0}
@media(min-width:641px){.content>:is(.dispo-cockpit,.dispo-quartal){margin-bottom:var(--sp-4)}}
/* 23.12 · CSS-BUERO lot 4. Datencenter : « Bearbeiten » et les autres gestes d'un document étaient coupés à droite à 1440 ; le
   tableau tient (nom du fichier 200 au lieu de 260) et, plus étroit, la colonne des gestes reste visible pendant que le reste
   glisse. Nachweis-Paket : « von » et « bis » ont leur cadre. */
@media(min-width:641px){
.kf-lt.rf-dispo-datencenter .dz-tabelle .tbl>*>tr>:last-child{position:sticky;right:0;z-index:1;background:var(--flaeche)}
.kf-lt.rf-dispo-datencenter .dz-tabelle{margin-top:10px}
.kf-lt.rf-dispo-datencenter .dz-tabelle .tbl>tbody>tr:nth-child(even)>:where(td,th):last-child{background:color-mix(in srgb,var(--tinte) 2%,var(--flaeche))}
.kf-lt.rf-dispo-datencenter .dz-tabelle .tbl>thead>tr>:last-child{background:var(--grund)}
[data-anker="datencenter.nachweis-paket"] .datum-feld{padding:0 12px;border:1px solid var(--linie);border-radius:var(--r-s);background:var(--flaeche)}}
@media(min-width:641px) and (max-width:1599px){
.shell .kf-lt.rf-dispo-datencenter .dz-tabelle .tbl>tbody>tr>td{padding-left:8px;padding-right:8px}
.shell .kf-lt.rf-dispo-datencenter .dz-tabelle .tbl>tbody>tr>td.b{min-width:200px}}
/* 23.12 · CSS-BUERO lot 5. La carte du Zwilling décollée de la carte du dessus ; Notation : les boutons décollés du cadre vide. */
@media(min-width:641px){.content>.kf-lt.rf-dispo-notation{margin-bottom:var(--sp-4)}}
.kf-lt.rf-dispo-notation :is(.hint,.st-akt)+.empty{margin-top:10px}
/* 23.12 · CSS-BUERO lot 7. L'éditeur d'une Baustelle : ses marges automatiques annulaient l'étirement de la colonne, il prenait la
   largeur de son contenu (1695 dans un écran de 768) et sa droite était coupée. Il a la largeur du plan ; le tableau de
   l'équipe garde le nom entier, un seul cadre autour de la fonction, et l'avis de contrat en petit texte ; le nom de
   l'unité ne passe plus sur sa puce, sans logement il n'y a plus d'ovale vide. */
@media(min-width:641px){
.dispo-plan>.k2-detail{width:100%;min-width:0;box-sizing:border-box}
.dispo-plan .k2-teamwrap>.k2-team{min-width:0}
.dispo-plan .k2-teamwrap>.k2-team:not(.k2-mat)>tbody>tr>td:nth-child(2){min-width:170px}
.dispo-plan .k2-teamwrap>.k2-team:not(.k2-mat)>tbody>tr>td:nth-child(3){min-width:170px}
.dispo-plan .k2-teamwrap>.k2-mat>tbody>tr>td:first-child{min-width:170px}
.dispo-plan .k2-team .jw.k2-in{padding:0;border:0;background:transparent}
.dispo-plan .k2-team .wchip.kontingent-marke{font-size:var(--t-klein);line-height:1.3;padding:4px 8px;border-radius:var(--r-s);white-space:normal}
.dispo-plan .k2-team span.k2-in-uk{display:inline-block;width:auto;max-width:100%;box-sizing:border-box}
.dispo-plan .k2-team span.k2-in-uk:empty{display:none}}
/* 23.12 · CSS-BUERO (scène pleine). « Frei geworden » : la note prenait la ligne, le nom et le chantier tombaient à 12 signes de large ; elle passe dessous. */
@media (min-width:431px){.dispo-plan .pa2-frei .pa2-zeile>.pa2-was{flex-basis:min(100%,24rem)}}
/* 23.12 · CSS-BUERO : LE WOCHENPLAN COMMENCE PLUS HAUT à l'ordinateur (1950 avant le tableau). L'ordre des bandeaux vient d'ordres du Chef : il ne change pas.
   Les petits se mettent à deux, puis à trois par ligne ; la question à Josan tient sur une ligne ; l'assistant au repos est plus court et défile. Un mode actif (bord pointillé) ou une saisie ouverte (.gb-fokus) garde toute la ligne. */
@media (min-width:1024px){
.content .dispo-plan[data-anker="plan"]{flex-flow:row wrap;column-gap:8px;align-content:flex-start}
.dispo-plan>*{flex:0 0 100%;min-width:0;max-width:100%;box-sizing:border-box}
.dispo-plan>#geo-lauf:has(+.dist-korr>[data-anker="distanz.korrektur-auf"]){flex:1 1 0}
.dispo-plan>#geo-lauf+.dist-korr:has(>[data-anker="distanz.korrektur-auf"]){flex:0 0 auto;margin:0 8px 8px}
.dispo-plan>.pa2~.geld-banner.reihe:not(.gb-fokus,[style*="dashed"],[data-anker="plan.senden-zeile"],:has([data-anker="barem.feinjustierung"])){flex:1 1 calc(50% - 8px)}
.dispo-plan>.geld-banner:has([data-anker="barem.feinjustierung"])>.jw{flex:0 1 18rem;width:auto;padding:0;border:0;background:none}
.content .dispo-plan>.card.ja{flex-flow:row wrap;align-items:center;gap:4px 16px;padding:10px 16px}
.content .dispo-plan>.card.ja>*{flex:1 1 100%}
.content .dispo-plan>.card.ja>.lbl{order:-1;flex:0 0 auto;margin:0}
.content .dispo-plan>.card.ja>.ja-eingabe{order:-1;flex:1 1 24rem}
.dispo-plan>.v2e>.v2e-karte{flex-flow:row wrap;align-items:baseline;gap:2px 16px;margin-top:0;padding:10px 16px}
.dispo-plan>.v2e>.v2e-karte>:is(.v2e-ueber,.v2e-satz){flex:0 1 auto;margin:0}
.dispo-plan>.v2e>.v2e-karte>.v2e-satz{font-size:14px;line-height:21px}
.dispo-plan>.dist-korr{margin-block:0 8px}}
/* 24.12.2026 — Planungsassistent : quand un jour est ouvert, les onglets gardent leur hauteur ; c'est la liste qui défile. */
.pa2-koerper>.pa2-reiter{flex:none}
@media (min-width:1600px){.dispo-plan>.pa2~.geld-banner.reihe:not(.gb-fokus,[style*="dashed"],[data-anker="plan.senden-zeile"],:has([data-anker="barem.feinjustierung"])){flex-basis:calc(25% - 8px)}}
/* CSS-TELEFON 24.12.2026 — Leistungsnachweis-Postfach : au téléphone la recherche reste, les dix autres filtres s'ouvrent au toucher ; le bouton dit combien sont posés */
.lnp-filter>.postfach-filter-mehr{display:none}
@media (max-width:40rem){.lnp-filter>.postfach-filter-mehr{display:inline-flex;justify-content:center;min-height:var(--tap)}
 .lnp.ln-p1212>.lnp-filter.lnp-filter{grid-template-columns:minmax(0,1fr) auto}.ln-p1212>.lnp-filter>:not([type=search],.postfach-filter-mehr){grid-column:1/-1}
 .lnp.ln-p1212 .lnp-zeile:not(.p12-zeile)>.lnp-kopf .lnp-titel.lnp-titel{display:block;align-content:center;text-align:start}
 .ln-p1212>.lnp-filter:not([data-auf])>:not([type=search],.postfach-filter-mehr){display:none}
 /* une étiquette sur deux lignes grandit avec son texte */
 .lnp.ln-p1212 .lnp-zeile:not(.p12-zeile) .wchip.wchip{height:auto;min-height:1.375rem;padding-block:.125rem;line-height:1.35;white-space:normal}}
`;
