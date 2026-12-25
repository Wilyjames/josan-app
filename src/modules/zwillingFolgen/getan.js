// 25.12.2026 · ZWILLING-SMART-2 — CE QU'UN APPUI A FAIT, par demande : la demande change de liste quand elle est tranchée, sa réponse (et son « Rückgängig ») la suit. En mémoire seulement.
const GETAN = new Map(), HOERER = new Set();
/** @param x { text, erg?, art?, zurueck? } ; null : oublié */
export const merken = (id, x) => { if (x) GETAN.set(id, x); else GETAN.delete(id); for (const f of HOERER) f(); };
export const getanVon = (id) => GETAN.get(id);
/** Toutes les réponses d'une sorte, la plus neuve d'abord. → [[id, x]] */
export const getanArt = (art) => [...GETAN].filter(([, x]) => x.art === art).reverse();
export const beiGetan = (f) => { HOERER.add(f); return () => { HOERER.delete(f); }; };
/** La ligne d'où l'appui est parti est encore à l'écran : elle porte la réponse elle-même, le bandeau (GetanBand.jsx) se tait. → la fonction qui la rend. */
const HIER = new Map(), zaehl = (id, n) => { HIER.set(id, (HIER.get(id) || 0) + n); for (const f of HOERER) f(); };
export const beanspruchen = (id) => { zaehl(id, 1); return () => zaehl(id, -1); };
export const fuerBand = () => getanArt("band").filter(([id]) => !(HIER.get(id) > 0));
export const _getanVergessen = () => { GETAN.clear(); };
