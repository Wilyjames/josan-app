// PLAN 1222 · HAND — « le journal a une ligne de plus » : HandTagebuch.jsx écoute, les gestes sonnent.
const HOERER = new Set();
/** Le journal ouvert s'inscrit ; rend la désinscription. */
export const beiTagebuch = (f) => { HOERER.add(f); return () => { HOERER.delete(f); }; };
/** Après un geste : le journal ouvert se relit. */
export const tagebuchNeu = () => { for (const f of [...HOERER]) f(); };
