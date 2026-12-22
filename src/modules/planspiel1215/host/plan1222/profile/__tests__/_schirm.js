// PLANSPIEL · PLAN 1222 · profile/ — écrans inventés pour les bancs.
import { BEFUND_DOMAENEN } from "../../motor/befunde.js";
/** Des écrans lus en entier et sans constat (inventés) ; `je` : ce qui change. */
export const ruhig = (je = {}) => ({ je: { ...Object.fromEntries(BEFUND_DOMAENEN.map((d) => [d, { objekte: [], nichtGelesen: [] }])), ...je }, schichten: [], zeit: "2026-12-22T05:00:00Z" });
