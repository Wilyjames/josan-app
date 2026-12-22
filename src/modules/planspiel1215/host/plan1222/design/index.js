// PLANSPIEL · PLAN 1222 · DESIGN — la porte du morceau. Ville et HTML : `import * as D from "../design/index.js"` puis D.blatt(…).
// React : import { Blatt, Knopf, … } from "../design/Bauteile.jsx" (à part, pour ne pas tirer React dans les modèles purs).
export * from "./jetons.js";
export * from "./html.js";
export { designSetzen, plan1222An, PLAN_1222_SCHALTER, PLAN_DESIGN_CSS, STIL_ID } from "./stil.js";
