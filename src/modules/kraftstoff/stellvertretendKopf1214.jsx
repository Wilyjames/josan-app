// ============================================================
//  HF-TEXTE (14.12.2026, demande de la propriétaire via DOK) — Kraftstoff › « Stellvertretend hochgeladene Belege ».
//  Le titre d'une carte mêlait « Hochgeladen » en très gras et en grand à du texte normal (« · date · Konto (Rolle) »). Sous
//  hotfix:texte_1214 : le titre = la date et la personne, à la taille du titre de carte ; l'action (« Hochgeladen »,
//  « Ersetzt », « Entfernt ») en puce discrète. Clé AUS : jamais rendu (BelegStellvertretend.jsx garde la ligne d'hier).
//  Styles : KOPF_CSS ci-dessous (filtres, titre, liste), posée UNE fois par BelegStellvertretend.jsx sous la clé — définie ici
//  (le banc design.klassen-existieren lit le fichier qui écrit la classe ; belegDatei.css est épinglée à ses deux règles).
// ============================================================
import { tt } from "../../i18n.js";

/* ① filtres : chaque filtre en colonne (libellé au-dessus), le champ date au cadre du JosanWahl ; ② titre de carte ;
   ③ la liste qui défile : ascenseur fin aux couleurs du kit. Tout sous html[data-hf-texte-1214]. */
export const KOPF_CSS = `
html[data-hf-texte-1214] [data-anker="kraftstoff.beleg-stellvertretend-kontrolle"] .sec-b>div:first-child{align-items:flex-end}
html[data-hf-texte-1214] [data-anker="kraftstoff.beleg-stellvertretend-kontrolle"] .sec-b>div:first-child>label.lbl{display:flex;flex-direction:column;align-items:stretch;gap:var(--sp-1);margin-block:0}
html[data-hf-texte-1214] [data-anker="kraftstoff.beleg-stellvertretend-kontrolle"] .sec-b>div:first-child>label.lbl>.jw,
html[data-hf-texte-1214] [data-anker="kraftstoff.beleg-stellvertretend-kontrolle"] .sec-b>div:first-child>label.lbl>.datum-feld{display:flex;width:100%;min-width:0;box-sizing:border-box;margin:0}
html[data-hf-texte-1214] [data-anker="kraftstoff.beleg-stellvertretend-kontrolle"] .sec-b>div:first-child>label.lbl>.jw>.jw-knopf{width:100%;min-height:var(--tap)}
html[data-hf-texte-1214] [data-anker="kraftstoff.beleg-stellvertretend-kontrolle"] .sec-b>div:first-child>label.lbl>.datum-feld{min-height:var(--tap);padding-block:0;padding-inline:0.75rem;border:1px solid color-mix(in srgb,var(--tinte) 15%,transparent);border-radius:0.75rem;background:var(--flaeche);font-size:var(--fs-md);font-weight:600}
html[data-hf-texte-1214] [data-anker="kraftstoff.beleg-stellvertretend-kontrolle"] .sec-b>div:first-child>label.lbl>.datum-feld .datum-anzeige{font-style:normal;font-size:var(--fs-md)}
html[data-hf-texte-1214] [data-anker="kraftstoff.beleg-stellvertretend-kontrolle"] .sec-b>div:first-child>label.lbl>.datum-feld.leer .datum-anzeige{font-weight:500;color:var(--tx-muted)}
html[data-hf-texte-1214] [data-anker="kraftstoff.beleg-stellvertretend-kontrolle"] .kf-item-h[data-teil="kopf"]{align-items:baseline;gap:var(--sp-1) var(--sp-2)}
html[data-hf-texte-1214] [data-anker="kraftstoff.beleg-stellvertretend-kontrolle"] .kf-st-titel{display:inline-flex;flex-wrap:wrap;align-items:baseline;gap:0 var(--sp-2);min-width:0;font-size:var(--fs-lg);font-weight:650;line-height:1.3;color:var(--tinte);overflow-wrap:anywhere}
html[data-hf-texte-1214] [data-anker="kraftstoff.beleg-stellvertretend-kontrolle"] .kf-st-titel>[data-teil="akteur"]{font-weight:500;color:var(--tx-muted)}
html[data-hf-texte-1214] [data-anker="kraftstoff.beleg-stellvertretend-kontrolle"] .kf-st-aktion{display:inline-flex;align-items:center;flex:0 0 auto;padding:0.125rem 0.5rem;border-radius:999rem;border:1px solid var(--linie);background:var(--grund);color:var(--tx-muted);font-size:var(--fs-xs);font-weight:600;letter-spacing:.02em;white-space:nowrap}
html[data-hf-texte-1214] [data-anker="kraftstoff.beleg-stellvertretend-kontrolle"] .kf-liste{scrollbar-width:thin;scrollbar-color:var(--linie-stark) transparent;padding:0.125rem;scrollbar-gutter:stable}
`;

export const AKTION_WORT = Object.freeze({ hochladen: "Hochgeladen", ersetzen: "Ersetzt", entfernen: "Entfernt" });

export function StellvertretendKopf({ z = null, konto = "", rolle = "" } = {}) {
  if (!z) return null;
  return (
    <>
      <span className="kf-st-titel">
        <span data-teil="zeit">{new Date(z.am).toLocaleString("de-DE")}</span>
        <span data-teil="akteur" title={z.akteur || undefined}>{konto || tt("unbekanntes Konto")}{rolle ? " (" + rolle + ")" : ""}</span>
      </span>
      <span className="kf-st-aktion" data-aktion={z.aktion}>{tt(AKTION_WORT[z.aktion] || z.aktion)}</span>
    </>
  );
}
export default StellvertretendKopf;
