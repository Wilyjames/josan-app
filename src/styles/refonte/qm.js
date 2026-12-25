// REFONTE 2026-11 — Ressorts Projekte, Qualitätsmanagement, Protokoll & Archiv (planches 62-69).
// Aspect seulement : sélecteurs bornés au domaine (sauf basis), aucun texte, aucune ancre retirée.
//
// LES RACINES (chaque règle commence par .shell puis l une d elles) :
//   62  .rf-qm-projekte   ProjekteBereich.jsx (classe AJOUTÉE sur les deux racines « kf-lt stk »)
//   63  .qmu              QmUebersicht.jsx (racine existante, propre à l écran)
//   64  .nk               NkRegister.jsx (racine existante)
//   65  .amp              AuditMappe.jsx (racine existante)
//   66  .vlf              VerlaufView.jsx (racine existante « kf-lt vlf »)
//   67  .rf-qm-doku       DokumentationBereich.jsx (classe AJOUTÉE sur l enveloppe .jt-tor, display:contents)
//   68  Berichte der GF et 69 Aufgaben : ce sont les MÊMES composants que les planches 10 et 11
//       (GfCockpit/BerichteTab, AufgabeSchirm/TodoEcke), déjà vêtus par koordination.js
//       (.ko-berichte, .aufg) ; rien n est reposé ici, pour ne pas les vêtir deux fois.
//
// LA VOIX DU CANVAS v32 (feuilles Projekte, Qualitaet, QmAbweichungen, QmAuditmappe, Protokoll,
// PaDokumentation) : .card blanche rayon 20 au filet #E6E1D6 et à l ombre longue ; .sech plate
// sur filet doux ; .ghost 36 px rayon 10 au filet #D9D3C6 ; .mini 28 px rayon 8 ; .prim or ;
// .chip pilule 24 px ; .tbl à tête papier #FAF8F3 ; .kpi rayon 16 ; .note en pointillés ;
// lignes .drow au filet doux. Couleurs : les jetons de la maison quand ils valent EXACTEMENT
// la planche (--flaeche #FFF, --linie #E6E1D6, --linie-weich #EEEAE1, --tinte, --tx-muted,
// --akzent #C9A44C, --st-* et --st-*-fl), sinon des jetons LOCAUX --rf-qm-* posés sur les
// racines ci-dessus, chacun repris sous [data-theme=dark].
// Tailles : les px EXACTS des planches (décision de Proprietaire, « px exacts partout ») ; restent sur
// l échelle --fs-* les éléments propres à l app (pastilles numérotées, étapes, champ, sommaires)
// et le territoire .vlf- que le banc agenten-form-verlauf-schrift veut en paliers.
// Verlauf : la graisse, l interlettrage et les tailles de la ligne restent ceux de la maison
// (banc agenten-form-verlauf-schrift : acte 600, heure 400, aucun interlettrage).
// Téléphone : toute hauteur réduite vit au-dessus de 820 px ; en dessous, les 44 px de la maison.

const S = ".shell ";
const R = {
  pj: ".rf-qm-projekte",
  qmu: ".qmu",
  nk: ".nk",
  amp: ".amp",
  vlf: ".vlf",
  dok: ".rf-qm-doku",
};
const ALLE = Object.values(R);

