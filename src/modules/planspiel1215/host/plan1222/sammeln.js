// PLANSPIEL 1222 — l'état commun des morceaux, sans les importer (A1, 24.12.2026 : register → ablaeufe/teil → stadt → register était un cercle).
// register.js annonce sa liste au chargement ; les morceaux ne sont chargés que par lui, la liste est donc là avant le premier appel.
let GEMELDET = [];
export const teileMelden = (teile) => { GEMELDET = teile; };

const LETZTER = new WeakMap();
/** L'état commun : la fusion des `stand(app)` ; null tant que personne n'a rien rendu. */
export function standSammeln(app, teile = GEMELDET) {
  let stand = null;
  for (const t of teile) {
    if (typeof t.stand !== "function") continue;
    try { const s = t.stand(app); if (s && typeof s === "object") stand = { ...(stand || {}), ...s }; } catch (e) { console.error(e); }
  }
  if (!stand || !app || typeof app !== "object") return stand;
  // le même contenu → le même objet : qui garde son calcul par état (profile/quellen1222.js) le reconnaît, la ville ne refait plus la semaine à chaque étiquette
  const v = LETZTER.get(app), n = Object.keys(stand);
  if (v && Object.keys(v).length === n.length && n.every((k) => k in v && Object.is(v[k], stand[k]))) return v;
  LETZTER.set(app, stand);
  return stand;
}
