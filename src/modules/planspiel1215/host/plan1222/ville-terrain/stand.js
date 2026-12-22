// PLANSPIEL 1222 · ville-terrain (K8) — l'état commun de la carte et des fiches : ce qui est lu, la personne choisie. En mémoire seulement
// (jamais gardé sur l'appareil : un nom ne reste pas), vidé quand la page se ferme.
let S = Object.freeze({ k: null, q: null, profil: null, person: null, zeigt: null, laedt: false });
const H = new Set();
export const stand = () => S;
export function setzen(neu) { S = Object.freeze({ ...S, ...neu }); H.forEach((f) => { try { f(); } catch (e) { console.error(e); } }); }
export const abonnieren = (f) => { H.add(f); return () => { H.delete(f); }; };
