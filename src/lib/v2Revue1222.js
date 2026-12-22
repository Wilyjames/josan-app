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

export const v2RevueCss = () => (an(V2_LESBAR) ? LESBAR_REGELN.join("\n") : "");

/** Pose (ou retire) la feuille dans <head>. Sans clé : aucun nœud. */
export function v2RevueMelden(doc = typeof document !== "undefined" ? document : null) {
  if (!doc || !doc.head) return;
  const css = v2RevueCss();
  let st = doc.head.querySelector("style[data-v2-revue-1222]");
  if (!css) { if (st) st.remove(); return; }
  if (!st) { st = doc.createElement("style"); st.setAttribute("data-v2-revue-1222", ""); doc.head.appendChild(st); }
  if (st.textContent !== css) st.textContent = css;
}
