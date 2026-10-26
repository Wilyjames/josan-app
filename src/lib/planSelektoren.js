// ============================================================
//  26.10.2026 · W2 P21 — UN CALCUL GLOBAL PAR VERSION DES DONNÉES.
//
//  PlanEdit refaisait, à CHAQUE rendu local (une frappe, un Kasten ouvert,
//  un survol), deux balayages de TOUT l'historique : les heures du mois par
//  personne (`allEinsaetze(data)`) et les repos trop courts
//  (`ruheVerstoesse(data)`). Ces deux valeurs ne dépendent que de `data` (et
//  du lundi affiché) ; or `data` est un objet IMMUABLE de la maison — chaque
//  `setData` en pose un neuf. On les garde donc PAR OBJET `data` (WeakMap :
//  l'ancienne version part avec son objet), et un rendu local les relit.
//  Pas un hook : le calcul vit après un `return` anticipé de l'écran, là où
//  React n'admet pas de `useMemo`.
// ============================================================
const proVersion = new WeakMap();

/** `fn()` une fois par (objet `basis`, `schluessel`). Sans objet : calcule. */
export function gemerkt(basis, schluessel, fn) {
  if (!basis || typeof basis !== "object") return fn();
  let c = proVersion.get(basis);
  if (!c) { c = new Map(); proVersion.set(basis, c); }
  if (!c.has(schluessel)) c.set(schluessel, fn());
  return c.get(schluessel);
}
