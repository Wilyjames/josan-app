// 09.11.2026 · LAUF 4, FUHRPARK-SUCHE — la clef d'un envoi (idiome `ereignisSpeichern`, Lot 11),
// hors du corps du composant : la règle de pureté de React (ESLint react-hooks/purity) ne
// voit plus `Math.random`/`Date.now` dans le rendu de ZuordnungKarte. Même forme qu'avant.
export const rufSchluessel = () => "r-" + Math.random().toString(36).slice(2, 12) + "-" + Date.now().toString(36);
