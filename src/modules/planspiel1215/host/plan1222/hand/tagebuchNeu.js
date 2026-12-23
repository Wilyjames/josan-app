// PLAN 1222 · HAND — « le journal a une ligne de plus » : HandTagebuch.jsx écoute, les gestes sonnent.
const HOERER = new Set();
/** Le journal ouvert s'inscrit ; rend la désinscription. */
export const beiTagebuch = (f) => { HOERER.add(f); return () => { HOERER.delete(f); }; };
/** Après un geste : le journal ouvert se relit, la ville aussi (stadtNeu.js). `arten` : ce qui a été fait ; absent = inconnu, tout est relu. */
export const tagebuchNeu = (arten = null) => { for (const f of [...HOERER]) f(arten); };
