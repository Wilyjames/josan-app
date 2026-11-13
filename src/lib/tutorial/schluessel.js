// ============================================================
//  TUTORIAL · LES DEUX CLÉS DU STOCKAGE DE L'APPAREIL (hotfix perf, 13.11).
//
//  Ce fichier n'importe RIEN, et un banc le garde ainsi
//  (`src/__tests__/hotfix-perf-index-1113.test.js`).
//  `geraete-konto.js` est chargé AVANT la connexion : s'il importait
//  `lauf.js` ou `seiten.js` pour ces deux noms, il tirerait tout le tutoriel
//  (une centaine de modules) dans le fichier d'entrée. Les deux noms vivent
//  donc ici ; `lauf.js` et `seiten.js` les reprennent et les ré-exportent.
//  Les valeurs ne changent pas : ce sont les clés déjà écrites chez les gens.
// ============================================================

export const FORTSCHRITT_KEY = "josan:tutorial:fortschritt";
export const ANGEBOTEN_SEITEN_KEY = "josan:tutorial:angeboten-seiten";
