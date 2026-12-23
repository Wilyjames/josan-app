// ============================================================
//  DAS PAPIER (S1, 23.12.2026) — ce que « Drucken » donne en A4. Seul le papier change, l'écran jamais : tout est dans @media print.
//  Posé dans <head> au premier `beforeprint` (components/sichtbarDruck.js) ; la grande feuille styles.js reste intouchée.
//  Mesuré avant : le Plan sortait sur cinq pages, la première avec « Frage an Josan », le titre sur la dernière, les noms coupés (« Jori… »).
// ============================================================
import { C } from "./tokens.js";

export const DRUCK_CSS = `
@media print{
 /* partout : ce qui se touche n'est pas pour le papier ; une ligne ne se coupe pas entre deux pages, un titre ne reste pas seul en bas */
 .shell .card.ja,.shell [data-anker="assistent.feld"]{display:none}
 .shell tr,.shell .drow{break-inside:avoid}
 .shell thead{display:table-header-group}.shell tfoot{display:table-row-group}
 .shell .sec-h,.shell h2,.shell h3{break-after:avoid}

 /* le Plan de la semaine : le titre d'abord, une seule sorte de page, chaque nom entier */
 .app-bg:has(.wm){page:wochenplan}
 /* am Telefon hängte die Mindesthöhe des Bildschirms eine leere Seite an */
 .app-bg:has(.wm),.app-bg:has(.wm) *{min-height:0!important}
 .shell .dispo-plan>.kf-liste,.shell .dispo-plan>[data-v2-tausch-verlauf],.wm .wm-linie-neu,.wm .wm-navi,.wm .wm-band-tun,.wm .wm-ztag{display:none!important}
 .shell .dispo-plan .print-title{order:-1}
 .wm .wm-linie{break-inside:avoid;margin:0 0 .5rem}
 .wm .wm-kopfzeile{position:static;break-after:avoid}
 .wm .wm-woche{gap:.25rem;padding:.25rem}
 .wm .wm-linien .wm-zelle,.wm .wm-linien .wm-card{height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important}
 .wm .wm-linien .wm-crew{display:block!important;overflow:visible!important;flex:none!important;height:auto!important;min-height:0!important;max-height:none!important}
 .wm .wm-linien .wm-card{overflow:visible}
 .wm .wm-linien .wm-leer{min-height:1.5rem!important}
 .wm .wm-linien .wm-k1 .wm-marke{overflow:visible;height:auto;font-size:var(--fs-3xs);background:none;color:${C.red}}
 /* ab Seite 2 steht der Kopf mit den Tagen nicht mehr da : jedes Fach sagt seinen Tag selbst */
${["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].map((t, i) => ` .wm .wm-fach[data-tag="${i}"]::before{content:"${t}";font-size:var(--fs-3xs);font-weight:700;color:${C.slate}}`).join("\n")}
 .wm .wm-linien .wm-crow{height:auto!important;min-height:0;overflow:visible;white-space:normal;line-height:1.3;font-size:var(--fs-xs);gap:.2rem}
 .wm .wm-linien .wm-zusatz{font-size:var(--fs-3xs)}
 .wm .wm-linien .wm-crow b,.wm .wm-linien .wm-mat,.wm .wm-linien .wm-meta{white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:break-word}

 /* Lohn : lignes serrées (un lien y porte parfois le nombre : il reste) ; le tableau du compte d'heures tient dans la largeur */
 .shell .drow{min-height:0;padding-top:.15rem;padding-bottom:.15rem}
 .shell .drow>.linkbtn{min-height:0;padding-top:0;padding-bottom:0}
 .app-bg:has([data-anker=lohnauto]) .tbl-wrap table,.app-bg:has([data-anker=lohnauto]) .table-scroll table{min-width:0;width:100%}
 .app-bg:has([data-anker=lohnauto]) th{white-space:normal}
}
`;

export const DRUCK_STIL_ID = "druck-1223";
export function druckStilEinsetzen(doc = typeof document !== "undefined" ? document : null) {
  try {
    if (!doc || !doc.head || doc.getElementById(DRUCK_STIL_ID)) return false;
    const s = doc.createElement("style"); s.id = DRUCK_STIL_ID; s.textContent = DRUCK_CSS; doc.head.appendChild(s); return true;
  } catch { return false; }
}
