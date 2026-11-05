// REFONTE 2026-11 · domaine Leistungsnachweise — canvas v32, planche 26 (Eingang & Prüfung).
// ASPECT SEULEMENT : aucune règle métier, aucun texte, aucune ancre changés. Jetons de la maison uniquement
// (src/styles.js / tokens.js : --flaeche, --tinte, --linie, --akzent, --st-* …), qui basculent seuls en sombre.
// Portée stricte : .ln-mgmt[data-anker=ln] + la Sec de l'onglet, ou les classes .rf-ln-* posées dans LnZentrale.jsx.
// Les classes partagées (.sec, .ln-card, .wchip, .btn-mini, .btn-prim, .btn-ghost, .empty, .lnwv*) ne sont JAMAIS stylées nues.
// Règle du module (banc ln-navigation-bleibt-fest) : ni position fixe/collante, ni z-index, ni filter, ni transform.
// Branchement : à ajouter par la coordination dans src/styles/refonte/index.js (+ REFONTE_LN_CSS).
// les sélecteurs d'ancre sont fabriqués ici : la feuille ne pose aucune ancre (le compteur LAUF 4 des data-anker littéraux reste juste)
const ANK = (v) => `[data-anker=${JSON.stringify(v)}]`;
const LN = `.ln-mgmt${ANK("ln")}`;
const S26 = `${LN} .sec${ANK("ln.ausgabe-rueckgabe")}`;
const S27 = `${LN} .sec${ANK("ln.lnw-vorbereitung")}`;
const Z = `${LN} .lnz.rf-ln-eingang`;
// ombre de carte de la maquette (--shadow-card), traduite sur la tinte de la maison
const SH_KARTE = "0 1px 2px color-mix(in srgb,var(--tinte) 5%,transparent),0 14px 36px -24px color-mix(in srgb,var(--tinte) 24%,transparent)";
const PILLE = "display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 10px;box-sizing:border-box;border-radius:999px;font-size:var(--fs-sm);font-weight:600;letter-spacing:0;text-transform:none;line-height:1;white-space:nowrap;box-shadow:none;border:0";

