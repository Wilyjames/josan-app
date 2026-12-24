// ZWILLING NEU · « MEIN DIGITALER ZWILLING », CALME (ordre du Chef, 24.12.2026, 14:32 ; ZWILLING-RUHE-1224.md) — clé zwilling:ruhe_1224, livrée AUS.
// À l'ouverture : les trois premières choses à faire, ce qui attend un Ja, ce que le Zwilling a fait. Tout le reste est fermé, à deux touches au plus ; rien ne part.
import { ruheAn } from "../../planspielFassung/direkt/ruheSchalter.js";
import { stufeVon } from "./lage.js";

export const VORN_RUHE = 3;
export { ruheAn };
/** Ce qui reste devant : son propre travail d'abord, trois au plus. Le reste de la liste : « Alle zeigen ». */
const eigen = (l) => (Array.isArray(l) ? l : []).filter((e) => e && e.meins !== false);
/** JUMEAU-2 (24.12.2026, vu en production : « Niemand eingeteilt · heute » restait caché dans « Eilig bei anderen ») — les trois choses qui arrivent EN PREMIER,
 *  son propre travail ET ce qui presse chez un autre et que personne n'a pris : ce qui se passe aujourd'hui, puis ce qui est en retard ou pour demain, puis la semaine, puis le reste.
 *  À rang égal : le jour le plus proche, puis son propre travail. Une chose d'un autre porte `beiAnderen` : l'écran dit chez qui. Sans `heute` ni `eilig` : comme avant. */
const stufe = (e, heute) => (e.tag === heute || (e.lage && e.lage.jetzt) ? 0 : ({ jetzt: 1, heute: 1, woche: 2, spaeter: 3 })[stufeVon(e, heute)]);
export function vornRuhe(l, eilig = null, heute = null) {
  const mein = eigen(l), fremd = heute ? (Array.isArray(eilig) ? eilig : []).filter((e) => e && !mein.some((m) => m.id === e.id)).map((e) => ({ ...e, beiAnderen: true })) : [];
  if (!fremd.length) return mein.slice(0, VORN_RUHE);
  return [...mein, ...fremd].map((e, i) => ({ e, i, s: stufe(e, heute) })).sort((a, b) => a.s - b.s || String(a.e.tag || "9").localeCompare(String(b.e.tag || "9")) || a.i - b.i).slice(0, VORN_RUHE).map((x) => x.e);
}
/** Ce qu'on ne fait que voir : sa propre ligne fermée. */
export const sichtRuhe = (l) => (Array.isArray(l) ? l : []).filter((e) => e && e.meins === false);
