// Z1 · lot F2B (13.12.2026) — la porte des SCÈNES et des bancs pour les onglets Glieder / Vergleich (ReglerF2b.jsx) :
// la lecture de la cinquième boucle et les lectures du simulateur commun (Stammdaten, Verlauf, modèles du Netz).
// null : la vraie lecture. Rien d'autre.
let LERNEN = null;
let ZUSATZ = null;
export function f2bSzeneSetzen({ lernen = null, zusatz = null } = {}) { LERNEN = typeof lernen === "function" ? lernen : null; ZUSATZ = zusatz && typeof zusatz === "object" ? zusatz : null; }
export const f2bLernenLeser = () => LERNEN;
export const f2bZusatz = () => ZUSATZ;
