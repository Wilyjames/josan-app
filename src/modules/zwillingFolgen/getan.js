// 25.12.2026 · ZWILLING-SMART-2 — CE QU'UN APPUI A FAIT, par demande : la demande change de liste quand elle est tranchée, sa réponse (et son « Rückgängig ») la suit. En mémoire seulement.
const GETAN = new Map(), HOERER = new Set();
/** @param x { text, erg?, art?, zurueck? } ; null : oublié */
export const merken = (id, x) => { if (x) GETAN.set(id, x); else GETAN.delete(id); for (const f of HOERER) f(); };
export const getanVon = (id) => GETAN.get(id);
/** Toutes les réponses d'une sorte, la plus neuve d'abord. → [[id, x]] */
export const getanArt = (art) => [...GETAN].filter(([, x]) => x.art === art).reverse();
export const beiGetan = (f) => { HOERER.add(f); return () => { HOERER.delete(f); }; };
export const _getanVergessen = () => { GETAN.clear(); };
