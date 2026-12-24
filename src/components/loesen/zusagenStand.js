// 25.12.2026 · DER ZWILLING LÖST — die Personen ohne Zusage, so wie « Unbestätigt » sie gerade zählt (bestaetigung/hooks.js#useUnbestaetigt). Nur im Speicher, je Woche ; keine Lesung.
const JE = new Map();
/** `x` : { zeilen, badge } ; null : nicht (mehr) gelesen. */
export function zusagenMelden(tag, x) { if (!tag) return; if (x) JE.set(tag, x); else JE.delete(tag); }
export const zusagenStand = (tag) => JE.get(tag) || null;
