// CONCEPT 1 N° 6 (25.12.2026, FONCTIONS-1) — die Vorschläge « eine Frist öffnet ihre Kette », so wie die Lage dieser Sitzung sie zuletzt gerechnet hat (lib/smart/lage.js).
// Der Zwilling liest sie hier, ohne die vier Quellen noch einmal zu lesen (vernetzung/wirkung/alleTueren1225.js). null : noch nicht gerechnet, oder keine Quelle gelesen. Nichts verlässt die Sitzung.
let STAND = null, SEIT = 0;
export function fristKettenMerken(l) { STAND = Array.isArray(l) ? l : null; if (!STAND) SEIT = 0; else if (!SEIT) SEIT = Date.now(); return l; }
export const fristKettenJetzt = () => STAND;
/** Nach dem Öffnen kommen die Quellen nacheinander an (Dokumente, Pflichtnachweise, Fuhrpark, Material) : erst nach fünf Minuten sagt ein FEHLENDER Eintrag, dass die Frist weg ist. */
export const fristKettenVollstaendig = () => STAND !== null && Date.now() - SEIT > 300000;
