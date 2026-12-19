// ============================================================
//  V2 · ÉCRANS · fristen/fristenHost.jsx (C2-FRISTEN-FRAGIL, 19.12.2026) — le relais de « Fristen und Fragilität »
//  (concept 8.3, 8.4) sous l'écran Krise (V2Krise.jsx : ligne du retour complétée, aucune ligne ajoutée).
//  Clé concept:v2_fristen_fragil_1219 AUS (absente, illisible, toute valeur ≠ « an ») : `fristenDazu(el)` rend `el` LUI-MÊME
//  (même objet) et l'écran n'est même pas chargé (import à la demande, faul) → app identique à l'octet.
//  Fiche : docs/schalter/concept-v2-fristen-fragil-1219.md.
// ============================================================
import { appFaul as faul } from "../../kern/appFaul.js";   // I107 : le chargeur par la porte (A61), plus d'import de FaulerBildschirm.jsx (→ roles → paie)
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_FRISTEN_FRAGIL_1219 = "concept:v2_fristen_fragil_1219";
export const fristenAn = () => { try { return schalterAn(V2_FRISTEN_FRAGIL_1219) === true; } catch { return false; } };

const Bildschirm = faul(() => import("./V2Fristen.jsx").then((m) => ({ default: m.V2Fristen })), { still: true });

/** Clé AUS : l'élément de l'hôte tel quel. AN : l'élément, puis « Fristen und Fragilität » en dessous. */
export function fristenDazu(el) {
  if (el == null || !fristenAn()) return el;   // hôte éteint (Krise AUS) : rien, même clé AN
  return <>{el}<Bildschirm /></>;
}
