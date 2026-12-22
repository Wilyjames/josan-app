// PLAN 1222 · FRAGEN — ce que la fiche a d'ouvert (« Warum? », « Faden »), en mémoire de l'onglet seulement. Un autre point
// choisi repart fermé. La scène le lit par modell(k) : la chaîne des causes n'est tracée que si on l'a demandée.
let merk = { wahl: null, warum: false, faden: false };
export const lesen = (wahl) => (merk.wahl === wahl ? merk : { wahl, warum: false, faden: false });
export const setzen = (wahl, teil) => { merk = { ...lesen(wahl), ...teil }; return merk; };
