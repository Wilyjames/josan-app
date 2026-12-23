// REFONTE 2026-11 — Ressorts Material et Kraftstoff (planches 28-30).
// Aspect seulement : sélecteurs bornés au domaine (sauf basis), aucun texte, aucune ancre retirée.
//
// Racines (chaque sélecteur de ce fichier commence par l'une d'elles) :
//   .shell .mat-mod     Material (MaterialView, App.jsx ; classe existante)                     planche 28
//   .shell .mat-verf    Material-QR (MaterialVerfolgung, intégrée ou seule ; classe existante) planche 29
//   .shell .rf-kraft    Kraftstoff (KraftstoffFuelView et KraftstoffView, App.jsx ; classe rf- AJOUTÉE
//                       sur la racine, rien de retiré)                                          planche 30
// La tête du module (.mod-kopf, .mod-bereiche) appartient à la coque (szene.js) : aucune règle ici ne la
// vise, et ses propres sélecteurs (.shell .content .mod-kopf …) sont plus forts que ceux de ce fichier.
//
// COULEURS : les valeurs EXACTES de Material/MaterialQr/Kraftstoff.dc.html, posées UNE fois en jetons
// locaux bornés aux racines (modèle side.js) ; le sombre reprend la palette de LageDunkel.dc.html
// (planche 04, la référence du sombre du canvas). Tailles de texte : les px EXACTS des planches (décision
// de Proprietaire, « px exacts partout ») ; un jeton --fs-* ne reste que sur un élément propre à l'app, sans
// pendant dans la planche ; rayons, marges et hauteurs : px de la planche. Le régime « cartes » des tableaux au téléphone (≤ 620 px) garde
// le dernier mot : la tête et les cellules de tableau ne sont touchées qu'au-dessus.

const RACINES = [".shell .mat-mod", ".shell .mat-verf", ".shell .rf-kraft"];

const HELL = [
  "--rfm-karte:#FFFFFF", "--rfm-linie:#E6E1D6", "--rfm-weich:#EEEAE1", "--rfm-papier:#FAF8F3",
  "--rfm-tinte:#1C2027", "--rfm-leise:#5F6672", "--rfm-knopf:#D9D3C6", "--rfm-feld:color-mix(in srgb,var(--rfm-leise) 75%,var(--rfm-knopf))",
  "--rfm-gold:#C9A44C", "--rfm-gold-hoch:#D9B55C", "--rfm-auf-gold:#1B2537", "--rfm-link:#8A6A1F",
  "--rfm-ok-fl:#E6F1EA", "--rfm-ok:#2A6B45", "--rfm-warn-fl:#F8EFD8", "--rfm-warn:#7A5A12",
  "--rfm-bad-fl:#F5E5E3", "--rfm-bad:#8E2A2A", "--rfm-bad-zeile:#FDF5F4", "--rfm-info-fl:#E7EEF6", "--rfm-info:#2E5C8A",
  "--rfm-neu-fl:#EEEAE1", "--rfm-neu:#4B5563",
  "--rfm-schatten:0 1px 2px rgba(28,32,39,.04),0 14px 36px -24px rgba(28,32,39,.22)",
  "--rfm-seg-schatten:0 1px 2px rgba(28,32,39,.08)",
].join(";");
const DUNKEL = [
  "--rfm-karte:#1B222D", "--rfm-linie:#2A3240", "--rfm-weich:#2A3240", "--rfm-papier:#212833",
  "--rfm-tinte:#EDE6D3", "--rfm-leise:#9AA6B6", "--rfm-knopf:#3B4455", "--rfm-feld:color-mix(in srgb,var(--rfm-leise) 65%,var(--rfm-knopf))",
  "--rfm-gold:#C9A44C", "--rfm-gold-hoch:#D9B55C", "--rfm-auf-gold:#1B2537", "--rfm-link:#E3C77A",
  "--rfm-ok-fl:#1F3A2B", "--rfm-ok:#8FD1A6", "--rfm-warn-fl:#3A2F14", "--rfm-warn:#E3C77A",
  "--rfm-bad-fl:#3F2222", "--rfm-bad:#E8A09A", "--rfm-bad-zeile:#2A2226", "--rfm-info-fl:var(--st-info-fl)", "--rfm-info:var(--st-info)",
  "--rfm-neu-fl:#2A3240", "--rfm-neu:#C9D1DC",
  "--rfm-schatten:0 1px 2px rgba(0,0,0,.3),0 14px 36px -24px rgba(0,0,0,.6)",
  "--rfm-seg-schatten:0 1px 2px rgba(0,0,0,.3)",
].join(";");

