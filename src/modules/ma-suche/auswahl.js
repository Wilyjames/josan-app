// L'option active de la feuille de recherche : toujours DANS la liste (0 quand
// elle est vide) — « ↓ » tapé avant l'arrivée des résultats ne laisse pas −1.
export const aktivIndex = (i, n) => Math.max(0, Math.min(Number(i) || 0, n - 1));
export const schritt = (i, d, n) => aktivIndex(i + d, n);
// rev-suche 5 : l'option active reste à l'écran quand on la déplace au clavier (comme ModulSuche.jsx:63-67).
export const zeigen = (doc, i) => { const el = doc && doc.getElementById ? doc.getElementById("mas-opt-" + i) : null; if (el && el.scrollIntoView) el.scrollIntoView({ block: "nearest" }); return el || null; };
