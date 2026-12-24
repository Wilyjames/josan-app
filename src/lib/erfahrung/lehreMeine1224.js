// A1 (24.12.2026), séparé par ZWILLING-SMART-4 — « cette leçon est à moi ? », sans aucune dépendance : le Worker des trois plans le lit, et `verlauf.js` y tirerait l'app entière.
/** Le compte de la session (l'uuid de la connexion), ou null. */
export const meinKonto = () => { try { const s = globalThis.window && window.storage, k = s && typeof s.kontoId === "function" ? s.kontoId() : null; return typeof k === "string" && k ? k : null; } catch { return null; } };
/** Est-ce ma leçon ? Un Worker n'a pas de session : la page y met `meine` avant d'envoyer (zielPlan1224/hintergrund.js). */
export const lehreMeine = (l) => !!(l && (l.meine === true || (l.autorKonto && l.autorKonto === meinKonto())));