/** Une règle posée sous chaque racine : « R sous{corps} ». */
const alle = (sous, corps) => RACINES.map((r) => sous.split(",").map((s) => `${r} ${s.trim()}`).join(",")).join(",") + `{${corps}}`;

const CHIP = "display:inline-flex;align-items:center;gap:6px;min-height:24px;padding:2px 10px;border-radius:999px;font-size:12px;font-weight:600;line-height:1.3;letter-spacing:0;text-transform:none;box-shadow:none";
const GHOST = "display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:36px;padding:0 12px;border-radius:10px;border:1px solid var(--rfm-knopf);background:var(--rfm-karte);color:var(--rfm-tinte);font-size:13px;font-weight:600;box-shadow:none;transform:none";
const PRIM = "display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:36px;padding:0 14px;border-radius:10px;border:1px solid var(--rfm-gold);background:var(--rfm-gold);color:var(--rfm-auf-gold);font-size:13px;font-weight:650;box-shadow:none;transform:none";
const EY = "font-size:11.5px;font-weight:600;letter-spacing:.09em;text-transform:uppercase;color:var(--rfm-leise)";

export const REFONTE_MATERIAL_CSS = `
/* ---- REFONTE · MATERIAL / KRAFTSTOFF : les jetons des planches 28-30, bornés aux racines ---- */
${RACINES.join(",")}{${HELL}}
${RACINES.map((r) => `[data-theme=dark] ${r}`).join(",")}{${DUNKEL}}
${RACINES.join(",")}{color:var(--rfm-tinte)}

/* — la carte (.card) et son en-tête (.sech) — */
${alle(".sec", "background:var(--rfm-karte);border:1px solid var(--rfm-linie);border-radius:20px;box-shadow:var(--rfm-schatten)")}
${alle(".sec>.sec-h", "background:var(--rfm-karte);background-image:none;min-height:0;column-gap:10px;padding:0 18px 0 0;border-bottom:1px solid var(--rfm-weich);border-radius:20px 20px 0 0")}
${alle(".sec>.sec-h::after", "content:none")}
${alle(".sec>.sec-h>.sec-n", "background:transparent;color:var(--rfm-link);box-shadow:none;padding:14px 0 14px 18px;font-size:var(--fs-lg)")}
${alle(".sec>.sec-h>.sec-t", "padding:14px 6px;line-height:1.3;color:var(--rfm-tinte)")}
${alle(".sec>.sec-b", "padding:16px 18px")}

/* — la tuile de chiffre (.kpi) : sourcil au-dessus, chiffre fort, sans barre de couleur — */
${alle(".kpis", "gap:14px")}
${alle(".kpi", "display:flex;flex-direction:column;gap:6px;min-width:0;padding:16px 18px;background:var(--rfm-karte);border:1px solid var(--rfm-linie);border-radius:16px;box-shadow:none")}
${alle(".kpi .ka", "display:none")}
${alle(".kpi .kl", `order:-1;margin:0;${EY}`)}
${alle(".kpi .kv", "font-size:28px;font-weight:700;letter-spacing:-.025em;line-height:1")}
${alle(".kpi .kv.long", "font-size:var(--fs-2xl)")}
${alle(".kpi .kpi-sub", "font-size:12px;color:var(--rfm-leise)")}
${alle(".kpi.klickbar:hover", "border-color:var(--rfm-gold);box-shadow:var(--rfm-schatten)")}
/* les montants du lot (Artikel im Lager, Lagerwert …) prennent la même tuile */
${alle(".kf-lt-betraege", "gap:14px")}
${alle(".kf-lt-b", "display:flex;flex-direction:column;gap:6px;min-width:0;padding:16px 18px;background:var(--rfm-karte);border:1px solid var(--rfm-linie);border-radius:16px;box-shadow:none;color:var(--rfm-tinte)")}
${alle(".kf-lt-b .lbl", `margin:0;${EY};font-style:normal`)}
${alle(".kf-lt-b b", "font-size:var(--fs-3xl);font-weight:700;letter-spacing:-.02em;line-height:1.1;color:var(--rfm-tinte)")}
/* la case « Freigegeben » est le CHAMP À REMPLIR : elle garde sa mise en avant (fond or pâle, filet or, comme
   l'original .kf-lt-b.frei) au lieu de se fondre dans la tuile blanche ; le champ (ex. « 18,69 ») porte un filet
   franc (>= 3:1 sur le blanc et sur l'or pâle) et l'anneau --fokus au focus. */
${alle(".kf-lt-b.frei", "background:var(--rfm-warn-fl);border-color:var(--rfm-gold)")}
${alle(".kf-lt-b.frei .lbl", "color:var(--rfm-warn)")}
${alle(".kf-lt-b .inp.kf-betrag", "min-height:40px;background:var(--rfm-karte);border:1px solid var(--rfm-feld);border-radius:10px;color:var(--rfm-tinte);font-size:15px;font-weight:650;box-shadow:none;opacity:1")}
${alle(".kf-lt-b .inp.kf-betrag:hover:not(:disabled):not(:focus)", "border-color:var(--rfm-link)")}
${alle(".kf-lt-b .inp.kf-betrag:focus", "border-color:var(--fokus);box-shadow:0 0 0 1px var(--fokus);outline:none")}

/* — le tableau (.tbl) : tête ivoire en capitales, lignes au filet doux (bureau seulement) — */
@media screen and (min-width:621px){
${alle(".tbl th", `background:var(--rfm-papier);padding:10px 12px;border-bottom:1px solid var(--rfm-linie);box-shadow:none;${EY};font-size:11px;letter-spacing:.07em`)}
${alle(".tbl td", "padding:10px 12px;border-bottom:1px solid var(--rfm-weich);vertical-align:middle")}
${alle(".tbl tbody tr:hover td", "background:var(--rfm-papier)")}
${alle(".table-scroll .tbl thead th:first-child", "background:var(--rfm-papier)")}
}

/* — la pastille (.chip) : pilule 12 px, casse de la source — */
${alle(".kf-chip,.wchip", CHIP)}
${alle(".kf-chip.gruen,.wchip.green,.kf-chip.green", "background:var(--rfm-ok-fl);color:var(--rfm-ok)")}
${alle(".kf-chip.orange,.kf-chip.amber,.wchip.amber,.wchip.orange", "background:var(--rfm-warn-fl);color:var(--rfm-warn)")}
${alle(".kf-chip.rot,.kf-chip.red,.wchip.red", "background:var(--rfm-bad-fl);color:var(--rfm-bad)")}
${alle(".kf-chip.blau,.kf-chip.blue,.wchip.blue", "background:var(--rfm-info-fl);color:var(--rfm-info)")}
${alle(".kf-chip.grau,.wchip.slate,.wchip.grau", "background:var(--rfm-neu-fl);color:var(--rfm-neu)")}

/* — les boutons (.ghost, .prim, .mini) — */
${alle(".sec .btn-ghost,.plan-toolbar .btn-ghost,.kf-lt-akt .btn-ghost,.kf-item .btn-ghost", GHOST)}
${alle(".sec .btn-ghost:hover:not(:disabled),.plan-toolbar .btn-ghost:hover:not(:disabled),.kf-lt-akt .btn-ghost:hover:not(:disabled),.kf-item .btn-ghost:hover:not(:disabled)", "background:var(--rfm-papier);border-color:var(--rfm-knopf);transform:none")}
${alle(".sec .btn-prim,.plan-toolbar .btn-prim,.kf-lt-akt .btn-prim,.kf-item .btn-prim", PRIM)}
${alle(".sec .btn-prim:hover:not(:disabled),.plan-toolbar .btn-prim:hover:not(:disabled),.kf-lt-akt .btn-prim:hover:not(:disabled),.kf-item .btn-prim:hover:not(:disabled)", "background:var(--rfm-gold-hoch);border-color:var(--rfm-gold-hoch);transform:none")}
@media screen and (min-width:621px){
${alle(".btn-mini", "min-height:28px;padding:0 9px;border-radius:8px;border:1px solid var(--rfm-knopf);background:var(--rfm-karte);color:var(--rfm-tinte);font-size:12px;font-weight:600;box-shadow:none")}
}

/* — le segment (.seg) : les volets et les vues — */
${alle(".seg2", "display:inline-flex;flex-wrap:wrap;gap:0;padding:3px;border:1px solid var(--rfm-linie);border-radius:10px;background:var(--rfm-papier);box-shadow:none")}
${alle(".seg2>button", "min-height:30px;padding:0 12px;border:0;border-radius:8px;background:transparent;color:var(--rfm-leise);font-size:13px;font-weight:600;box-shadow:none")}
${alle(".seg2>button:hover", "color:var(--rfm-tinte)")}${alle(".seg2.wide", "width:auto;max-width:720px")}
${alle(".seg2>button.on", "background:var(--rfm-karte);color:var(--rfm-tinte);box-shadow:var(--rfm-seg-schatten)")}
${alle(".seg-badge", "border-radius:999px")}
/* les filtres (Alle, Baustelle …) : la puce-bouton de la planche */
${alle(".chip-pick", "border-radius:999px;border:1px solid var(--rfm-knopf);background:var(--rfm-karte);color:var(--rfm-tinte);font-weight:600;box-shadow:none")}
${alle(".chip-pick.on", "border-color:var(--rfm-gold);background:var(--rfm-warn-fl);color:var(--rfm-tinte)")}

/* — la ligne (.drow / .lager) et la fiche (.kf-item) — */
${alle(".kf-liste", "gap:10px")}
${alle(".kf-item", "background:var(--rfm-karte);border-style:solid;border-width:1px 1px 1px 3px;border-top-color:var(--rfm-weich);border-right-color:var(--rfm-weich);border-bottom-color:var(--rfm-weich);border-radius:14px;padding:12px 16px;box-shadow:none")}
${alle(".kf-item-t", "font-size:16px;font-weight:650;color:var(--rfm-tinte)")}
${alle(".drow", "border-color:var(--rfm-weich)")}
${alle(".drow.klickbar:hover", "background:var(--rfm-papier)")}
${alle(".okrow", "color:var(--rfm-ok)")}

/* — la note (.note) : l'explication en pointillés — */
${alle(".hint", "background:transparent;border:1px dashed var(--rfm-knopf);border-radius:12px;padding:12px 14px;color:var(--rfm-leise);font-size:12.5px;line-height:1.5;box-shadow:none")}
${alle(".hint.orange", "border-style:solid;border-color:var(--rfm-warn-fl);background:var(--rfm-warn-fl);color:var(--rfm-warn)")}

/* ==== 28 · MATERIAL : la pile de cartes, la barre d'outils ==== */
.shell .mat-mod .plan-toolbar{gap:8px;align-items:center}
.shell .mat-mod .conf-pill{border-radius:999px;border-color:var(--rfm-linie);background:var(--rfm-karte);color:var(--rfm-tinte)}

/* ==== 29 · MATERIAL-QR : les tuiles, puis les cartes ==== */
.shell .mat-verf .mlv-zahl{font-variant-numeric:tabular-nums}

/* ==== 30 · KRAFTSTOFF : la pile de cartes ==== */
.shell .rf-kraft .kf-betrag,.shell .rf-kraft .tnum{font-variant-numeric:tabular-nums}

/* tablette : le nom du matériau et le lieu ne sont plus rognés à trois lettres, le tableau défile alors dans sa boîte */
@media screen and (min-width:621px) and (max-width:1279px){
${alle(".tbl td:nth-child(2) .inp.cell,.tbl td:nth-child(6) .inp.cell", "min-width:132px")}
}

/* ---- Téléphone : rien ne déborde, le pouce garde ses 44 px ---- */
@media screen and (max-width:620px){
${alle(".sec", "border-radius:16px")}
${alle(".sec>.sec-h", "border-radius:16px 16px 0 0;padding-right:14px;column-gap:0")}
${alle(".sec>.sec-h>.sec-n", "padding:12px 0 12px 14px")}
${alle(".sec>.sec-h>.sec-t", "padding:12px 6px")}
${alle(".sec>.sec-b", "padding:14px")}
${alle(".kpi,.kf-lt-b", "padding:14px 16px")}
${alle(".kpi .kv", "font-size:26px")}
${alle(".table-scroll.tbl-karten>.tbl", "display:block;max-height:62vh;overflow-y:auto;overscroll-behavior:auto")}${alle(".tbl-karten>.tbl.mv-journal tbody td", "padding-left:10px;padding-right:10px")}
${alle(".linkbtn", "min-height:44px;display:inline-flex;align-items:center")}
${alle(".seg2", "display:flex;max-width:100%")}
${alle(".seg2>button,.chip-pick", "min-height:44px")}
${alle(".sec .btn-ghost,.plan-toolbar .btn-ghost,.kf-lt-akt .btn-ghost,.kf-item .btn-ghost,.sec .btn-prim,.plan-toolbar .btn-prim,.kf-lt-akt .btn-prim,.kf-item .btn-prim", "min-height:44px")}
}

/* == ANKER-css-seite-material == 08.11.2026, le propriétaire : « corrige tout Material ». Rien n'est retiré ni caché.
   ① Les chiffres (Lager : Artikel im Lager, aktuell draußen, unter Mindest, Lagerwert ; QR : Artikelarten draußen …)
      ne s'empilent plus en tuiles : une seule bande calme, un filet entre deux chiffres (2 × 2 au téléphone).
   ② Les filtres (Baustelle, Status, Kategorie, Zeitraum) : pastilles plus basses au bureau (44 px gardés au toucher).
   ③ Une rangée de gestes d'un porteur (Zurücknehmen, stornieren, Transferieren, contact) : même hauteur, même
      surface ; le contact n'est plus un carré vert plein, son vert passe dans l'encre et le filet.
   ④ « Kein Material erfasst » : la case vide se resserre au lieu d'un grand cadre pointillé par Baustelle. */
.shell .mat-mod .kf-lt-betraege,.shell .mat-verf .kpis{display:flex;flex-wrap:wrap;gap:0;border:1px solid var(--linie);border-radius:var(--r-m);background:var(--flaeche);box-shadow:var(--sh-1);overflow:hidden}
.shell .mat-mod .kf-lt-betraege>.kf-lt-b,.shell .mat-verf .kpis>.kpi{flex:1 1 160px;min-width:0;margin:0;padding:12px 18px;border:0;border-left:1px solid var(--linie-weich);border-radius:0;background:transparent;box-shadow:none}
.shell .mat-mod .kf-lt-betraege>.kf-lt-b:first-child,.shell .mat-verf .kpis>.kpi:first-child{border-left:0}
.shell .mat-mod .kf-lt-betraege>.kf-lt-b.frei{background:transparent}
.shell .mat-verf .kpis>.kpi.klickbar:hover{background:var(--flaeche-tief);box-shadow:none}
.shell .mat-verf .kpis>.kpi .kv,.shell .mat-mod .kf-lt-betraege>.kf-lt-b b{font-size:var(--t-display);line-height:var(--lh-eng)}
.shell :is(.mat-mod,.mat-verf) .kf-lt-akt .contact-actions{gap:var(--sp-2)}
.shell :is(.mat-mod,.mat-verf) .kf-lt-akt .contact-actions :is(.ca-wa,.ca-tel,.ca-mail){background:var(--flaeche);color:var(--st-ok);border:1px solid var(--linie-stark);box-shadow:none}
.shell :is(.mat-mod,.mat-verf) .kf-lt-akt .contact-actions :is(.ca-wa,.ca-tel,.ca-mail):hover{border-color:var(--st-ok)}
.shell .mat-mod .sec-b>.empty,.shell .mat-verf .sec-b>.empty{padding:var(--sp-3) var(--sp-4);min-height:0}
/* ⑤ « Material je Baustelle » : Rückgabe / Ausgabe toujours à droite de la ligne, même quand les pastilles la font
   passer à la ligne (avant : tantôt à droite, tantôt à gauche en dessous, selon la longueur). */
.shell .mat-verf .kf-item-h>.kf-lt-akt{margin-left:auto}
@media screen and (min-width:621px){
.shell .mat-mod .aufg-filter .chip-pick{min-height:34px;padding:4px 12px}
}
@media (max-width:620px){
.shell .mat-mod .kf-lt-betraege>.kf-lt-b,.shell .mat-verf .kpis>.kpi{flex:1 1 50%;border-left:0;border-top:1px solid var(--linie-weich)}
.shell .mat-mod .kf-lt-betraege>.kf-lt-b:nth-child(-n+2),.shell .mat-verf .kpis>.kpi:nth-child(-n+2){border-top:0}
.shell .mat-mod .kf-lt-betraege>.kf-lt-b:nth-child(2n),.shell .mat-verf .kpis>.kpi:nth-child(2n){border-left:1px solid var(--linie-weich)}
}
/* ---- fin ANKER-css-seite-material ---- */

/* == ANKER-css-seite-kraftstoff == 08.11.2026, capture du propriétaire (carte d'une Anfrage : Vorschlag / Freigegeben).
   ① Vorschlag et Freigegeben ne sont plus deux grandes cases dont l'une peinte en beige : une bande, un filet entre
      les deux, le champ « Freigegeben » garde sa place et sa taille ;
   ② les chiffres du mois (bisher, hochgerechnet, teuerstes Fahrzeug) : la même bande au lieu de trois pavés beiges ;
   ③ le nom ne réserve plus 192 px : « eingereicht » suit le nom au lieu de flotter au milieu de la ligne. */
.shell .rf-kraft .kf-lt-betraege,.shell .rf-kraft .kf-zahlen{display:flex;flex-wrap:wrap;gap:0;border:1px solid var(--linie);border-radius:var(--r-m);background:var(--flaeche);box-shadow:none;overflow:hidden}
.shell .rf-kraft .kf-lt-betraege>.kf-lt-b,.shell .rf-kraft .kf-zahlen>.kf-zahl{flex:1 1 180px;min-width:0;margin:0;padding:10px 16px;border:0;border-left:1px solid var(--linie-weich);border-radius:0;background:transparent;box-shadow:none}
.shell .rf-kraft .kf-lt-betraege>.kf-lt-b:first-child,.shell .rf-kraft .kf-zahlen>.kf-zahl:first-child{border-left:0}
.shell .rf-kraft .kf-lt-betraege>.kf-lt-b.frei{background:transparent}
.shell .rf-kraft .kf-item-h>.kf-item-t{min-width:0;flex:0 1 auto}
@media (max-width:620px){
.shell .rf-kraft .kf-lt-betraege>.kf-lt-b,.shell .rf-kraft .kf-zahlen>.kf-zahl{flex:1 1 100%;border-left:0;border-top:1px solid var(--linie-weich)}
.shell .rf-kraft .kf-lt-betraege>.kf-lt-b:first-child,.shell .rf-kraft .kf-zahlen>.kf-zahl:first-child{border-top:0}
}
/* ---- fin ANKER-css-seite-kraftstoff ---- */

/* 09.11.2026, Proprietaire : la bascule « Leitstand / Auswertung » se place SOUS le bloc du module (tête + Bereiche),
   pas entre l'en-tête et ce bloc. Sans toucher au JSX : le cadre .kf-lt se fond dans .rf-kraft (display:contents)
   et l'ordre déjà posé (tête -2, Bereiche -1) laisse la bascule juste dessous. Même écart (14 px). */
.shell .rf-kraft:has(>.ks-ansicht+.kf-lt){display:flex;flex-direction:column;gap:14px}
.shell .rf-kraft>.ks-ansicht+.kf-lt{display:contents}
@media (max-width:640px){
.shell .rf-kraft>.ks-ansicht{display:flex;flex-wrap:nowrap;gap:4px;padding:4px}
.shell .rf-kraft>.ks-ansicht>button{flex:1 1 0;min-width:0;min-height:44px;padding:6px 8px;justify-content:center;text-align:center;white-space:normal;font-size:12.5px;line-height:1.25}
}
/* N4 13.12 · radar Material : la ligne d'effet (135, zwilling:material_klassement_1213) et le « Warum? » vivant (208, zwilling:material_warum_1213) — la mise en page est portée par l'élément, la classe tient la coupure et l'échelle. */
.mv-wirkung{min-width:0;overflow-wrap:break-word;font-size:var(--fs-md)}
.mv-warum{min-width:0;overflow-wrap:break-word;font-size:var(--fs-md)}
.mv-warum>summary{list-style-position:inside}
/* 23.12 · CSS-BUERO lot 5. La carte du Zwilling décollée de la carte du dessus. */
@media(min-width:641px){.content>.mat-verf{margin-bottom:var(--sp-4)}}
/* 23.12 · CSS-BUERO lot 6, tablette : le nom du matériel et le lieu se lisent dans leur champ ; « × » reste visible quand le tableau glisse. */
@media screen and (min-width:641px) and (max-width:1024px){
.shell .mat-mod .tbl:has(td .edp-del) :is(td,th){padding-left:6px;padding-right:6px}
.shell .mat-mod .tbl:has(td .edp-del) td:is(:nth-child(2),:nth-child(6)) .inp.cell{min-width:176px}
.shell .mat-mod .tbl td:last-child:has(>.edp-del){position:sticky;right:0;z-index:1;background:var(--flaeche)}}
/* 23.12 · CSS-BUERO lot 10. Material-QR, Rückgabe : « ↩ Zurück » reste sur une ligne. */
@media(min-width:641px){.shell [data-anker="material-artikel-zurueck"]{white-space:nowrap}}
/* 23.12 · CSS-BUERO lot 11, tablette. En-tête d'une carte : ce qui passe à la ligne garde le retrait du titre (il collait au bord). */
@media(min-width:641px) and (max-width:1024px){
.shell .mat-verf .sec-h:has(>.sec-n:first-child){padding-left:18px}
.shell .mat-verf .sec-h>.sec-n:first-child{padding-left:0}}
`;
