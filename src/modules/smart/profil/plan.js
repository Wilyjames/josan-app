// S3-PROFILE (23.12.2026) — les lecteurs du plan que les calculs du jour empruntent, en un endroit.
export { weekEinsaetzeGemerkt as weekEinsaetze } from "../../../lib/weekEinsaetzeCache.js";
export { geplanteSchicht, ruheVerstoesse, niemandVorOrt } from "../../../lib/woche.js";
/** L'état de la Durchführung a-t-il été lu ? (objet, même vide) */
export const DURCHFUEHRUNG_LESBAR = (s) => !!s && typeof s === "object" && !Array.isArray(s);
