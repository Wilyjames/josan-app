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
// (décision de Wilfrid, « px exacts partout ») ; un jeton --fs-* ne reste que sur un élément propre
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

/* 06.11 (le propriétaire : « sur le Wochenplan, où est la duplication et toutes les fonctions ? ») : à la souris,
   ⧉ dupliquer, ⟳ Zwilling et × supprimer n'apparaissaient qu'au survol de la carte, déjà dans l'original,
   donc on ne les voyait pas. Au bureau ils restent visibles en permanence, en pleine couleur. Rien ne change au toucher (déjà visibles, 44 px)
   ni à l'impression (toujours retirés). */
@media screen and (hover:hover){
 .shell .wm-card .wm-dup,.shell .wm-card .wm-del{opacity:1}
 /* vue Linien : la maison les fait flotter PAR-DESSUS le pied de la carte (wochenplan.js:271), donc sur
    « 2/3 bestätigt » et ⚠. Visibles en permanence, ils y auraient pris le clic (relecture du coordinateur,
    GO 03:05). */
 .shell .wm .wm-linien .wm-card .wm-k1 .wm-dup,.shell .wm .wm-linien .wm-card .wm-k1 .wm-del{display:inline-flex;box-shadow:none}
}
/* 06.11 (correctif a3) : DANS la rangée de l'heure (position:static), les trois gestes de 24 px n'y tenaient
   pas : l'heure tombait à 0 px de large à 1440, 1100 et 800 px, × sortait de la carte (1440) et ⟳ × en
   étaient rognés (1100, 800), la rangée grandissait de 6 px et le pied sortait de la case en Übersicht.
   Ils gardent la place que la maison leur donne (wochenplan.js : en bas à droite, 5 / 33 / 61 px du bord),
   mais dans une ligne réservée sous l'heure, et la case grandit d'autant (24 + 4 px) : l'équipe et le pied
   gardent leur hauteur. */
@media screen and (min-width:621px) and (hover:hover){
 .shell .wm .wm-grid.wm-zeilen.wm-linien{--wm-karte-h:178px}
 .shell .wm.wm-dichte-normal .wm-grid.wm-zeilen.wm-linien{--wm-karte-h:150px}
 .shell .wm.wm-dichte-uebersicht .wm-grid.wm-zeilen.wm-linien{--wm-karte-h:92px}
 .shell .wm .wm-linien .wm-card .wm-k1{position:relative;padding-bottom:31px}
}
`;
