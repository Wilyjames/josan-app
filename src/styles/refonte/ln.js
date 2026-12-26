// REFONTE 2026-11 · domaine Leistungsnachweise — canvas v32, planches 26 (Eingang & Prüfung) et 27 (LNW-Vorbereitung).
// ASPECT SEULEMENT : aucune règle métier, aucun texte, aucune ancre changés. Jetons de la maison uniquement
// (src/styles.js / tokens.js : --flaeche, --tinte, --linie, --akzent, --st-* …), qui basculent seuls en sombre.
// Portée stricte : .ln-mgmt.rf-ln + la Sec de l'onglet, ou les classes .rf-ln-* posées dans LnZentrale.jsx.
// Les classes partagées (.sec, .ln-card, .wchip, .btn-mini, .btn-prim, .btn-ghost, .empty, .lnwv*) ne sont JAMAIS stylées nues.
// Règle du module (banc ln-navigation-bleibt-fest) : ni position fixe/collante, ni z-index, ni filter, ni transform.
// Branchement : à ajouter par la coordination dans src/styles/refonte/index.js (+ REFONTE_LN_CSS).
// 05.11.2026 (K3, GO 18:25) : aucune ancre ne porte le style — ANK rend la CLASSE rf- ajoutée sur le même élément.
const ANK = (v) => "." + ({ ln: "rf-ln", "ln.ausgabe-rueckgabe": "rf-ln-ausgabe-rueckgabe", "ln.lnw-vorbereitung": "rf-ln-lnw-vorbereitung", "lnw.pflicht-offen": "rf-lnw-pflicht-offen", "lnwv.vorlage": "rf-lnwv-vorlage" })[v];
const LN = `.ln-mgmt${ANK("ln")}`;
const S26 = `${LN} .sec${ANK("ln.ausgabe-rueckgabe")}`;
const S27 = `${LN} .sec${ANK("ln.lnw-vorbereitung")}`;
const Z = `${LN} .lnz.rf-ln-eingang`;
const W = `${LN} .lnw-tab`;
const V = `${W} .lnwv`;
// ombre de carte de la maquette (--shadow-card), traduite sur la tinte de la maison
const SH_KARTE = "0 1px 2px color-mix(in srgb,var(--tinte) 5%,transparent),0 14px 36px -24px color-mix(in srgb,var(--tinte) 24%,transparent)";
const PILLE = "display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 10px;box-sizing:border-box;border-radius:999px;font-size:12px;font-weight:600;letter-spacing:0;text-transform:none;line-height:1;white-space:nowrap;box-shadow:none;border:0";

