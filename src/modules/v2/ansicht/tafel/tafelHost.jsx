// ============================================================
//  V2 · ÉCRANS · tafel/tafelHost.jsx (C2-ECRAN-TAFEL, lot 24, 19.12.2026) — le relais du tableau de bord (concept 6.4 + 6.2)
//  sous la Lage (V2LageKopf.jsx : ligne du retour complétée, import sur une ligne existante, aucune ligne ajoutée).
//  Clé AUS (concept:v2_ecran_tafel_1219 ou concept:v2_chiffres_1219 ≠ « an ») : `tafelDazu(el)` rend `el` LUI-MÊME (même
//  objet) et l'écran n'est même pas chargé (import à la demande) → app identique à l'octet.
// ============================================================
import { appFaul as faul } from "../../kern/appFaul.js";   /* A61 : FaulerBildschirm par la porte (kern/appTor.js), sans chaîne vers la paie */
import { tafelAn } from "./schalter.js";

const Bildschirm = faul(() => import("./V2Tafel.jsx").then((m) => ({ default: m.V2Tafel })), { still: true });

/** Clé AUS : l'élément de l'hôte tel quel. AN : l'élément, puis le tableau de bord en dessous. */
export function tafelDazu(el) {
  if (!tafelAn()) return el;
  return <>{el}<Bildschirm /></>;
}
