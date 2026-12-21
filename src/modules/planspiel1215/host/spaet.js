// ============================================================
//  PLANSPIEL 1215 — LE module chargé à la demande (clé AN seulement) : les données de la ville (appDaten.jsx) et les vues O6
//  (vues/VuesInnen.jsx). UN seul point d'import() pour les deux : sinon le découpage de l'app (scripts/lib/chunk-plan.mjs)
//  verrait les lecteurs partagés par deux morceaux et les hisserait dans « geteilt », chargé par tous, clé AUS comprise.
// ============================================================
import { appDatenLaden as datenLadenRoh } from "./appDaten.jsx"; import { wennSimAnlegen } from "./wennSimulation1221.js"; const datenLaden0 = (app, ...r) => datenLadenRoh(wennSimAnlegen(app), ...r);   /* WENN-SIMULATION 21.12 (planspiel:wenn_simulation_1221 ; AUS : wennSimAnlegen rend app tel quel) */ import { flussAnlegen } from "./fluss1221.js"; export { quellenLesen, schritteAusLesen } from "./appDaten.jsx"; export const appDatenLaden = (app, ...r) => datenLaden0(flussAnlegen(app), ...r);   // FLUX 21.12 (Chef) : les flux réels de la ville, posés sur PL_APP par un accesseur NON énumérable avant chaque lecture (host/fluss1221.js)
export { PlanspielAusnahmen, PlanspielEinstellen } from "./vues/VuesInnen.jsx"; export { quellenVorziehen } from "./quellen.js";   // VITESSE 4 (perf:planspiel_vorladen_1219 ; AUS : jamais appelée)
