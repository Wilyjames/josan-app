//  V2 · ÉCRANS · ressourcen/nachweisHost.jsx (C2-RESSOURCES, 19.12.2026) — relais du Machbarkeitsnachweis (7.9) sous V2Krise.jsx.
//  Clé concept:v2_ressourcen_1219 AUS (≠ « an ») : nachweisDazu(el) rend `el` LUI-MÊME, écran non chargé (faul) → octet.
//  C3 20.12 (RESTE-CONCEPT l.270) : belegDazu, même règle, clé concept:v2_beleg_stand_1220. Fiches : docs/schalter/concept-v2-*.
import { appFaul as faul } from "../../kern/appFaul.js";   /* A61 : FaulerBildschirm par la porte (kern/appTor.js), sans chaîne vers la paie */
import { schalterAn } from "../../../../lib/schalterKarte.js";
export const V2_RESSOURCEN_1219 = "concept:v2_ressourcen_1219";
export const nachweisAn = () => { try { return schalterAn(V2_RESSOURCEN_1219) === true; } catch { return false; } };
const Bildschirm = faul(() => import("./V2Nachweis.jsx").then((m) => ({ default: m.V2Nachweis })), { still: true });
/** Clé AUS : l'élément de l'hôte tel quel. AN : l'élément, puis le justificatif en dessous. */
export function nachweisDazu(el) {
  if (!nachweisAn()) return el;
  return <>{el}<Bildschirm /></>;
}
export const V2_BELEG_STAND_1220 = "concept:v2_beleg_stand_1220";
export const belegAn = () => { try { return schalterAn(V2_BELEG_STAND_1220) === true; } catch { return false; } };
const BelegBild = faul(() => import("./V2BelegStand.jsx").then((m) => ({ default: m.V2BelegStand })), { still: true });
export function belegDazu(el) {
  if (!belegAn()) return el;
  return <>{el}<BelegBild /></>;
}
