// ZWILLING NEU · « MEIN DIGITALER ZWILLING », CALME (ordre du Chef, 24.12.2026, 14:32 ; ZWILLING-RUHE-1224.md) — clé zwilling:ruhe_1224, livrée AUS.
// À l'ouverture : les trois premières choses à faire, ce qui attend un Ja, ce que le Zwilling a fait. Tout le reste est fermé, à deux touches au plus ; rien ne part.
import { ruheAn } from "../../planspielFassung/direkt/ruheSchalter.js";

export const VORN_RUHE = 3;
export { ruheAn };
/** Ce qui reste devant : son propre travail d'abord, trois au plus. Le reste de la liste : « Alle zeigen ». */
export const vornRuhe = (l) => (Array.isArray(l) ? l : []).filter((e) => e && e.meins !== false).slice(0, VORN_RUHE);
/** Ce qu'on ne fait que voir : sa propre ligne fermée. */
export const sichtRuhe = (l) => (Array.isArray(l) ? l : []).filter((e) => e && e.meins === false);
