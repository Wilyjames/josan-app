// ============================================================
//  PLANSPIEL · PLAN 1222 · DESIGN — la pose de la feuille (clé planspiel:plan_konzept_1222).
//  Clé absente, illisible ou ≠ "an" = AUS : rien n'est posé, et une feuille posée avant est retirée (octet identique).
//  Branchement : une ligne dans plan1222/register.js (designSetzen).
// ============================================================
import { schalterAn } from "../../../../../lib/schalterKarte.js";
import { JETONS_CSS, BAUTEILE_CSS } from "./bauteile.css.js";
import { ALTBAU_CSS } from "./altbau.css.js";

export const PLAN_1222_SCHALTER = "planspiel:plan_konzept_1222";
export const STIL_ID = "ps1215-plan1222-design";
// La ville pose « .ps1215 button{…} » (un cran au-dessus d'une classe) : nos boutons y perdaient bord et marge. La classe doublée passe devant, sans !important.
const VOR_DER_STADT = (css) => css.replace(/\.psd-(knopf|zeile)(?![\w-])/g, ".psd-$1.psd-$1");
export const PLAN_DESIGN_CSS = JETONS_CSS + VOR_DER_STADT(BAUTEILE_CSS) + ALTBAU_CSS;

export function plan1222An(an = schalterAn) {
  try { return an(PLAN_1222_SCHALTER) === true; } catch { return false; }
}

/** AN : la feuille, une fois, en dernier dans <head>. Rend true si elle est posée. */
export function designSetzen({ an = plan1222An, dok = typeof document !== "undefined" ? document : null } = {}) {
  let aktiv = false; try { aktiv = an() === true; } catch { aktiv = false; }
  if (!dok || !dok.head) return false;
  const da = dok.getElementById(STIL_ID);
  if (!aktiv) { if (da) da.remove(); return false; }
  const s = da || dok.createElement("style");
  if (!da) { s.id = STIL_ID; s.textContent = PLAN_DESIGN_CSS; }
  if (!da || da !== dok.head.lastElementChild) dok.head.appendChild(s);   // toujours après la feuille de la ville et de la finition ; déjà la dernière : ne pas y toucher (la carte passe ici pour chaque étiquette, reposer la feuille refait le style de toute la page)
  return true;
}
