// ============================================================
//  Z1 / F5b · Fähigkeit 9 « Handeln » (13.12.2026) — LE RELAIS DE L'ÉCRAN DU MODULE VERS LA BANDE.
//  Une action de bande rejoue LA fonction que le clic du module appelle, AVEC LES MÊMES ENTRÉES que ce clic. Ces entrées
//  (le dossier ouvert, son document, le texte préparé…) vivent dans l'écran du module, pas dans le fait de la bande.
//  L'écran inscrit donc ici, pour une règle, un « résolveur » : fait → entrées du clic, ou null (pas ce cas, pas le droit,
//  pas de document : alors rien ne part, l'action reste un clic). Écran fermé : aucun résolveur, rien ne part.
//  Pur : aucun React, aucun réseau. Les abonnés (la bande) sont prévenus quand un résolveur arrive ou part.
// ============================================================

const resolver = new Map();
const hoerer = new Set();
let stand = 0;

const schluessel = (view, regel) => `${String(view || "")}|${String(regel || "")}`;
const melden = () => { stand += 1; for (const h of [...hoerer]) { try { h(); } catch { /* un abonné ne casse pas les autres */ } } };

/** L'écran inscrit son résolveur ; rend la fonction qui le retire (pour useEffect). */
export function bandKontextSetzen(view, regel, fn) {
  if (typeof fn !== "function") return () => {};
  const k = schluessel(view, regel);
  resolver.set(k, fn);
  melden();
  return () => { if (resolver.get(k) === fn) { resolver.delete(k); melden(); } };
}

/** Les entrées du clic pour ce fait, ou null. Un résolveur qui lève vaut null. */
export function bandKontextHolen(view, regel, fakt) {
  const fn = resolver.get(schluessel(view, regel));
  if (!fn || !fakt) return null;
  try { return fn(fakt) || null; } catch { return null; }
}

export function bandKontextAbonnieren(h) {
  if (typeof h !== "function") return () => {};
  hoerer.add(h);
  return () => { hoerer.delete(h); };
}

export const bandKontextStand = () => stand;

/** Bancs seulement. */
export function _bandKontextLeeren() { resolver.clear(); melden(); }
