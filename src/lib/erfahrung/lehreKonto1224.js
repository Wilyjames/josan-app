// WEM EINE LEHRE GEHÖRT — aus lehrenEigen1224.js herausgelöst (24.12.2026), PUR und ohne Import: der Worker der drei Pläne liest es, ohne die Datenbank mitzuziehen.
/** Le compte de la session (l'uuid de la connexion), ou null. */
export const meinKonto = () => { try { const s = globalThis.window && window.storage, k = s && typeof s.kontoId === "function" ? s.kontoId() : null; return typeof k === "string" && k ? k : null; } catch { return null; } };
/** Im Worker gibt es keine Anmeldung: die Seite schreibt `eigen` vorher an jede Lehre (lehrenMarkiert). */
export const lehreMeine = (l) => !!l && (typeof l.eigen === "boolean" ? l.eigen : !!(l.autorKonto && l.autorKonto === meinKonto()));
export const lehrenMarkiert = (lehren) => (Array.isArray(lehren) ? lehren.map((l) => (l ? { ...l, eigen: lehreMeine(l) } : l)) : lehren);