export const REFONTE_LN_CSS = `
/* ===== Commun aux deux planches : la Sec de l'onglet devient l'en-tête de page (h1 + phrase), sans carte ===== */
${S26},${S27}{background:transparent;border:0;border-radius:0;box-shadow:none;overflow:visible;margin-bottom:0}
${S26}:hover,${S27}:hover{box-shadow:none}
${S26}>.sec-h,${S27}>.sec-h{background:transparent;border:0;box-shadow:none;padding:0;min-height:0;display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
${S26}>.sec-h::after,${S27}>.sec-h::after{content:none;display:none}
${S26}>.sec-h>.sec-n,${S27}>.sec-h>.sec-n{padding:0;margin:0;background:transparent;color:var(--akzent-tx);font-size:var(--fs-md);font-weight:700;min-width:0;width:auto;height:auto;flex:0 0 auto}
${S26}>.sec-h>.sec-t,${S27}>.sec-h>.sec-t{padding:0;margin:0;font-size:var(--fs-3xl);font-weight:700;letter-spacing:-.02em;line-height:1.15;color:var(--tinte);white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:anywhere;min-width:0;flex:1 1 0}
${S26}>.sec-sub,${S27}>.sec-sub{padding:4px 0 0;margin:0;font-size:var(--fs-md);line-height:1.5;color:var(--tx-muted);max-width:110ch}
${S26}>.sec-b,${S27}>.sec-b{padding:16px 0 0;background:transparent}

/* ===== Planche 26 · Eingang & Prüfung (LnZentrale, classes .rf-ln-*) ===== */
${Z}{gap:16px}
/* barre d'outils : recherche d'abord (36 px, rayon 10), puis le choix de Baustelle, la semaine à droite */
${Z}>.rf-ln-werkzeuge{gap:8px}
${Z}>.rf-ln-werkzeuge>.inp{order:-1;flex:1 1 240px;min-width:0;height:36px;min-height:36px;box-sizing:border-box;padding:0 12px;border:1px solid var(--linie);border-radius:10px;background:var(--flaeche);color:var(--tinte);font-size:var(--fs-md);box-shadow:none}
${Z}>.rf-ln-werkzeuge>.jw{flex:0 1 240px;min-width:0}
${Z}>.rf-ln-werkzeuge>.jw>.jw-knopf{min-height:36px;height:36px;box-sizing:border-box;border:1px solid var(--linie-stark);border-radius:10px;background:var(--flaeche);color:var(--tinte);font-weight:600;font-size:var(--fs-md);box-shadow:none}
${Z}>.rf-ln-werkzeuge>.wm-head{order:1;flex:0 0 auto}
/* tuiles KPI compactes */
${Z}>.kpis .kpi{border-radius:16px;padding:12px 16px;box-shadow:var(--sh-1);border:1px solid var(--linie);background:var(--flaeche)}
${Z}>.kpis .kv{font-size:var(--fs-3xl);line-height:1.1}
/* les quatre menus : cartes sobres, rayon 16 */
${Z} .lnz-menue.ln-card{border-radius:16px;border-top:1px solid var(--linie);border-right:1px solid var(--linie);border-bottom:1px solid var(--linie);background:var(--flaeche);box-shadow:var(--sh-1);padding:14px 16px}
${Z} .lnz-menue .chip-pick{min-height:30px;border-radius:999px;border:1px solid var(--linie-stark);background:var(--flaeche);color:var(--tinte);font-size:var(--fs-sm);font-weight:600;box-shadow:none}
${Z} .lnz-menue .chip-pick.on{background:var(--akzent-weich);border-color:var(--akzent);color:var(--akzent-tx)}

/* la carte-tableau : en-tête (.rf-ln-tabkopf) + lignes (.rf-ln-zeile) rassemblées en UNE carte, en CSS seulement */
${Z}>.rf-ln-tabkopf{background:var(--flaeche);border:1px solid var(--linie);border-bottom-color:var(--linie-weich);border-radius:20px 20px 0 0;padding:14px 18px;gap:10px;margin:0}
${Z}>.rf-ln-tabkopf>b{font-size:var(--fs-lg);font-weight:650;letter-spacing:-.01em;color:var(--tinte)}
${Z}>.rf-ln-tabkopf>.fns{font-size:var(--fs-sm);color:var(--tx-muted)}
${Z}>.rf-ln-tabkopf>.wchip{${PILLE};background:var(--st-neutral-fl);color:var(--st-neutral);font-variant-numeric:tabular-nums}
${Z}>.rf-ln-tabkopf~*{margin-top:-16px}
${Z}>.rf-ln-tabkopf+.okrow{margin-bottom:0;border:1px solid var(--linie);border-top:0;border-radius:0 0 20px 20px;background:var(--st-ok-fl);color:var(--st-ok);padding:12px 18px;font-size:var(--fs-sm);font-weight:600;box-shadow:${SH_KARTE}}
${Z}>.rf-ln-zeile.ln-card{border-radius:0;border:1px solid var(--linie);border-top:0;border-bottom-color:var(--linie-weich);border-left-width:0;box-shadow:inset 1px 0 0 var(--linie);background:var(--flaeche);padding:12px 18px;margin-bottom:0;gap:4px}
${Z}>.rf-ln-zeile.ln-card:hover{background:var(--flaeche-tief)}
${Z}>.rf-ln-zeile.ln-card:last-of-type{border-radius:0 0 20px 20px;border-bottom-color:var(--linie);box-shadow:inset 1px 0 0 var(--linie),${SH_KARTE}}
${Z}>.rf-ln-zeile .ln-card-t{font-size:var(--fs-md);font-weight:650;color:var(--tinte);letter-spacing:-.005em}
${Z}>.rf-ln-zeile .ln-card-tag{white-space:normal;overflow-wrap:anywhere;min-width:0;font-size:var(--fs-sm);font-weight:400;color:var(--tx-body);letter-spacing:0;text-transform:none}
${Z}>.rf-ln-zeile .rf-ln-kunde{font-style:normal;font-size:var(--fs-sm);color:var(--tx-muted)}
${Z}>.rf-ln-zeile .rf-ln-ma{font-size:var(--fs-md);color:var(--tx-body)}
${Z}>.rf-ln-zeile .rf-ln-ma .ln-sakra{font-weight:500;color:var(--tinte)}
/* puces de statut : pilule 24 px, tons de la maison */
${Z} .rf-ln-status.wchip{${PILLE}}
${Z} .rf-ln-status.wchip.green{background:var(--st-ok-fl);color:var(--st-ok)}
${Z} .rf-ln-status.wchip.red{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
${Z} .rf-ln-status.wchip.amber{background:var(--st-warn-fl);color:var(--st-warn)}
${Z} .rf-ln-status.wchip.blue{background:var(--st-info-fl);color:var(--st-info)}
${Z} .rf-ln-art.wchip,${Z} .rf-ln-quelle.wchip{${PILLE};height:22px;padding:0 8px;font-size:var(--fs-xs);background:var(--akzent-weich);color:var(--akzent-tx)}
/* bouton de ligne (.mini 28 px) ; or quand la ligne est « zu prüfen » (ton bleu de l'app) */
${Z} .rf-ln-aktion.btn-mini{height:28px;min-height:28px;box-sizing:border-box;padding:0 10px;border-radius:8px;border:1px solid var(--linie-stark);background:var(--flaeche);color:var(--tinte);font-size:var(--fs-sm);font-weight:600;letter-spacing:0;text-transform:none;box-shadow:none;white-space:nowrap}
${Z} .rf-ln-aktion.btn-mini:hover{background:var(--flaeche-tief)}
${Z} .rf-ln-zeile:has(.rf-ln-status.blue) .rf-ln-aktion.btn-mini{background:var(--akzent);border-color:var(--akzent);color:var(--akzent-tinte)}
${Z} .rf-ln-aktion.btn-mini[aria-expanded="true"]{background:var(--flaeche-tief);border-color:var(--linie-stark);color:var(--tinte)}
${Z} .rf-ln-aktion.btn-mini:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
${Z} .lnz-werkzeuge{border-top:1px dashed var(--linie)}
/* au bureau large : la ligne s'aligne en colonnes (Baustelle | Zeitraum | Mitarbeiter | Kunde | Status | Art | Aktion) ;
   l'ordre du DOM ne change pas (lecture et focus intacts), seule la grille place les cellules */
@media (min-width:1200px){
  ${Z}>.rf-ln-zeile.ln-card{display:grid;grid-template-columns:minmax(140px,1.2fr) minmax(150px,1.1fr) minmax(100px,.9fr) minmax(110px,1fr) auto minmax(90px,auto) auto;grid-template-rows:repeat(3,auto);column-gap:14px;row-gap:4px;align-items:center}
  ${Z}>.rf-ln-zeile>.ln-card-h{display:contents}
  ${Z}>.rf-ln-zeile>*,${Z}>.rf-ln-zeile>.ln-card-h>*{min-width:0}
  ${Z}>.rf-ln-zeile>.ln-card-h>.ln-card-t{grid-column:1;grid-row:1/-1}
  ${Z}>.rf-ln-zeile>.ln-card-h>.ln-card-tag{grid-column:2;grid-row:1/-1}
  ${Z}>.rf-ln-zeile>.rf-ln-ma{grid-column:3;grid-row:1/-1}
  ${Z}>.rf-ln-zeile>.rf-ln-kunde{grid-column:4;grid-row:1/-1}
  ${Z}>.rf-ln-zeile>.ln-card-h>.rf-ln-status{grid-column:5;grid-row:1/-1;justify-self:start}
  ${Z}>.rf-ln-zeile>.ln-card-h>.rf-ln-art,${Z}>.rf-ln-zeile>.ln-card-h>.rf-ln-quelle{grid-column:6;justify-self:start}
  ${Z}>.rf-ln-zeile>.ln-card-h>.grow{display:none}
  ${Z}>.rf-ln-zeile>.ln-card-h>.rf-ln-aktion{grid-column:7;grid-row:1/-1;justify-self:end}
  ${Z}>.rf-ln-zeile>.lnz-dateien,${Z}>.rf-ln-zeile>.fns,${Z}>.rf-ln-zeile>.lnz-werkzeuge{grid-column:1/-1}
}
/* pied : la Wochenübersicht, en bandeau discret */
${S26} details.ln-done{margin-top:16px}
${S26} details.ln-done>summary{background:var(--flaeche-tief);border:1px solid var(--linie-weich);border-radius:12px;padding:10px 18px;font-size:var(--fs-sm);color:var(--tx-muted);cursor:pointer}
${S26} details.ln-done>summary:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}

/* ===== Sombre : les jetons basculent ; on surclasse seulement les fonds forcés en dur (styles.js, [data-theme=dark] .lnwv…) ===== */
[data-theme=dark] ${Z}>.rf-ln-zeile.ln-card{background:var(--flaeche);border-color:var(--linie);border-bottom-color:var(--linie-weich)}
[data-theme=dark] ${Z}>.rf-ln-zeile.ln-card:hover{background:var(--flaeche-tief)}
[data-theme=dark] ${Z}>.rf-ln-zeile.ln-card:last-of-type{border-bottom-color:var(--linie);box-shadow:inset 1px 0 0 var(--linie),var(--sh-1)}
[data-theme=dark] ${Z}>.rf-ln-tabkopf+.okrow{box-shadow:var(--sh-1)}
[data-theme=dark] ${Z} .lnz-menue.ln-card{background:var(--flaeche)}
[data-theme=dark] ${Z} .lnz-menue .chip-pick{background:var(--flaeche);border-color:var(--linie-stark);color:var(--tinte)}
[data-theme=dark] ${Z} .lnz-menue .chip-pick.on{background:var(--akzent-weich);border-color:var(--akzent);color:var(--akzent-tx)}

/* ===== Téléphone (390 px) : une colonne, cibles de 44 px, rien ne déborde ===== */
@media (max-width:640px){
  ${S26}>.sec-h>.sec-t,${S27}>.sec-h>.sec-t{font-size:var(--fs-2xl)}
  ${Z}>.rf-ln-werkzeuge>.inp,${Z}>.rf-ln-werkzeuge>.jw,${Z}>.rf-ln-werkzeuge>.wm-head{flex:1 1 100%}
  ${Z}>.rf-ln-werkzeuge>.inp,${Z}>.rf-ln-werkzeuge>.jw>.jw-knopf{height:auto;min-height:var(--tap)}
  ${Z}>.rf-ln-tabkopf{padding:12px 14px}
  ${Z}>.rf-ln-zeile.ln-card{padding:12px 14px}
  ${Z} .rf-ln-aktion.btn-mini{height:auto;min-height:var(--tap)}
  ${Z} .rf-ln-status.wchip,${Z} .rf-ln-art.wchip,${Z} .rf-ln-quelle.wchip{max-width:100%;white-space:normal;height:auto;min-height:22px}
}
`;
