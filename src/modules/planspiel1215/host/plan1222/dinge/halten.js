// PLANSPIEL · PLAN 1222 · DINGE — le dernier graphe de chaque ville, pour ce qui dessine sans attendre (register.js `modell`). FEUILLE.
const LETZTER = new WeakMap();
export const dingeMerken = (app, graph) => { if (app && typeof app === "object" && graph) LETZTER.set(app, graph); return graph; };
export const dingeJetzt = (app) => (app && typeof app === "object" && LETZTER.get(app)) || null;