/** Un sélecteur (liste à virgules) posé sous chaque racine demandée. */
const k = (sel, wurzeln = ALLE) =>
  [].concat(wurzeln).flatMap((w) => (sel.match(/(?:[^,(]|\((?:[^()]|\([^()]*\))*\))+/g) || [""]).map((s) => S + w + (s.trim() ? " " + s.trim() : ""))).join(",");
/** La racine elle-même. */
const w = (wurzeln = ALLE, x = "") => [].concat(wurzeln).map((r) => S + r + x).join(",");
const dunkel = (wurzeln = ALLE) => [].concat(wurzeln).map((r) => "[data-theme=dark] " + S + r).join(",");

const TOKENS = `
${w()}{--rf-qm-rahmen:#D9D3C6;--rf-qm-feld:color-mix(in srgb,var(--rf-qm-neu) 65%,var(--rf-qm-rahmen));--rf-qm-hell:#FAF8F3;--rf-qm-neu:#4B5563;--rf-qm-auf-gold:#1B2537;--rf-qm-gold-tx:#8A6A1F;--rf-qm-warn-zeile:#FFFBF0;--rf-qm-bad-zeile:#FDF5F4;--rf-qm-schatten:0 1px 2px rgba(28,32,39,.04),0 14px 36px -24px rgba(28,32,39,.22);--rf-qm-seg-schatten:0 1px 2px rgba(28,32,39,.08)}
${dunkel()}{--rf-qm-rahmen:var(--linie-stark);--rf-qm-feld:color-mix(in srgb,var(--rf-qm-neu) 55%,var(--rf-qm-rahmen));--rf-qm-hell:var(--flaeche-tief);--rf-qm-neu:var(--st-neutral);--rf-qm-auf-gold:#1B2537;--rf-qm-gold-tx:var(--akzent-tx);--rf-qm-warn-zeile:var(--akzent-weich);--rf-qm-bad-zeile:var(--st-gefahr-fl);--rf-qm-schatten:var(--sh-2);--rf-qm-seg-schatten:var(--sh-1)}
`;

// ---- le langage commun (cartes, en-têtes, puces, boutons, tableaux, tuiles, notes, champs) ----
const KIT = `
${k(".sec")}{background:var(--flaeche);border:1px solid var(--linie);border-radius:20px;box-shadow:var(--rf-qm-schatten)}
${k(".sec:hover")}{box-shadow:var(--rf-qm-schatten)}
${k(".sec>.sec-h")}{background:var(--flaeche);background-image:none;border-bottom:1px solid var(--linie-weich);border-radius:20px 20px 0 0;min-height:52px;column-gap:10px}
${k(".sec>.sec-h:after")}{display:none}
${k(".sec>.sec-h .sec-t")}{color:var(--tinte);text-shadow:none}
${k(".sec>.sec-h .sec-ic")}{background:var(--st-warn-fl);color:var(--rf-qm-gold-tx);box-shadow:none}
${k(".sec>.sec-sub")}{font-size:12.5px;color:var(--tx-muted);line-height:1.5}
${k(".hint:not(.orange):not(.rot)")}{background:transparent;border:1px dashed var(--rf-qm-rahmen);border-radius:12px;color:var(--tx-muted);font-size:12.5px;line-height:1.5;padding:12px 14px;box-shadow:none}
${k(".kf-chip")}{display:inline-flex;align-items:center;min-height:24px;padding:0 10px;border-radius:999px;font-size:12px;font-weight:600;letter-spacing:0;text-transform:none;box-shadow:none;white-space:nowrap}
${k(".kf-chip.grau")}{background:var(--st-neutral-fl);color:var(--rf-qm-neu)}
${k(".kf-chip.blau")}{background:var(--st-info-fl);color:var(--st-info)}
${k(".kf-chip.gruen")}{background:var(--st-ok-fl);color:var(--st-ok)}
${k(".kf-chip.orange")}{background:var(--st-warn-fl);color:var(--st-warn)}
${k(".kf-chip.rot")}{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
${k(".btn-ghost")}{border:1px solid var(--rf-qm-rahmen);border-radius:10px;background:var(--flaeche);color:var(--tinte);font-weight:600;box-shadow:none}
${k(".btn-ghost:hover:not(:disabled)")}{background:var(--rf-qm-hell);border-color:var(--rf-qm-rahmen)}
${k(".btn-prim,.btn-dark")}{border:0;border-radius:10px;background:var(--akzent);color:var(--rf-qm-auf-gold);font-weight:650;box-shadow:none}
${k(".btn-prim:hover:not(:disabled),.btn-dark:hover:not(:disabled)")}{background:var(--akzent);color:var(--rf-qm-auf-gold);filter:brightness(.97)}
${k(".kpi")}{background:var(--flaeche);border:1px solid var(--linie);border-radius:16px;padding:16px 18px;gap:6px;box-shadow:none;min-width:0}
${k(".kpi>.kl")}{font-size:11.5px;font-weight:600;letter-spacing:.09em;text-transform:uppercase;color:var(--tx-muted)}
${k(".kpi .kv")}{font-size:28px;font-weight:700;letter-spacing:-.025em;line-height:1;color:var(--tinte)}
${k(".inp:not(.jw):not(.datum-feld)")}{border:1px solid var(--rf-qm-feld);border-radius:10px;background:var(--flaeche);color:var(--tinte)}
${k(".inp:not(.jw):not(.datum-feld):hover:not(:disabled):not(:focus)")}{border-color:var(--rf-qm-neu)}
${k(".inp:not(.jw):not(.datum-feld):focus")}{border-color:var(--fokus);box-shadow:0 0 0 1px var(--fokus)}
${k(".lbl")}{color:var(--tinte);font-weight:600}
@media(max-width:640px){
 ${k(".sec>.sec-h")}{column-gap:0}
}
@media(min-width:1600px){
 ${k(".hint,.sec>.sec-sub")}{max-width:90ch}
}
@media(min-width:621px){
 ${k(".tbl thead th")}{background:var(--rf-qm-hell);color:var(--tx-muted);font-size:11px;font-weight:600;letter-spacing:.07em;text-transform:uppercase;padding:10px 12px;border-bottom:1px solid var(--linie);box-shadow:none}
 ${k(".tbl td")}{padding:10px 12px;border-bottom:1px solid var(--linie-weich);vertical-align:middle}
 ${k(".tbl tbody tr:hover>td")}{background:var(--rf-qm-hell)}
}
@media(min-width:821px){
 ${k(".btn-ghost")}{min-height:36px;padding:0 12px;font-size:13px}
 ${k(".btn-ghost.sm")}{min-height:28px;height:auto;padding:0 9px;border-radius:8px;font-size:12px}
 ${k(".btn-prim,.btn-dark")}{min-height:38px;padding:0 16px;font-size:13.5px}
 ${k(".inp:not(.jw):not(.datum-feld)")}{min-height:38px}
}
`;

// ---- 62 · Projekte & Nachträge (.rf-qm-projekte) ----
const P = R.pj;
const PROJEKTE = `
${k(".sec>.sec-b>.kf-liste", P)}{gap:0;margin-left:-22px;margin-right:-22px}
${k(".kf-liste>.kf-item", P)}{background:transparent;border:0;border-top:1px solid var(--linie-weich);border-radius:0;box-shadow:none;padding:14px 22px;margin:0}
${k(".kf-liste>.kf-item.klickbar:hover", P)}{background:var(--rf-qm-hell);box-shadow:none;transform:none}
${k(".kf-item .kf-item-t", P)}{font-size:16px;font-weight:650;color:var(--tinte)}
${k(".kf-item .kf-item-h", P)}{gap:8px;align-items:center}
${k(".pj-zahl>b", P)}{font-weight:700;color:var(--tinte);font-variant-numeric:tabular-nums}
${k(".pj-zahl .fns", P)}{font-size:12px;color:var(--tx-muted)}
${k(".pj-mz .lbl", P)}{font-size:11.5px;font-weight:600;letter-spacing:.09em;text-transform:uppercase;color:var(--tx-muted)}
${k(".pj-mz>b", P)}{font-weight:650;color:var(--tinte);font-variant-numeric:tabular-nums}
${k(".kf-lt-akt", P)}{gap:8px}
@media(min-width:641px){
 .shell ${P}{margin-bottom:16px}/* 23.12 · CSS-BUERO : la bande « Zwilling · Projekte » collait à la carte du dessus */
}
@media(max-width:640px){
 ${k(".sec>.sec-b>.kf-liste", P)}{margin-left:-12px;margin-right:-12px}
 ${k(".kf-liste>.kf-item", P)}{padding:12px 14px}
}
`;

// ---- 63 · QM-Übersicht (.qmu) ----
const Q = R.qmu;
const QMU = `
${w(Q)}{gap:16px}
${k(".qmu-kopf", Q)}{border-bottom:0;padding-bottom:0;align-items:center;gap:12px}
${k(".qmu-h3", Q)}{font-size:24px;font-weight:700;letter-spacing:-.02em;line-height:1.1;color:var(--tinte)}
${k(".qmu-summe", Q)}{font-size:13.5px;color:var(--tx-muted)}
${k(".qmu-z", Q)}{display:inline-flex;align-items:center;justify-content:center;min-height:24px;padding:0 10px;border-radius:999px;background:var(--st-neutral-fl);color:var(--rf-qm-neu);font-size:12px;font-weight:600}
${k(".qmu-z-stumm", Q)}{background:transparent;border:1px dashed var(--rf-qm-rahmen);color:var(--tx-muted);font-weight:500}
${k(".qmu-z-ruhig", Q)}{background:var(--rf-qm-hell);color:var(--tx-muted)}
${k(".qmu-phasen,.qmu-raeume", Q)}{gap:16px}
${k(".qmu-phase,.qmu-raum", Q)}{background:var(--flaeche);border:1px solid var(--linie);border-radius:20px;box-shadow:var(--rf-qm-schatten);padding:16px 18px;gap:10px}
${k(".qmu-phase", Q)}{border-top-width:3px}
${k(".qmu-phase-plan", Q)}{border-top-color:var(--st-neutral)}
${k(".qmu-phase-befund", Q)}{border-top-color:var(--st-warn)}
${k(".qmu-phase-beleg", Q)}{border-top-color:var(--akzent)}
${k(".qmu-phase-t,.qmu-raum-t", Q)}{font-size:16px;font-weight:650;color:var(--tinte)}
${k(".qmu-phase-s,.qmu-raum-s,.qmu-leer", Q)}{font-size:12.5px;color:var(--tx-muted);line-height:1.5}
${k(".qmu-phase-n", Q)}{width:24px;height:24px;background:var(--st-neutral-fl);color:var(--rf-qm-neu);font-size:var(--fs-xs);font-weight:700}
${k(".qmu-phase-raum", Q)}{min-height:24px;padding:0 10px;background:var(--st-neutral-fl);color:var(--rf-qm-neu);font-size:12px;font-weight:600}
${k(".qmu-aufg,.qmu-stumm-t", Q)}{font-size:11.5px;font-weight:600;letter-spacing:.09em;text-transform:uppercase;color:var(--tx-muted)}
${k(".qmu-liste", Q)}{gap:0;margin:0 -18px;border-bottom:1px solid var(--linie-weich)}
${k(".qmu-f", Q)}{align-items:center;background:transparent;border:0;border-top:1px solid var(--linie-weich);border-left:3px solid transparent;border-radius:0;padding:12px 18px 12px 15px;font-size:13px;color:var(--tinte)}
${k(".qmu-liste>.qmu-f:first-child", Q)}{border-top-color:transparent}
${k(".qmu-rest>.qmu-liste", Q)}{margin:0}
${k(".qmu-f.qmu-info", Q)}{margin-left:0}
${k(".qmu-f:not(:has(>.qmu-f-ic))", Q)}{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px}
${k(".qmu-f>.qmu-btn:not(.qmu-f-ic,.qmu-f-ic~*,:has(~.qmu-f-ic))", Q)}{margin-left:auto}
${k(".qmu-f>.qmu-f-n:first-child:not(.qmu-f-ic,.qmu-f-ic~*,:has(~.qmu-f-ic))", Q)}{font-size:13px;font-weight:650;color:var(--tinte)}
${k(".qmu-f>span:not([class]):not(.qmu-f-ic,.qmu-f-ic~*,:has(~.qmu-f-ic))", Q)}{font-size:12px;font-weight:400;color:var(--tx-muted)}
${k(".qmu-f.qmu-rot", Q)}{border-left-color:var(--st-gefahr);background:var(--rf-qm-bad-zeile)}
${k(".qmu-f.qmu-orange", Q)}{border-left-color:var(--st-warn);background:var(--rf-qm-warn-zeile)}
${k(".qmu-f-t", Q)}{font-weight:650}
${k(".qmu-f-n", Q)}{font-size:12px;color:var(--tx-muted)}
${k(".qmu-btn", Q)}{border:1px solid var(--rf-qm-rahmen);border-radius:8px;background:var(--flaeche);color:var(--tinte);font-size:12px;font-weight:600;box-shadow:none}
${k(".qmu-btn:hover", Q)}{background:var(--rf-qm-hell);border-color:var(--rf-qm-rahmen)}
${k(".qmu-stumm", Q)}{background:transparent;border:1px dashed var(--rf-qm-rahmen);border-radius:12px;padding:12px 14px}
${k(".qmu-stumm-w,.qmu-rest-s", Q)}{font-size:12.5px;color:var(--tx-muted)}
${k(".qmu-stumm-p", Q)}{background:var(--st-neutral-fl);color:var(--rf-qm-neu);font-size:12px;font-weight:600;border-radius:8px;text-align:left}
${k(".qmu-rest", Q)}{border-top-color:var(--linie-weich)}
${k(".qmu-rest-t", Q)}{font-size:14px;font-weight:650;color:var(--tinte)}
@media(min-width:821px){
 ${k(".qmu-btn", Q)}{min-height:28px;padding:0 9px}
}
/* == ANKER-css-seite-qm == L écran en ordre : le compte d un Raum DANS sa puce, aucune bande
   vide sous une liste, les quatre sections du bas en cartes comme les Räume, les sources muettes
   en liste calme, et au téléphone « Öffnen » à droite de son fait au lieu d une barre pleine
   largeur sous chaque ligne. Rien ne se cache, aucun texte ne bouge. */
${k(".qmu-phase-raum", Q)}{padding:0 3px 0 10px;gap:6px}
${k(".qmu-phase-raum>.qmu-z", Q)}{min-height:18px;padding:0 7px;background:var(--flaeche);color:var(--tinte)}
${k(".qmu-raum>.qmu-liste,.qmu-phase .qmu-liste,.qmu-rest>.qmu-liste", Q)}{padding-bottom:0}
${k(".qmu-raum>.qmu-liste:last-child", Q)}{border-bottom:0}
${k(".qmu-rest", Q)}{background:var(--flaeche);border:1px solid var(--linie);border-radius:20px;box-shadow:var(--rf-qm-schatten);padding:16px 18px;gap:10px}
${k(".qmu-rest>.qmu-liste", Q)}{margin:0 -18px;border-bottom:0}
${k(".qmu-rest>.qmu-liste>.qmu-f:last-child", Q)}{border-bottom:0}
${k(".qmu-raum .qmu-stumm", Q)}{flex-direction:column;align-items:stretch;flex-wrap:nowrap;gap:0;padding:10px 14px}
${k(".qmu-raum .qmu-stumm>.qmu-stumm-t", Q)}{padding-bottom:6px}
${k(".qmu-raum .qmu-stumm>.qmu-stumm-p", Q)}{background:transparent;border-radius:0;border-top:1px solid var(--linie-weich);padding:6px 0;color:var(--tx-muted);line-height:1.4}
@container qmu (min-width:640px) and (max-width:999px){
 ${k(".qmu-phasen>.qmu-phase:last-child:nth-child(odd)", Q)}{grid-column:1/-1}
}
@container qmu (max-width:420px){
 ${k(".qmu-f:not(:has(>.qmu-z))", Q)}{grid-template-columns:auto minmax(0,1fr) auto;grid-template-areas:"ic t btn" "ic n btn"}
 ${k(".qmu-f:has(>.qmu-z):has(>.qmu-btn)", Q)}{grid-template-columns:auto minmax(0,1fr) auto auto;grid-template-areas:"ic t z btn" "ic n n btn"}
 ${k(".qmu-f>.qmu-btn", Q)}{justify-self:end;align-self:center;width:auto;min-width:88px}
 ${k(".qmu-f:not(:has(>.qmu-f-ic))", Q)}{flex-direction:row;flex-wrap:wrap;align-items:center;justify-content:flex-start;text-align:left;gap:4px 10px}
 ${k(".qmu-f>*:not(.qmu-f-ic,.qmu-f-ic~*,:has(~.qmu-f-ic))", Q)}{flex:0 1 auto;max-width:100%;text-align:left}
 ${k(".qmu-f>.qmu-btn:not(.qmu-f-ic,.qmu-f-ic~*,:has(~.qmu-f-ic))", Q)}{margin-left:auto;width:auto}
}
/* ---- fin ANKER-css-seite-qm ---- */
`;

// ---- 64 · Abweichungen & Maßnahmen (.nk) ----
const N = R.nk;
const NK = `
${w(N)}{gap:16px}
${k(".nk-kopf", N)}{border-bottom:0;padding-bottom:0;align-items:center;gap:12px}
${k(".nk-h3", N)}{font-size:24px;font-weight:700;letter-spacing:-.02em;line-height:1.1;color:var(--tinte)}
${k(".nk-filter", N)}{gap:0;padding:3px;border:1px solid var(--linie);border-radius:10px;background:var(--rf-qm-hell);max-width:100%}
${k(".nk-f", N)}{border:0;border-radius:8px;background:transparent;color:var(--tx-muted);font-size:13px;font-weight:600;box-shadow:none;padding:0 12px}
${k(".nk-f:hover", N)}{background:transparent;color:var(--tinte);border-color:transparent}
${k(".nk-f.nk-f-an", N)}{background:var(--flaeche);color:var(--tinte);box-shadow:var(--rf-qm-seg-schatten)}
${k(".nk-f-z", N)}{font-size:13px;font-weight:600;color:inherit}
${k(".nk-btn", N)}{border:1px solid var(--rf-qm-rahmen);border-radius:10px;background:var(--flaeche);color:var(--tinte);font-size:13px;font-weight:600;box-shadow:none}
${k(".nk-btn:hover:not(:disabled)", N)}{background:var(--rf-qm-hell);border-color:var(--rf-qm-rahmen)}
${k(".nk-btn.nk-btn-stark", N)}{border-color:var(--akzent);background:var(--akzent);color:var(--rf-qm-auf-gold);font-weight:650}
${k(".nk-btn.nk-btn-stark:hover:not(:disabled)", N)}{background:var(--akzent);border-color:var(--akzent)}
${k(".nk-liste", N)}{gap:16px}
${k(".nk-d", N)}{background:var(--flaeche);border:1px solid var(--linie);border-left:3px solid var(--linie);border-radius:20px;box-shadow:var(--rf-qm-schatten);padding:16px 18px;gap:10px}
${k(".nk-d.nk-rot", N)}{border-left-color:var(--st-gefahr)}
${k(".nk-d.nk-orange", N)}{border-left-color:var(--st-warn)}
${k(".nk-d.nk-info", N)}{border-left-color:var(--st-info);margin-left:0;vertical-align:top}
${k(".nk-d.nk-grau", N)}{border-left-color:var(--st-neutral)}
${k(".nk-d-t", N)}{font-size:16px;font-weight:650;color:var(--tinte)}
${k(".nk-pille", N)}{display:inline-flex;align-items:center;min-height:24px;padding:0 10px;border-radius:999px;background:var(--st-neutral-fl);color:var(--rf-qm-neu);font-size:12px;font-weight:600;letter-spacing:0;text-transform:none}
${k(".nk-rot>.nk-d-kopf>.nk-pille", N)}{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
${k(".nk-orange>.nk-d-kopf>.nk-pille", N)}{background:var(--st-warn-fl);color:var(--st-warn)}
${k(".nk-info>.nk-d-kopf>.nk-pille", N)}{background:var(--st-info-fl);color:var(--st-info)}
${k(".nk-d-meta", N)}{font-size:12px;color:var(--tx-muted)}
${k(".nk-d-grund", N)}{font-size:13px}
${k(".nk-paar dt,.nk-m-art,.nk-feld-l", N)}{font-size:11px;font-weight:600;letter-spacing:.07em;text-transform:uppercase;color:var(--tx-muted)}
${k(".nk-paar dd", N)}{font-size:13px}
${k(".nk-fehlt-p", N)}{display:inline-flex;align-items:center;min-height:24px;padding:0 10px;border:0;border-radius:999px;background:var(--st-warn-fl);color:var(--st-warn);font-size:12px;font-weight:600}
${k(".nk-m-liste", N)}{gap:0;border:1px solid var(--linie-weich);border-radius:14px}
${k(".nk-m", N)}{background:var(--rf-qm-hell);border:0;border-top:1px solid var(--linie-weich);border-radius:0;padding:10px 14px;font-size:13px}
${k(".nk-m-liste>.nk-m:first-child", N)}{border-top:0}
${k(".nk-m-s", N)}{display:inline-flex;align-items:center;min-height:24px;padding:0 10px;border-radius:999px;background:var(--st-warn-fl);color:var(--st-warn);font-size:12px;font-weight:600}
${k(".nk-m-s.nk-m-ok", N)}{background:var(--st-ok-fl);color:var(--st-ok)}
${k(".nk-d-akt", N)}{gap:8px;border-top:1px solid var(--linie-weich);padding-top:12px}
${k(".nk-panel", N)}{background:var(--rf-qm-hell);border:1px solid var(--linie);border-radius:14px;padding:14px 16px}
${k(".nk-panel-t", N)}{font-size:14px;font-weight:650}
${k(".nk-inp", N)}{border:1px solid var(--rf-qm-feld);border-radius:10px;background:var(--flaeche);color:var(--tinte)}
${k(".nk-inp:hover:not(:disabled):not(:focus)", N)}{border-color:var(--rf-qm-neu)}
${k(".nk-leer,.nk-stumm", N)}{background:transparent;border:1px dashed var(--rf-qm-rahmen);border-radius:12px;color:var(--tx-muted);font-size:12.5px}
@media(min-width:821px){
 ${k(".nk-f", N)}{min-height:30px}
 ${k(".nk-btn", N)}{min-height:36px;padding:0 12px}
 ${k(".nk-kopf-akt>.nk-btn", N)}{min-height:38px;padding:0 16px}
 ${k(".nk-m .nk-btn", N)}{min-height:28px;padding:0 9px;border-radius:8px;font-size:12px}
 ${k(".nk-inp", N)}{min-height:38px}
}
@media(max-width:640px){
 ${k(".nk-filter", N)}{width:100%}
 ${k(".nk-d", N)}{border-radius:16px;padding:14px}
}
`;

// ---- 65 · Audit-Mappe (.amp) ----
const A = R.amp;
const AMP = `
${w(A)}{gap:16px}
${k(".amp-kopf", A)}{border-bottom:0;padding-bottom:0;align-items:center;gap:12px}
${k(".amp-h3", A)}{font-size:24px;font-weight:700;letter-spacing:-.02em;line-height:1.1;color:var(--tinte)}
${k(".amp-version", A)}{display:inline-flex;align-items:center;min-height:24px;padding:0 10px;border-radius:999px;background:var(--st-neutral-fl);color:var(--rf-qm-neu);font-size:12px;font-weight:600}
${k(".amp-teil", A)}{background:var(--flaeche);border:1px solid var(--linie);border-radius:20px;box-shadow:var(--rf-qm-schatten);padding:16px 18px;gap:10px}
${k(".amp-h4", A)}{font-size:16px;font-weight:650;color:var(--tinte);gap:10px}
${k(".amp-n", A)}{width:24px;height:24px;border-radius:999px;background:var(--st-warn-fl);color:var(--st-warn);font-size:var(--fs-sm);font-weight:600}
${k(".amp-satz", A)}{font-size:13px}
${k(".amp-feld", A)}{font-size:var(--fs-sm);font-weight:600;color:var(--tinte)}
${k(".amp-inp:not(.jw):not(.datum-feld)", A)}{border:1px solid var(--rf-qm-feld);border-radius:10px;background:var(--flaeche);color:var(--tinte);font-size:var(--fs-md)}
${k(".amp-inp:not(.jw):not(.datum-feld):hover:not(:disabled):not(:focus)", A)}{border-color:var(--rf-qm-neu)}
${k(".jw.amp-inp", A)}{border:0;padding:0;background:transparent;box-shadow:none}
${k(".amp-btn", A)}{border:1px solid var(--rf-qm-rahmen);border-radius:10px;background:var(--flaeche);color:var(--tinte);font-size:13px;font-weight:600;box-shadow:none}
${k(".amp-btn:hover:not(:disabled)", A)}{background:var(--rf-qm-hell);border-color:var(--rf-qm-rahmen)}
${k(".amp-btn.amp-btn-stark", A)}{border-color:var(--akzent);background:var(--akzent);color:var(--rf-qm-auf-gold);font-weight:650}
${k(".amp-btn.amp-btn-stark:hover:not(:disabled)", A)}{background:var(--akzent);border-color:var(--akzent)}
${k(".amp-z,.amp-stand", A)}{display:inline-flex;align-items:center;justify-content:center;min-height:24px;padding:0 10px;border-radius:999px;font-size:12px;font-weight:600}
${k(".amp-z", A)}{background:var(--st-neutral-fl);color:var(--rf-qm-neu)}
${k(".amp-z.amp-z-da,.amp-stand.amp-stand-vorhanden", A)}{background:var(--st-ok-fl);color:var(--st-ok)}
${k(".amp-z.amp-z-fehlt,.amp-stand.amp-stand-fehlt", A)}{background:var(--st-warn-fl);color:var(--st-warn)}
${k(".amp-z.amp-z-stumm,.amp-stand.amp-stand-nicht_gemessen", A)}{background:transparent;border:1px dashed var(--rf-qm-rahmen);color:var(--tx-muted);font-weight:500}
${k(".amp-herkunft,.amp-urteil", A)}{font-size:12px}
${k(".amp-bs", A)}{background:var(--flaeche);border:1px solid var(--linie);border-radius:14px}
${k(".amp-bs-kopf", A)}{padding:10px 14px;background:var(--rf-qm-hell);border:0;border-radius:0}
${k(".amp-bs-t", A)}{font-size:13px;font-weight:650;color:var(--tinte)}
${k(".amp-bs-inhalt", A)}{padding:4px 14px 14px}
${k(".amp-glied", A)}{border-bottom:0;border-top:1px solid var(--linie-weich);padding:10px 0;font-size:13px}
${k(".amp-glieder>.amp-glied:first-child", A)}{border-top:0}
${k(".amp-luecke", A)}{background:var(--rf-qm-warn-zeile);border:0;border-top:1px solid var(--linie-weich);border-left:3px solid var(--st-warn);border-radius:0;padding:12px 14px;font-size:16px}
${k(".amp-luecke.amp-luecke-fehlt", A)}{border-left-color:var(--st-gefahr)}
${k(".amp-gleis", A)}{border-top-color:var(--linie-weich)}
${k(".amp-gleis-t", A)}{font-size:11.5px;font-weight:600;letter-spacing:.09em;color:var(--tx-muted)}
${k(".amp-warn", A)}{background:var(--rf-qm-warn-zeile);border:1px solid var(--linie-weich);border-left:3px solid var(--st-warn);border-radius:12px;padding:12px 14px;font-size:12.5px}
${k(".amp-stumm", A)}{background:transparent;border:1px dashed var(--rf-qm-rahmen);border-radius:12px;padding:12px 14px;color:var(--tx-muted);font-size:12.5px}
${k(".amp-versionen summary,.amp-rueckzug summary", A)}{font-size:var(--fs-sm);font-weight:600}
@media(min-width:821px){
 ${k(".amp-btn,.amp-inp:not(.jw):not(.datum-feld)", A)}{min-height:36px}
 ${k(".amp-btn.amp-btn-stark", A)}{min-height:38px;padding:0 16px}
 ${k(".amp-bs-kopf", A)}{min-height:44px}
}
@media(max-width:640px){
 ${k(".amp-teil", A)}{border-radius:16px;padding:14px}
}
`;

// ---- 66 · Verlauf (.vlf) ----
const V = R.vlf;
const VERLAUF = `
${k(".kpis", V)}{gap:14px}
${k(".vlf-filter", V)}{gap:8px}
${k(".vlf-zahl", V)}{font-size:var(--fs-sm);color:var(--tx-muted)}
${k(".dayblk", V)}{margin-top:12px;border:1px solid var(--linie-weich);border-radius:14px;background:var(--flaeche)}
${k(".dayname", V)}{margin:0;padding:10px 18px;background:var(--rf-qm-hell);border-bottom:1px solid var(--linie-weich);font-size:11.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--tx-muted)}
${k(".vlf-liste", V)}{gap:0;margin-top:0}
${k(".vlf-e", V)}{background:transparent;border:0;border-top:1px solid var(--linie-weich);border-radius:0;box-shadow:none;padding:11px 18px}
${k(".vlf-liste>.vlf-e:first-child", V)}{border-top:0}
${k(".vlf-e:hover", V)}{background:var(--rf-qm-hell);box-shadow:none;border-color:var(--linie-weich)}
${k(".vlf-dom", V)}{display:inline-flex;align-items:center;padding:2px 6px;border:0;border-radius:5px;background:var(--st-neutral-fl);color:var(--rf-qm-neu);font-size:var(--fs-xxs);font-weight:700;text-transform:uppercase}
${k(".vlf-akt", V)}{font-weight:600;color:var(--tinte)}
${k(".vlf-e-m", V)}{color:var(--tx-muted)}
${k(".vlf-e-m .kf-chip", V)}{min-height:22px;font-size:var(--fs-xs);white-space:normal;max-width:100%;overflow-wrap:break-word}
${k(".vlf-korr-akt .linkbtn", V)}{color:var(--rf-qm-gold-tx);font-size:var(--fs-sm);font-weight:600}
@media(max-width:640px){
 ${k(".dayname", V)}{padding:10px 14px}
 ${k(".vlf-e", V)}{padding:11px 14px}
}
`;

// ---- 67 · Dokumentation (.rf-qm-doku) ----
const D = R.dok;
const DOKU = `
${k(".dok-schritt", D)}{background:var(--flaeche);border:1px solid var(--linie);border-radius:14px;box-shadow:none;color:var(--tx-muted);font-size:var(--fs-md);font-weight:600}
${k(".dok-schritt.on", D)}{background:var(--rf-qm-warn-zeile);border-color:var(--akzent);color:var(--tinte)}
${k(".dok-schritt .nr", D)}{background:var(--st-neutral-fl);color:var(--rf-qm-neu);font-size:var(--fs-sm);font-weight:700;box-shadow:none}
${k(".dok-schritt.on .nr", D)}{background:var(--akzent);color:var(--rf-qm-auf-gold)}
${k(".dok-wahl", D)}{background:var(--flaeche);border:1px solid var(--linie);border-radius:16px;box-shadow:none}
${k(".dok-ausgabe .lbl", D)}{white-space:nowrap;flex-wrap:wrap}
${k(".dok-meta", D)}{font-size:12px;color:var(--tx-muted)}
${k(".dok-hinweis", D)}{background:transparent;border:1px dashed var(--rf-qm-rahmen);border-radius:12px;color:var(--tx-muted);font-size:12.5px;font-style:normal}
${k(".dok-regeln,.dok-archiv", D)}{background:var(--flaeche);border:1px solid var(--linie);border-radius:14px;box-shadow:none}
${k(".dok-regeln>summary", D)}{font-size:14px;font-weight:650;color:var(--tinte)}
/* == ANKER-css-seite-verlauf == Verlauf : Einträge, Heute, Bereiche, Im Archiv en une bande à filets au lieu
   de quatre tuiles séparées. Au téléphone, le chiffre prend le palier --fs-xl : « unbekannt » ne se coupe
   plus au milieu du mot. */
.shell .vlf .kpis{display:flex;flex-wrap:wrap;gap:1px;padding:0;border:1px solid var(--linie);border-radius:16px;background:var(--linie-weich);overflow:hidden;box-shadow:none}
.shell .vlf .kpis>.kpi{flex:1 1 calc(25% - 1px);min-width:0;margin:0;border:0;border-radius:0;background:var(--flaeche);box-shadow:none}
@media (max-width:620px){
 .shell .vlf .kpis>.kpi{flex-basis:calc(50% - .5rem)}
 .shell .vlf .kpis>.kpi .kv{font-size:var(--fs-xl);overflow-wrap:normal;word-break:normal}
}
/* ---- fin ANKER-css-seite-verlauf ---- */
/* 23.12 · CSS-BUERO lot 3. Audit-Mappe : le tableau des Zuständigkeiten tient à 1024 (les titres vont à la ligne) ; les titres
   de partie et la carte du Zwilling décollés. Verlauf : les quatre filtres à la même hauteur ; « unbekannt » tient dans sa case. */
@media(min-width:641px){
.shell .content>[data-anker="auditmappe.tor"],.shell .content>.vlf{margin-bottom:var(--sp-4)}
.shell .amp .amp-felder{align-items:start}
.shell .amp .amp-felder .jw-wert{white-space:normal;overflow:visible}
[data-anker="auditmappe.kennzahlen"]>.kl{margin:var(--sp-5) 0 var(--sp-2)}
.shell .vlf .vlf-filter .vlf-f input.inp:not(.jw):not(.datum-feld){min-height:44px}
.shell .vlf .vlf-filter>.btn-ghost{min-height:44px}}
@media(min-width:641px) and (max-width:1199px){
.shell [data-anker="auditmappe.zustaendigkeit.tabelle"] :is(th,td){white-space:normal;padding-left:6px;padding-right:6px}
.shell [data-anker="auditmappe.zustaendigkeit.tabelle"] th{letter-spacing:.02em}
.shell .vlf .kpis>.kpi{padding-left:14px;padding-right:14px}
.shell .vlf .kpis .kpi .kv{font-size:var(--fs-2xl)}}
/* 23.12 · CSS-BUERO lot 4. Dokumentation : les libellés décollés, « Fokus » à la hauteur des autres champs ; Abweichungen : la
   carte du Zwilling décollée. */
@media(min-width:641px){
.shell .content>[data-anker="abweichungen.tor"]{margin-bottom:var(--sp-4)}
.dok-wahl .lbl:not(.dok-check)>.inp{margin-top:5px}
.shell .rf-qm-doku .dok-wahl .lbl>input.inp:not(.jw):not(.datum-feld){min-height:44px}}
/* 23.12 · CSS-BUERO lot 5. La carte du Zwilling décollée de la carte du dessus. */
@media(min-width:641px){.shell .content>[data-anker="qmcockpit.tor"]{margin-bottom:var(--sp-4)}}
/* 23.12 · CSS-BUERO lot 9. Abweichungen, formulaires : une liste de choix n'a plus deux cadres et prend la place de sa ligne ;
   le libellé ne colle plus à son champ. */
@media(min-width:641px){
.shell .nk-panel .nk-feld{gap:5px}
.shell .nk-panel .jw.nk-inp{width:100%;max-width:26em;padding:0}
.shell .nk-panel .jw.nk-inp>.jw-knopf{width:100%;border:0;background:transparent;box-shadow:none;border-radius:inherit}
.shell .nk-panel .datum-feld.nk-inp{max-width:26em;height:44px;min-height:44px;padding-top:0;padding-bottom:0}}
/* 25.12 (Z3) : au téléphone aussi, un seul cadre autour d'une liste ou d'une date, sur toute la largeur */
@media (max-width:40rem){
.shell .nk-panel .jw.nk-inp{width:100%;padding:0}
.shell .nk-panel .jw.nk-inp>.jw-knopf{width:100%;border:0;background:transparent;box-shadow:none;border-radius:inherit}
.shell .nk-panel .datum-feld.nk-inp{min-height:2.875rem;padding-block:0}
.shell .nk-panel .datum-feld.nk-inp>input{outline:0;box-shadow:none}
.shell .nk-panel .datum-feld.nk-inp:focus-within{box-shadow:var(--ring)}}
`;

/* 23.12 · CSS-BUERO : la page ne saute plus au chargement (principe de .skel-lade, voir la fin de koordination.js). */
const RUHIG = `
@media (min-width:768px){.content>[data-anker="auditmappe.tor"]:has(.skel-lade){padding-bottom:100vh;padding-bottom:100svh}
.amp-leer[data-anker$="laedt"],.pjp .hint[aria-busy="true"]{margin-bottom:100vh;margin-bottom:100svh}}
/* CSS-TELEFON 24.12.2026 : le Zwillingsvergleich au téléphone, dès cinq lignes, défile dans sa boîte (ordre du Chef) ; les autres listes gardent leur hauteur commune */
@media screen and (max-width:40rem){.shell .content .qmu .zvh-liste:has(>:nth-child(31)){max-height:62vh;overflow-y:auto;overscroll-behavior:auto;scrollbar-width:thin;scrollbar-color:var(--linie-stark) transparent}}
`;
export const REFONTE_QM_CSS = TOKENS + KIT + PROJEKTE + QMU + NK + AMP + VERLAUF + DOKU + RUHIG;
