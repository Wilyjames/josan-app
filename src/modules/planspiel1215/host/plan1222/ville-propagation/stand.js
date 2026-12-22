// PLANSPIEL 1222 · VILLE-PROPAGATION — ce que d'autres paquets peuvent LIRE de l'état des incidents (une seule lecture pour toute la ville). PUR.
// { stand: undefined (lecture en cours) | null (pas lu) | { vorgaenge }, fakten, fehlt } ; null = le paquet est éteint.
let WERT = null; const HOERER = new Set();
export const folgenStand = () => WERT;
export function folgenMelden(w) { WERT = w; for (const f of [...HOERER]) { try { f(); } catch (e) { console.error(e); } } }
export const folgenAbonnieren = (f) => { HOERER.add(f); return () => HOERER.delete(f); };
