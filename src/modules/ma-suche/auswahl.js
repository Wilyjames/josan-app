// L'option active de la feuille de recherche : toujours DANS la liste (0 quand
// elle est vide) — « ↓ » tapé avant l'arrivée des résultats ne laisse pas −1.
export const aktivIndex = (i, n) => Math.max(0, Math.min(Number(i) || 0, n - 1));
export const schritt = (i, d, n) => aktivIndex(i + d, n);
