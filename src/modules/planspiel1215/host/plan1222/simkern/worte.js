// PLANSPIEL · PLAN 1222 · SIMKERN — les dates et les heures en mots (TT.MM.JJJJ ; PUR).
import { berlinTeile, stundenText } from "../../../../v2/kern/zeit.js";
const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
/** « Mo 14.12.2026, 22:00–06:00 Uhr » */
export function segmentWort(s) {
  const a = berlinTeile(s.von), b = berlinTeile(s.bis), [y, m, d] = a.tag.split("-");
  return `${WT[new Date(Date.UTC(+y, +m - 1, +d)).getUTCDay()]} ${d}.${m}.${y}, ${a.uhr}–${b.uhr} Uhr`;
}
/** Une phrase finie par une durée (« … 45 Std. ») ne prend pas un deuxième point. */
export const satzRein = (t) => t.replace(/([^.])\.\.(?=\s|$)/g, "$1.");
export { stundenText };