export const REFONTE_LN_CSS = `
/* ===== Commun aux deux planches : la Sec de l'onglet devient l'en-tête de page (h1 + phrase), sans carte ===== */
${S26},${S27}{background:transparent;border:0;border-radius:0;box-shadow:none;overflow:visible;margin-bottom:0}
${S26}:hover,${S27}:hover{box-shadow:none}
${S26}>.sec-h,${S27}>.sec-h{background:transparent;border:0;box-shadow:none;padding:0;min-height:0;display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
${S26}>.sec-h::after,${S27}>.sec-h::after{content:none;display:none}
${S26}>.sec-h>.sec-n,${S27}>.sec-h>.sec-n{padding:0;margin:0;background:transparent;box-shadow:none;border:0;color:var(--akzent-tx);font-weight:700;line-height:1.3;min-width:0;width:auto;height:auto;flex:0 0 auto}
/* titres de Sec du module : la règle de module de styles.js (ln-mgmt + ancre, plus forte que la coque) les gardait en très petit ;
   on remet ici exactement la valeur de la coque basis.js (14 px, 700, .02em) pour TOUT le module, sans rien y ajouter */
${LN} .sec>.sec-h>.sec-t{font-weight:700;letter-spacing:.02em}
@media(min-width:641px){${LN} .sec>.sec-h>.sec-t{font-size:14px}}
/* titre de la Sec : il suit la coque (basis.js, taille, graisse et tracking de .sec-t) ; ici seulement la mise en page */
${S26}>.sec-h>.sec-t,${S27}>.sec-h>.sec-t{padding:0;margin:0;color:var(--tinte);white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:break-word;min-width:0;flex:1 1 0;text-shadow:none}
${S26}>.sec-sub,${S27}>.sec-sub{padding:4px 0 0;margin:0;font-size:13.5px;line-height:1.5;color:var(--tx-muted);max-width:110ch}
${S26}>.sec-b,${S27}>.sec-b{padding:16px 0 0;background:transparent}

/* ===== Planche 26 · Eingang & Prüfung (LnZentrale, classes .rf-ln-*) ===== */
${Z}{gap:16px}
/* barre d'outils : recherche d'abord (36 px, rayon 10), puis le choix de Baustelle, la semaine à droite */
${Z}>.rf-ln-werkzeuge{gap:8px}
${Z}>.rf-ln-werkzeuge>.inp{order:-1;flex:1 1 240px;min-width:0;height:36px;min-height:36px;box-sizing:border-box;padding:0 12px;border:1px solid var(--linie);border-radius:10px;background:var(--flaeche);color:var(--tinte);font-size:13px;box-shadow:none}
${Z}>.rf-ln-werkzeuge>.jw{flex:0 1 240px;min-width:0}
${Z}>.rf-ln-werkzeuge>.jw>.jw-knopf{min-height:36px;height:36px;box-sizing:border-box;border:1px solid var(--linie-stark);border-radius:10px;background:var(--flaeche);color:var(--tinte);font-weight:600;font-size:13px;box-shadow:none}
${Z}>.rf-ln-werkzeuge>.wm-head{order:1;flex:0 0 auto}
/* tuiles KPI compactes */
${Z}>.kpis .kpi{border-radius:16px;padding:12px 16px;box-shadow:var(--sh-1);border:1px solid var(--linie);background:var(--flaeche)}
@media(min-width:641px){${LN}>.kpis{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}}
${Z}>.kpis .kv{font-size:var(--fs-3xl);line-height:1.1}
/* les quatre menus : cartes sobres, rayon 16 */
${Z} .lnz-menue.ln-card{border-radius:16px;border-top:1px solid var(--linie);border-right:1px solid var(--linie);border-bottom:1px solid var(--linie);background:var(--flaeche);box-shadow:var(--sh-1);padding:14px 16px}
${Z} .lnz-menue .chip-pick{min-height:30px;border-radius:999px;border:1px solid var(--linie-stark);background:var(--flaeche);color:var(--tinte);font-size:var(--fs-sm);font-weight:600;box-shadow:none}
${Z} .lnz-menue .chip-pick.on{background:var(--akzent-weich);border-color:var(--akzent);color:var(--akzent-tx)}

/* la carte-tableau : en-tête (.rf-ln-tabkopf) + lignes (.rf-ln-zeile) rassemblées en UNE carte, en CSS seulement */
${Z}>.rf-ln-tabkopf{background:var(--flaeche);border:1px solid var(--linie);border-bottom-color:var(--linie-weich);border-radius:20px 20px 0 0;padding:14px 18px;gap:10px;margin:0}
${Z}>.rf-ln-tabkopf>b{font-size:16px;font-weight:650;letter-spacing:-.01em;color:var(--tinte)}
${Z}>.rf-ln-tabkopf>.fns{font-size:12.5px;color:var(--tx-muted)}
${Z}>.rf-ln-tabkopf>.wchip{${PILLE};background:var(--st-neutral-fl);color:var(--st-neutral);font-variant-numeric:tabular-nums}
${Z}>.rf-ln-tabkopf~*{margin-top:-16px}
${Z}>.rf-ln-tabkopf+.okrow{margin-bottom:0;border:1px solid var(--linie);border-top:0;border-radius:0 0 20px 20px;background:var(--st-ok-fl);color:var(--st-ok);padding:12px 18px;font-size:12.5px;font-weight:600;box-shadow:${SH_KARTE}}
${Z}>.rf-ln-zeile.ln-card{border-radius:0;border:1px solid var(--linie);border-top:0;border-bottom-color:var(--linie-weich);border-left-width:0;box-shadow:inset 1px 0 0 var(--linie);background:var(--flaeche);padding:12px 18px;margin-bottom:0;gap:4px}
${Z}>.rf-ln-zeile.ln-card:hover{background:var(--flaeche-tief)}
${Z}>.rf-ln-zeile.ln-card:last-of-type{border-radius:0 0 20px 20px;border-bottom-color:var(--linie);box-shadow:inset 1px 0 0 var(--linie),${SH_KARTE}}
${Z}>.rf-ln-zeile .ln-card-t{font-size:13px;font-weight:650;color:var(--tinte);letter-spacing:-.005em}
${Z}>.rf-ln-zeile .ln-card-tag{white-space:normal;overflow-wrap:break-word;min-width:0;font-size:13px;font-weight:400;color:var(--tx-body);letter-spacing:0;text-transform:none}
${Z}>.rf-ln-zeile .rf-ln-kunde{font-style:normal;font-size:13px;color:var(--tx-muted)}
${Z}>.rf-ln-zeile .rf-ln-ma{font-size:13px;color:var(--tx-body)}
${Z}>.rf-ln-zeile .rf-ln-ma .ln-sakra{font-weight:500;color:var(--tinte)}
${Z}>.rf-ln-zeile .rf-ln-ma>.fns{font-size:12px;line-height:1.4;color:var(--tx-muted);margin:0}
${Z}>.rf-ln-zeile>.fns,${Z}>.rf-ln-zeile>.lnz-dateien>.fns{font-size:12px;line-height:1.45;overflow-wrap:break-word}
/* puces de statut : pilule 24 px, tons de la maison */
${Z} .rf-ln-status.wchip{${PILLE}}
${Z} .rf-ln-status.wchip.green{background:var(--st-ok-fl);color:var(--st-ok)}
${Z} .rf-ln-status.wchip.red{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
${Z} .rf-ln-status.wchip.amber{background:var(--st-warn-fl);color:var(--st-warn)}
${Z} .rf-ln-status.wchip.blue{background:var(--st-info-fl);color:var(--st-info)}
${Z} .rf-ln-art.wchip,${Z} .rf-ln-quelle.wchip{${PILLE};height:22px;padding:0 8px;font-size:var(--fs-xs);background:var(--akzent-weich);color:var(--akzent-tx)}
/* bouton de ligne (.mini 28 px) ; or quand la ligne est « zu prüfen » (ton bleu de l'app) */
${Z} .rf-ln-aktion.btn-mini{height:28px;min-height:28px;box-sizing:border-box;padding:0 10px;border-radius:8px;border:1px solid var(--linie-stark);background:var(--flaeche);color:var(--tinte);font-size:12px;font-weight:600;letter-spacing:0;text-transform:none;box-shadow:none;white-space:nowrap}
${Z} .rf-ln-aktion.btn-mini:hover{background:var(--flaeche-tief)}
${Z} .rf-ln-zeile:has(.rf-ln-status.blue) .rf-ln-aktion.btn-mini{background:var(--akzent);border-color:var(--akzent);color:var(--akzent-tinte)}
${Z} .rf-ln-aktion.btn-mini[aria-expanded="true"]{background:var(--flaeche-tief);border-color:var(--linie-stark);color:var(--tinte)}
${Z} .rf-ln-aktion.btn-mini:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
${Z} .lnz-werkzeuge{border-top:1px dashed var(--linie)}
/* au bureau large : la ligne s'aligne en colonnes FIXES, identiques d'une ligne à l'autre, comme le tableau de la planche 26
   (Baustelle + Uhrzeit·Kunde·A-Nr. dessous en 12 px | Zeitraum | Mitarbeiter | Status 124 | Art 128 | Aktion 140) ;
   l'ordre du DOM ne change pas (lecture et focus intacts), seule la grille place les cellules */
@media (min-width:1200px){
  ${Z}>.rf-ln-zeile.ln-card{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1.3fr) minmax(0,.9fr) 124px 128px 140px;grid-template-rows:auto auto;column-gap:12px;row-gap:2px;align-items:center}
  ${Z}>.rf-ln-zeile>.ln-card-h{display:contents}
  ${Z}>.rf-ln-zeile>*,${Z}>.rf-ln-zeile>.ln-card-h>*{min-width:0;margin:0}
  ${Z}>.rf-ln-zeile>.ln-card-h>.ln-card-t{grid-column:1;grid-row:1;align-self:end}
  ${Z}>.rf-ln-zeile>.rf-ln-kunde{grid-column:1;grid-row:2;align-self:start;font-size:12px}
  ${Z}>.rf-ln-zeile>.ln-card-h>.ln-card-tag{grid-column:2;grid-row:1/3}
  ${Z}>.rf-ln-zeile>.rf-ln-ma{grid-column:3;grid-row:1/3}
  ${Z}>.rf-ln-zeile>.ln-card-h>.rf-ln-status{grid-column:4;grid-row:1/3;justify-self:start}
  ${Z}>.rf-ln-zeile>.ln-card-h>.rf-ln-art{grid-column:5;grid-row:1/3;justify-self:start}
  ${Z}>.rf-ln-zeile>.ln-card-h>.rf-ln-quelle{grid-column:5;justify-self:start}
  ${Z}>.rf-ln-zeile:has(.rf-ln-quelle)>.ln-card-h>.rf-ln-art{grid-row:auto}
  ${Z}>.rf-ln-zeile>.ln-card-h>.grow{display:none}
  ${Z}>.rf-ln-zeile>.ln-card-h>.rf-ln-aktion{grid-column:6;grid-row:1/3;justify-self:end}
  ${Z}>.rf-ln-zeile>.lnz-dateien,${Z}>.rf-ln-zeile>.fns,${Z}>.rf-ln-zeile>.lnz-werkzeuge{grid-column:1/-1}
  ${Z}>.rf-ln-zeile>.fns,${Z}>.rf-ln-zeile>.lnz-dateien{margin-top:6px}
}
/* tablette et téléphone (< 1200 px) : la même lecture en deux lignes stables — 1) Baustelle … bouton à droite,
   2) Zeitraum + puces (retour à la ligne propre) ; le .grow vide sert de saut de ligne. Ordre du DOM inchangé. */
@media (max-width:1199px){
  ${Z}>.rf-ln-zeile>.ln-card-h{display:flex;flex-wrap:wrap;align-items:center;column-gap:8px;row-gap:6px}
  ${Z}>.rf-ln-zeile>.ln-card-h>.ln-card-t{order:1;flex:1 1 0;min-width:0;overflow-wrap:break-word}
  ${Z}>.rf-ln-zeile>.ln-card-h>.rf-ln-aktion{order:2;flex:0 0 auto;margin-left:auto}
  ${Z}>.rf-ln-zeile>.ln-card-h>.grow{order:3;flex:0 0 100%;height:0;margin:0;padding:0}
  ${Z}>.rf-ln-zeile>.ln-card-h>.ln-card-tag{order:4;flex:0 1 auto}
  ${Z}>.rf-ln-zeile>.ln-card-h>.rf-ln-status{order:5}
  ${Z}>.rf-ln-zeile>.ln-card-h>.rf-ln-art{order:6}
  ${Z}>.rf-ln-zeile>.ln-card-h>.rf-ln-quelle{order:7}
  ${Z}>.rf-ln-zeile>.rf-ln-kunde{font-size:12px}
}
/* pied : la Wochenübersicht, en bandeau discret */
${S26} details.ln-done{margin-top:16px}
${S26} details.ln-done>summary{background:var(--flaeche-tief);border:1px solid var(--linie-weich);border-radius:12px;padding:10px 18px;font-size:12.5px;color:var(--tx-muted);cursor:pointer}
${S26} details.ln-done>summary:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}

/* ===== Planche 27 · LNW-Vorbereitung (LnwTab + LnwVorbereitung + PflichtOffen, ancres et classes existantes) ===== */
${W}{gap:16px}
/* la ligne « Baustelle » : un champ .f de la carte Akte (label 170 px | champ) */
${W}>.lnw-wahl{display:grid;grid-template-columns:170px minmax(0,1fr);gap:12px;align-items:center;padding:12px 18px;background:var(--flaeche);border:1px solid var(--linie);border-radius:20px;box-shadow:${SH_KARTE}}
${W}>.lnw-wahl>.lbl{font-size:13px;font-weight:600;letter-spacing:0;text-transform:none;color:var(--tinte);margin:0}
${W}>.lnw-wahl>.inp{max-width:420px;width:100%;margin:0}
${W}>.lnw-wahl>.inp>.jw-knopf{min-height:36px;border:1px solid var(--linie-stark);border-radius:8px;background:var(--flaeche);color:var(--tinte);box-shadow:none}
/* Ablauf : les pas numérotés ; fait = vert plein ✓, courant = or (sélecteur seulement), à venir = neutre */
${W}>.lnw-leitfaden{gap:10px 18px;padding:12px 18px;background:var(--flaeche);border:1px solid var(--linie);border-radius:20px;box-shadow:${SH_KARTE}}
${W}>.lnw-leitfaden>li{font-size:12.5px;font-weight:600;color:var(--tx-muted);gap:8px}
${W}>.lnw-leitfaden>li::before{width:22px;height:22px;min-width:22px;box-sizing:border-box;border:0;border-radius:50%;background:var(--st-neutral-fl);color:var(--st-neutral);font-size:11px;font-weight:700}
${W}>.lnw-leitfaden>li:not(:last-child)::after{content:"—";color:var(--linie-stark);margin-left:10px;font-weight:400}
${W}>.lnw-leitfaden>li.fertig{color:var(--tinte)}
${W}>.lnw-leitfaden>li.fertig::before{background:var(--st-ok);color:var(--flaeche)}
${W}>.lnw-leitfaden>li.fertig+li:not(.fertig),${W}>.lnw-leitfaden>li:first-child:not(.fertig){color:var(--tinte)}
${W}>.lnw-leitfaden>li.fertig+li:not(.fertig)::before,${W}>.lnw-leitfaden>li:first-child:not(.fertig)::before{background:var(--akzent);color:var(--akzent-tinte)}
/* états vides et Akte absente */
${W}>.empty{background:var(--flaeche);border:1px dashed var(--linie-stark);border-radius:20px;padding:24px;font-size:var(--fs-md);font-weight:600;color:var(--tinte);box-shadow:none}
${W}>.empty>.empty-grund{font-size:var(--fs-sm);font-weight:400;color:var(--tx-muted)}
${W}>.lnw-akte-fehlt{background:var(--st-warn-fl);color:var(--st-warn);border:0;border-left:3px solid var(--st-warn);border-radius:12px;padding:10px 18px}
/* la carte de la Vorbereitung : fond carte, rayon 20, ombre de carte, en-tête .sech */
${V}{background:var(--flaeche);border:1px solid var(--linie);border-radius:20px;box-shadow:${SH_KARTE};padding:0 0 16px;gap:14px}
${V}>*{margin-left:18px;margin-right:18px}
${V}>.lnwv-kopf{margin:0;padding:14px 18px;border-bottom:1px solid var(--linie-weich);background:transparent}
${V}>.lnwv-kopf>.lnwv-titel{font-size:16px;font-weight:650;letter-spacing:-.01em;color:var(--tinte);margin:0}
${V}>.lnwv-kopf>.lnwv-meta{gap:10px;font-size:12.5px;color:var(--tx-muted);align-items:center;flex-wrap:wrap}
${V} .lnwv-meta>.wchip${ANK("lnwv.vorlage")}{${PILLE}}
${V} .lnwv-meta>.wchip.amber${ANK("lnwv.vorlage")}{background:var(--st-warn-fl);color:var(--st-warn)}
${V} .lnwv-meta>.wchip.blue${ANK("lnwv.vorlage")}{background:var(--st-info-fl);color:var(--st-info)}
${V}>.lnwv-hinweis{font-size:12.5px;color:var(--tx-muted);margin-top:0;margin-bottom:0}
${V}>.lnwv-refus{background:var(--st-gefahr-fl);color:var(--st-gefahr);border:0;border-left:3px solid var(--st-gefahr);border-radius:10px;padding:10px 14px}
${V}>.lnwv-warn{background:var(--st-warn-fl);color:var(--tinte);border:0;border-left:3px solid var(--st-warn);border-radius:10px;padding:10px 14px}
${V} .lnwv-tag{${PILLE};background:var(--st-neutral-fl);color:var(--st-neutral)}
/* Empfänger : petite carte à en-tête */
${V}>.lnwv-empf{background:var(--flaeche-tief);border:1px solid var(--linie-weich);border-radius:14px;padding:12px 16px;color:var(--tinte)}
${V}>.lnwv-empf .lnwv-label{font-size:14px;font-weight:650;letter-spacing:0;text-transform:none;color:var(--tinte)}
${V}>.lnwv-empf .lnwv-quelle{font-size:12px;color:var(--tx-muted)}
${V}>.lnwv-empf.lnwv-empf-offen{background:var(--st-warn-fl);border-color:var(--st-warn-fl)}
${V}>.lnwv-empf .lnwv-fehlt{color:var(--st-warn)}
${V}>.lnwv-quelle{font-size:12px;color:var(--tx-muted)}
${V} .lnwv-fehlt.rf-lnwv-periodizitaet{${PILLE};background:var(--st-neutral-fl);color:var(--st-neutral)}
/* une carte par période (l'équivalent le plus proche de la carte « Zeilen ») */
${V} .lnwv-periode{background:var(--flaeche);border:1px solid var(--linie);border-radius:14px;padding:14px 18px;gap:8px;box-shadow:none}
${V} .lnwv-p-kopf{gap:10px;align-items:center;flex-wrap:wrap}
${V} .lnwv-p-kopf>b{font-size:16px;font-weight:650;letter-spacing:-.01em;color:var(--tinte)}
${V} .lnwv-p-kopf>.wchip,${V} .lnwv-p-zahlen>.wchip{${PILLE}}
${V} .lnwv-p-kopf>.wchip.green{background:var(--st-ok-fl);color:var(--st-ok)}
${V} .lnwv-p-kopf>.wchip.red{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
${V} .lnwv-p-kopf>.wchip.amber{background:var(--st-warn-fl);color:var(--st-warn)}
${V} .lnwv-p-zahlen{gap:10px;align-items:center;font-size:12px;font-weight:600;color:var(--tx-muted);font-variant-numeric:tabular-nums}
${V} .lnwv-p-zahlen>.wchip.slate{background:var(--st-neutral-fl);color:var(--st-neutral)}
${V} .lnwv-periode .lnwv-quelle{font-size:12px;color:var(--tx-muted)}
${V} .lnwv-warn-zeile{background:var(--st-warn-fl);color:var(--tinte);border:0;border-left:3px solid var(--st-warn);border-radius:8px;padding:8px 12px;font-size:12.5px;margin:0}
/* « Noch zu ergänzen » (PflichtOffen) : carte à bord or, en-tête lavé d'or, lignes .f */
${V} ${ANK("lnw.pflicht-offen")}{border:1px solid color-mix(in srgb,var(--akzent) 45%,var(--linie));border-radius:14px;background:var(--flaeche)}
${V} ${ANK("lnw.pflicht-offen")}>.lnwv-warn-zeile{background:var(--akzent-weich);color:var(--tinte);border:0;border-bottom:1px solid var(--linie-weich);border-radius:0;padding:12px 18px;font-size:13px}
${V} ${ANK("lnw.pflicht-offen")} .lnwv-offen{margin:0;padding:0;list-style:none}
${V} ${ANK("lnw.pflicht-offen")} .lnwv-offen>li{margin:0;padding:10px 18px;border:0;border-top:1px solid var(--linie-weich);border-left:3px solid var(--st-gefahr);border-radius:0;background:transparent;font-size:13px}
${V} ${ANK("lnw.pflicht-offen")} .lnwv-offen>li:first-child{border-top:0}
${V} ${ANK("lnw.pflicht-offen")} .lnwv-offen.pflicht-ok>li{border-left-color:var(--st-ok)}
${V} ${ANK("lnw.pflicht-offen")} .lnwv-offen>li .lnwv-quelle{font-size:11.5px;color:var(--tx-muted)}
/* 26.12. : « Als erledigt quittiert » und « Behobene Angaben » klebten am Rahmen ; der grüne Streifen ragte über die runde Ecke */
${V} ${ANK("lnw.pflicht-offen")}{overflow:hidden}
${V} ${ANK("lnw.pflicht-offen")} [data-testid="lnwv-quittiert"]>p,${V} ${ANK("lnw.pflicht-offen")}>p.lnwv-quelle{margin:0;padding:12px 18px 8px}
${V} details.lnwv-details>summary{font-size:var(--fs-md);font-weight:600;color:var(--tinte);min-height:var(--tap);display:flex;align-items:center;cursor:pointer}
/* boutons : prim = or (texte encre), ghost = cadre fort, rayon 10 */
${V} .btn-prim,${W}>.lnw-akte-fehlt .btn-prim{min-height:38px;padding:0 16px;border:0;border-radius:10px;background:var(--akzent);color:var(--akzent-tinte);font-size:13.5px;font-weight:650;box-shadow:none;letter-spacing:0;text-transform:none}
${V} .btn-ghost{min-height:36px;padding:0 14px;border:1px solid var(--linie-stark);border-radius:10px;background:var(--flaeche);color:var(--tinte);font-size:13px;font-weight:600;box-shadow:none;letter-spacing:0;text-transform:none}
${V} .btn-ghost:hover{background:var(--flaeche-tief)}
${V} .btn-prim:focus-visible,${V} .btn-ghost:focus-visible,${W}>.lnw-akte-fehlt .btn-prim:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
${V} .lnwv-akt{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}

/* ===== Sombre : les jetons basculent ; on surclasse seulement les fonds forcés en dur (styles.js, [data-theme=dark] .lnwv…) ===== */
[data-theme=dark] ${V}{background:var(--flaeche);border-color:var(--linie);box-shadow:var(--sh-1)}
[data-theme=dark] ${V}>.lnwv-empf{background:var(--flaeche-tief);border-color:var(--linie-weich)}
[data-theme=dark] ${V} .lnwv-periode{background:var(--flaeche);border-color:var(--linie)}
[data-theme=dark] ${V} .lnwv-tag{background:var(--st-neutral-fl);color:var(--st-neutral)}
[data-theme=dark] ${Z}>.rf-ln-zeile.ln-card{background:var(--flaeche);border-color:var(--linie);border-bottom-color:var(--linie-weich)}
[data-theme=dark] ${Z}>.rf-ln-zeile.ln-card:hover{background:var(--flaeche-tief)}
[data-theme=dark] ${Z}>.rf-ln-zeile.ln-card:last-of-type{border-bottom-color:var(--linie);box-shadow:inset 1px 0 0 var(--linie),var(--sh-1)}
[data-theme=dark] ${Z}>.rf-ln-tabkopf+.okrow{box-shadow:var(--sh-1)}
[data-theme=dark] ${Z} .lnz-menue.ln-card{background:var(--flaeche)}
[data-theme=dark] ${Z} .lnz-menue .chip-pick{background:var(--flaeche);border-color:var(--linie-stark);color:var(--tinte)}
[data-theme=dark] ${Z} .lnz-menue .chip-pick.on{background:var(--akzent-weich);border-color:var(--akzent);color:var(--akzent-tx)}
[data-theme=dark] ${W}>.lnw-wahl,[data-theme=dark] ${W}>.lnw-leitfaden{box-shadow:var(--sh-1)}

/* ===== Téléphone (390 px) : une colonne, cibles de 44 px, rien ne déborde ===== */
@media (max-width:640px){
  ${Z}>.rf-ln-werkzeuge>.inp,${Z}>.rf-ln-werkzeuge>.jw,${Z}>.rf-ln-werkzeuge>.wm-head{flex:1 1 100%}
  ${Z}>.rf-ln-werkzeuge>.inp,${Z}>.rf-ln-werkzeuge>.jw>.jw-knopf{height:auto;min-height:var(--tap)}
  ${Z}>.rf-ln-tabkopf{padding:12px 14px}
  ${Z}>.rf-ln-zeile.ln-card{padding:12px 14px}
  ${Z} .rf-ln-aktion.btn-mini{height:auto;min-height:var(--tap)}
  ${Z} .rf-ln-status.wchip,${Z} .rf-ln-art.wchip,${Z} .rf-ln-quelle.wchip{max-width:100%;white-space:normal;height:auto;min-height:22px}
  ${W}>.lnw-wahl{grid-template-columns:minmax(0,1fr);gap:6px;padding:12px 14px}
  ${W}>.lnw-wahl>.inp{max-width:100%}
  ${W}>.lnw-wahl>.inp>.jw-knopf{min-height:var(--tap)}
  ${LN} .warn-gross .linkbtn{display:inline-flex;align-items:center;min-height:40px;margin-left:0;padding:0 4px}
  ${W}>.lnw-leitfaden{padding:12px 14px}
  ${W}>.lnw-leitfaden>li:not(:last-child)::after{content:none;display:none}
  ${V}{border-radius:16px;padding-bottom:14px}
  ${V}>*{margin-left:14px;margin-right:14px}
  ${V}>.lnwv-kopf{margin:0;padding:12px 14px}
  ${V} .lnwv-periode{padding:12px 14px}
  ${V} .lnwv-meta>.wchip${ANK("lnwv.vorlage")},${V} .lnwv-fehlt.rf-lnwv-periodizitaet,${V} .lnwv-p-kopf>.wchip{max-width:100%;white-space:normal;height:auto;min-height:24px;padding:4px 10px;line-height:1.3}
  ${V} .btn-prim,${V} .btn-ghost,${W}>.lnw-akte-fehlt .btn-prim{min-height:var(--tap)}
  ${V} ${ANK("lnw.pflicht-offen")}>.lnwv-warn-zeile,${V} ${ANK("lnw.pflicht-offen")} .lnwv-offen>li{padding:10px 14px}
  ${V} ${ANK("lnw.pflicht-offen")} [data-testid="lnwv-quittiert"]>p,${V} ${ANK("lnw.pflicht-offen")}>p.lnwv-quelle{padding:12px 14px 8px}
}

/* == ANKER-css-seite-ln-navigation == 08.11.2026, CSS page par page avec le propriétaire (« corrige juste les défauts
   de navigation, va à l'écran Leistungsnachweis »). Les cinq Bereiche (Eingang & Prüfung … Qualität & Archiv) :
   la phrase de chaque Bereich s'enroulait sur cinq lignes dans une colonne de 92 px, coincée entre l'icône et le
   compteur posé en absolu ; la tuile montait à 151 px. Désormais une tête d'une ligne (icône, titre, compteur à
   droite), la phrase dessous sur toute la largeur de la tuile, entière (plus de rognage à deux lignes).
   Au téléphone la phrase était retirée (display:none) : elle revient, une tuile par ligne.
   L'état « an » (navy) de la maison ne change pas. Ni position collante, ni z-index, ni transform. */
.shell ${LN} .ln-bereiche>.ln-bereich{grid-template-columns:32px minmax(0,1fr) auto;grid-template-areas:"ic t z" "u u u";align-items:center;column-gap:10px;row-gap:6px;min-height:0;padding:12px 14px}
.shell ${LN} .ln-bereiche>.ln-bereich>.mod-bereich-text{display:contents}
.shell ${LN} .ln-bereiche>.ln-bereich .mod-bereich-ic{grid-area:ic;width:32px;height:32px;border-radius:10px}
.shell ${LN} .ln-bereiche>.ln-bereich .ln-card-t{grid-area:t;padding:0;min-width:0}
.shell ${LN} .ln-bereiche>.ln-bereich .ln-bereich-zahl{grid-area:z;position:static;align-self:center}
.shell ${LN} .ln-bereiche>.ln-bereich .ln-bereich-unter{grid-area:u;display:block;-webkit-line-clamp:unset;overflow:visible}
@media (max-width:560px){
.shell ${LN} .ln-bereiche{grid-template-columns:1fr}
.shell ${LN} .ln-bereiche>.ln-bereich .ln-bereich-unter{display:block}
}
/* ---- fin ANKER-css-seite-ln-navigation ---- */

/* == ANKER-css-seite-ln-ordnung == 08.11.2026, le propriétaire : « dans tout Leistungsnachweis tout a l'air touffu
   et désordonné ». Rien n'est retiré ni caché, l'ordre se fait par le poids :
   ① les tuiles de chiffres (.kpis) ne s'empilent plus en pavés : une seule bande calme, chiffres séparés par un filet ;
   ② la tête (.ln-kopf) se resserre : moins de vide, anneau plus petit, même contenu ;
   ③ dans une rangée de gestes, UN seul geste plein, à l'encre (le geste vert « faire ») ; les autres sur la surface
      avec leur filet ; « LN selbst hochladen » prend la même forme que ses voisins au lieu d'un lien flottant ;
   ④ « Details & Aktionen » cesse d'être un aplat d'or à chaque ligne : filet d'or, encre d'or. */
.shell ${LN} .kpis{display:flex;flex-wrap:wrap;gap:0;border:1px solid var(--linie);border-radius:var(--r-m);background:var(--flaeche);box-shadow:var(--sh-1);overflow:hidden}
.shell ${LN} .kpis>.kpi{flex:1 1 160px;min-width:0;margin:0;padding:12px 18px;border:0;border-left:1px solid var(--linie-weich);border-radius:0;background:transparent;box-shadow:none;gap:2px}
.shell ${LN} .kpis>.kpi:first-child{border-left:0}
.shell ${LN} .kpis>.kpi.klickbar:hover{background:var(--flaeche-tief);box-shadow:none}
.shell ${LN} .kpis>.kpi .kv{font-size:var(--t-display);line-height:var(--lh-eng)}
.shell ${LN} .kpis>.kpi .kl{font-size:var(--t-mikro)}
.shell ${LN} .ln-kopf{padding:var(--sp-5);min-height:0}
.shell ${LN} .ln-kopf .ln-kopf-titel{font-size:var(--t-display)}
.shell ${LN} .ln-kopf .ln-kopf-ring{width:84px;height:84px;grid-template-columns:68px;padding:6px}
.shell ${LN} .rowbtns{gap:var(--sp-2);align-items:center}
.shell ${LN} .rowbtns>.btn-mini:not(.green):not(.red):not(.danger):not(.amber){background:var(--flaeche);color:var(--tinte);border:1px solid var(--linie-stark);box-shadow:none}
.shell ${LN} .rowbtns>.btn-mini:not(.green):not(.red):not(.danger):not(.amber):hover{border-color:var(--akzent);background:var(--flaeche)}
.shell ${LN} .rowbtns>.btn-mini.green,.shell ${LN} .btn-mini.green{background:var(--tinte);color:var(--flaeche);border:1px solid var(--tinte)}
.shell ${LN} .rowbtns>.linkbtn{display:inline-flex;align-items:center;padding:7px 13px;border:1px solid var(--linie-stark);border-radius:var(--r-voll);background:var(--flaeche);color:var(--tinte);text-decoration:none;line-height:var(--lh-eng)}
.shell ${LN} .rowbtns>.linkbtn:hover{border-color:var(--akzent)}
.shell ${LN} .btn-mini.rf-ln-aktion{background:var(--flaeche);border-color:var(--akzent);color:var(--akzent-tx)}
.shell ${LN} .btn-mini.rf-ln-aktion:hover{background:var(--akzent-weich)}
@media (max-width:620px){
.shell ${LN} .kpis>.kpi{flex:1 1 50%;border-left:0;border-top:1px solid var(--linie-weich)}
.shell ${LN} .kpis>.kpi:nth-child(-n+2){border-top:0}
.shell ${LN} .kpis>.kpi:nth-child(2n){border-left:1px solid var(--linie-weich)}
}
/* ---- fin ANKER-css-seite-ln-ordnung ---- */

/* 09.11.2026, Proprietaire (captures téléphone) : « en bas des entêtes il ne doit y avoir AUCUN dashboard », « les entêtes sous
   forme de lignes ». Au téléphone : ni la tête (.ln-kopf) ni les tuiles de chiffres (.kpis) ; les cinq Bereiche deviennent
   UNE ligne de pilules qui défile (titre et compteur ; la phrase reste pour le lecteur d'écran). « Fehlende anmahnen »
   reste dans la liste (seg offen/zeitraum) : aucun geste perdu. */
@media (max-width:640px){
.shell ${LN}>.ln-kopf,.shell ${LN}>.kpis{display:none}
.shell ${LN} .plan-toolbar>.seg2.ln-reiter{grid-column:1 / -1;width:100%;max-width:100%;display:flex;flex-wrap:nowrap;gap:18px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;padding:0 4px;border-bottom:1px solid var(--linie)}
.shell ${LN} .plan-toolbar>.seg2.ln-reiter>button{flex:0 0 auto;white-space:nowrap;margin-bottom:-1px;padding:10px 1px 11px}
.shell ${LN} .ln-bereiche{display:flex;flex-wrap:nowrap;align-items:stretch;gap:20px;overflow-x:auto;overflow-y:hidden;overscroll-behavior-x:contain;scrollbar-width:none;margin:0;padding:0 4px;border-bottom:1px solid var(--linie)}
.shell ${LN} .ln-bereiche>.ln-bereich{flex:0 0 auto;display:inline-flex;flex-direction:row;align-items:center;gap:7px;min-height:44px;margin:0 0 -1px;padding:0 1px;border:0;border-bottom:2px solid transparent;border-radius:0;background:transparent;background-image:none;box-shadow:none;color:var(--tx-muted)}
.shell ${LN} .ln-bereiche>.ln-bereich::before,.shell ${LN} .ln-bereiche>.ln-bereich::after{content:none;display:none}
.shell ${LN} .ln-bereiche>.ln-bereich .mod-bereich-ic{display:none}
.shell ${LN} .ln-bereiche>.ln-bereich .ln-card-t{white-space:nowrap;color:inherit;font-size:13.5px;font-weight:600;letter-spacing:-.005em}
.shell ${LN} .ln-bereiche>.ln-bereich .ln-bereich-zahl{position:static;margin:0;min-width:18px;height:18px;padding:0 5px;border-radius:9px;font-size:11px;font-weight:700;background:color-mix(in srgb,var(--tinte) 7%,transparent);color:var(--tx-muted)}
.shell ${LN} .ln-bereiche>.ln-bereich.an{background:transparent;border-bottom-color:var(--akzent);color:var(--tinte)}
.shell ${LN} .ln-bereiche>.ln-bereich.an .ln-card-t{color:var(--tinte);font-weight:700}
.shell ${LN} .ln-bereiche>.ln-bereich.an .ln-bereich-zahl{background:var(--akzent);color:var(--akzent-tinte)}
.shell ${LN} .ln-bereiche>.ln-bereich .ln-card-t{white-space:nowrap}
.shell ${LN} .ln-bereiche>.ln-bereich .ln-bereich-unter{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
}
/* 23.12 · CSS-BUERO lot 5. La carte du Zwilling décollée de la carte du dessus. */
@media(min-width:641px){.content>.ln-mgmt.rf-ln{margin-bottom:var(--sp-4)}}
/* CSS-TELEFON 24.12.2026 — Leistungsnachweise › Woche : une personne prenait cinq écrans, la page trente-cinq. Deux cases par rangée, les gestes côte à côte. Toute la semaine reste ouverte, sans boîte (ordre du Chef, 24.12. : « tu me les remets ») */
@media screen and (max-width:40rem){
 .shell .content .ze-gitter .ze-tbl .ze-zeile{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0}
 .shell .content .ze-gitter .ze-tbl .ze-zeile>*{grid-column:1/-1;min-width:0}
 .shell .content .ze-gitter .ze-tbl .ze-zeile>.ze-plan{grid-column:auto}
 .shell .content .ze-gitter .ze-tbl .ze-zeile>.ze-mehr{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--sp-1)}
 .shell .content .ze-gitter .ze-tbl .ze-zeile>.ze-mehr::before,.shell .content .ze-gitter .ze-tbl .ze-zeile>.ze-mehr>:not(button){grid-column:1/-1}
 .shell .content .ze-gitter .ze-mehr>button{width:100%;padding-inline:var(--sp-1);font-size:var(--fs-sm)}
 .shell .content .ze-tbl .ze-person,.shell .content .ze-tbl .ze-person *{white-space:normal;overflow-wrap:break-word}
 /* la flèche d'une ligne reste devant son titre */
 .shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] .ln-struktur-zeile>summary>b{flex:1 1 calc(100% - 3ch);min-width:0}
 /* « Vorschlag: » se lit d'un trait ; un bouton sur deux lignes grandit avec son texte */
 .shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] :is(.sec,.ln-done) .ln-panel-t.ln-panel-t{display:block}
 .shell .content .rf-ln .ln-panel-t>:first-child:not(b){margin-inline-end:.25rem}
 .shell .content .rf-ln .btn-mini[data-anker="lnb-box-dateien"]{height:auto;padding-block:.25rem}
 /* Eingang : la phrase d'un état vide se lit en entier */
 .ln-p1212.ln-p1212.ln-p1212.ln-p1212>section.lnp-gruppe.lnd-leer>.lnp-g-kopf{flex-wrap:wrap}
 .ln-p1212.ln-p1212.ln-p1212.ln-p1212>section.lnp-gruppe.lnd-leer>.lnp-g-kopf>.lnp-hinweis{flex:1 1 100%;margin-inline-start:20px;white-space:normal}}
`;
