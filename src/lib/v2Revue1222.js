// ============================================================
//  C2-CSS-RESSOURCEN (mission 4, 22.12.2026, compte 2) — revue des pages V2 à 390 et 1440 (vraie app, audit automatique
//  scripts/c2-css-ressourcen/audit.js) : corrections en FEUILLE SEULE, une clé par paquet, AUS par défaut.
//  R1 css:v2_lesbar_1222 (lisibilité) :
//   · Pilot « Ablauf Tag für Tag » au téléphone : lignes et cellules en blocs mais tbody resté « table » → deux cellules
//     imprimées l'une sur l'autre (cellules de hauteur fixe 56 px, texte plus long) ; la table et le tbody en blocs, hauteur libre ;
//   · Fristen au téléphone : la colonne des valeurs (texte sur une ligne) passait sous « Einstellen » ; le texte prend sa ligne ;
//   · carte « Automatisch » (autopilot.planung) : son fond mélange var(--navy), qui est un DÉGRADÉ → fond invalide, texte
//     crème sur fond clair ; le fond devient var(--navy) ;
//   · « Plan senden » : « … senden (4)Planen ist still » collé et pâle (contraste 4,0) → écart et pleine couleur.
//  Posée par hfTexteMelden (appelé par la bande ZentraleBand à chaque rendu, sur chaque page du bureau) : une <style> dans
//  <head>, seulement clé AN.
//  AUS (clé absente ou ≠ « an ») : aucun nœud, l'écran d'hier. PUR hors ce nœud ; aucune lecture en base.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const V2_LESBAR = "css:v2_lesbar_1222";
export const LESBAR_REGELN = Object.freeze([
  "@container v2e (max-width:40rem){.v2e table[data-tabelle^=pilot-],.v2e table[data-tabelle^=pilot-] tbody{display:block;width:100%}.v2e table[data-tabelle^=pilot-] tbody th,.v2e table[data-tabelle^=pilot-] tbody td{height:auto}}",
  "@media (max-width:40rem){.zrv-fristen .zrv-frist{grid-template-columns:minmax(0,1fr) auto}.zrv-fristen .zrv-frist>.zrv-frist-text{grid-column:1/-1}.zrv-fristen .zrv-frist>.zrv-frist-wert{flex-direction:column;align-items:flex-start;text-align:left}}",
  ".apk.apk{background:var(--navy)}",
  "button .plansend-h{margin-left:0.5rem;opacity:1}",
]);

let cache = {}, bis = 0;
const an = (k) => { const n = Date.now(); if (!(n < bis)) { cache = {}; bis = n + 1000; } if (!(k in cache)) { try { cache[k] = schalterAn(k) === true; } catch { cache[k] = false; } } return cache[k]; };
export function _v2RevueZuruecksetzen() { bis = 0; }

//  R2 css:v2_ueberschriften_1222 (majuscules) : les sur-titres des pages V2 (bureau, hors Planspiel) écrits comme ils sont, plus de
//  text-transform: uppercase. Relevé vraie app 390/1440 (Lage, Wochenplan, Zwilling-Steuerung, Mein Zwilling, Datencenter).
export const V2_UEBERSCHRIFTEN = "css:v2_ueberschriften_1222";
export const UEBERSCHRIFTEN_SEL = Object.freeze([".v2e-ueber", ".zpl-auge", ".zls-fp-auge", ".zcp-trend>span", ".zp-marke", ".zq7-ueber", ".zp-erst small",
  ".jd-dim", ".jd-kopf", ".jd-kopf b", ".lage-dossier-wort", ".geld-banner.reihe>b", ".apk-marke", ".wm-today", ".wm-span", ".wm-slot-t", ".zsw-marke",
  ".zr-ue-kopf span", ".v2l-gruppe h4", ".v2l-zahl", ".v2e th", ".v2e h4", ".v2mz-titel", ".zvh-ueber", ".zvh-avs-ueber", ".lage-h"]);
// « html:root body » : passe devant les règles d'origine (dont .tb-modul[data-design] … th) sans !important ; Planspiel exclu.
export const UEBERSCHRIFTEN_REGELN = Object.freeze([
  `html:root body :is(${UEBERSCHRIFTEN_SEL.join(",")}):not([data-anker="planspiel-1215"] *){text-transform:none;letter-spacing:normal}`,
  "html:root body .zrg-panel:has(.zpl) .zrg-kopf h2::before{text-transform:none;letter-spacing:normal}",
]);

export const v2RevueCss = () => [...(an(V2_LESBAR) ? LESBAR_REGELN : []), ...(an(V2_UEBERSCHRIFTEN) ? UEBERSCHRIFTEN_REGELN : [])].join("\n");

/** Pose (ou retire) la feuille dans <head>. Sans clé : aucun nœud. */
export function v2RevueMelden(doc = typeof document !== "undefined" ? document : null) {
  if (!doc || !doc.head) return;
  const css = v2RevueCss();
  let st = doc.head.querySelector("style[data-v2-revue-1222]");
  if (!css) { if (st) st.remove(); return; }
  if (!st) { st = doc.createElement("style"); st.setAttribute("data-v2-revue-1222", ""); doc.head.appendChild(st); }
  if (st.textContent !== css) st.textContent = css;
}
