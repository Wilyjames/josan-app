// ============================================================
//  DESIGN PREMIUM 1218 (clé planspiel:design_premium_1218) — la feuille de la PORTE et le signal pour la ville.
//  Demande du Chef (18.12.) : « ultra premium, technologique, beau, raffiné … ça ressemble à un voile … ne prend pas
//  toute la longueur, la largeur, la potentialité de la fenêtre ». FORME SEULEMENT : aucune donnée, aucun texte, aucun geste.
//  · La ville générée ne peut rien importer (planspiel-1215.test.jsx ⑤) et sa feuille reste sous .ps1215 ; la porte
//    (PlanspielTor.jsx) est épinglée. La porte et ses deux onglets (hors de .ps1215) reçoivent donc CETTE feuille, posée
//    une fois dans <head> (comme ps1215-stil et ps1215-finition), seulement clé AN.
//  · La ville lit la présence de cette feuille au démarrage (p1b-app.js : PL.design) : elle se dessine d'emblée en premium,
//    sans second dessin. designVorab() est appelée au montage de la scène, AVANT le démarrage de la ville (puls.js).
//  · Clé AUS (absente, illisible, ≠ "an") : rien n'est posé — la porte et la ville d'aujourd'hui, à l'octet.
//  Fiche : docs/schalter/planspiel-design-premium-1218.md.
// ============================================================
import { designAn } from "./schalter.js";
import { innenModellAn } from "../../../lib/planspielInnenModell1222.js";

export const DESIGN_STIL_ID = "ps1215-design";
// la classe doublée passe devant la feuille de finition (posée après, même sélecteur) sans !important — sauf la marge des
// onglets, écrite EN LIGNE par la porte (REIHE) : seul !important la reprend
const T = '.ps1215-tor.ps1215-tor[data-ps-tor="planspiel"]';
export const DESIGN_CSS = [
  // la carte de la porte EST le cadre de la ville : plus de marge intérieure, la ville de bord à bord, coins arrondis
  `${T}{position:relative;padding:0;overflow:hidden;border-radius:1.25rem;isolation:isolate}`,
  // les deux onglets flottent sur la ville, en verre fin
  `${T}>.seg2{position:absolute;z-index:8;top:.75rem;left:.75rem;margin:0!important;padding:.1875rem;gap:.125rem;border-radius:999rem;background:rgba(7,16,24,.7);box-shadow:inset 0 0 0 1px rgba(159,234,255,.16),0 .75rem 2rem rgba(2,6,10,.5);backdrop-filter:blur(1rem) saturate(1.35);-webkit-backdrop-filter:blur(1rem) saturate(1.35)}`,
  `${T}>.seg2 button{min-height:2.75rem;padding:0 1.125rem;border-radius:999rem;font-size:var(--fs-md,0.8125rem);font-weight:650;letter-spacing:.005em}`,
  `${T}>.seg2 button:not(.on){background:transparent}`,
  // ce qui suit la ville dans la porte (Steuerpult, couche V2) garde sa marge
  `${T}>:not(.seg2):not(.ps1215-platz){margin:.75rem}`,
  `@media (max-width:30rem){${T}{padding:0;border-radius:1rem}${T}>.seg2{top:.5rem;left:.5rem}${T}>.seg2 button{padding:0 .75rem;font-size:var(--fs-xs,0.6875rem)}}`,
].join("\n");

/** C2-PS-INTERIEURS-3 1222 (planspiel:innen_modell_1222, AUS : jamais posé) : les onglets « Mein Zwilling / Planspiel » flottaient par-dessus
 *  la ligne d'heure et « Karte / Liste », venues après eux. Ils reprennent leur rangée ; l'en-tête de la ville ne leur garde plus de place. */
export const REITER_1222_ID = "ps1215-reiter-1222";
export const REITER_1222_CSS = `${T}>.seg2{position:relative;top:auto;left:auto;margin:.5rem .5rem .375rem!important;width:max-content;max-width:calc(100% - 1rem)}
${T} .pl.pl-in-app{--pl-reiter:0rem!important}`;

/** Clé AN : pose la feuille de la porte (une fois) et rend true ; clé AUS : ne touche à rien et rend false. */
export function designVorab({ an = designAn, dok = typeof document !== "undefined" ? document : null } = {}) {
  let aktiv = false;
  try { aktiv = an() === true; } catch { aktiv = false; }
  if (!aktiv || !dok || !dok.head) return false;
  if (!dok.getElementById(DESIGN_STIL_ID)) {
    const s = dok.createElement("style");
    s.id = DESIGN_STIL_ID; s.setAttribute("data-design", "premium"); s.textContent = DESIGN_CSS;
    dok.head.appendChild(s);
  }
  if (innenModellAn() && !dok.getElementById(REITER_1222_ID)) { const s = dok.createElement("style"); s.id = REITER_1222_ID; s.textContent = REITER_1222_CSS; dok.head.appendChild(s); }
  return true;
}
