// CONCEPT 1 N° 6 (25.12.2026, FONCTIONS-1) — die Vorschläge « eine Frist öffnet ihre Kette », so wie die Lage dieser Sitzung sie zuletzt gerechnet hat (lib/smart/lage.js).
// Der Zwilling liest sie hier, ohne die vier Quellen noch einmal zu lesen (vernetzung/wirkung/alleTueren1225.js). null : noch nicht gerechnet, oder keine Quelle gelesen. Nichts verlässt die Sitzung.
let STAND = null;
export function fristKettenMerken(l) { STAND = Array.isArray(l) ? l : null; return l; }
export const fristKettenJetzt = () => STAND;
