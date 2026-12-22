// PLANSPIEL 1222 (compte 4, V1 ch. 6) — le pied « Was Josan hier tut » : la rue des modules d'un lieu (host/plan1222/ville-module/).
// Aucun module inscrit (toutes les clés AUS) → passt rend null, rien n'est chargé. `rang` : cette section vient après celles du lieu.
import { moduleFuer } from "../plan1222/ville-module/lauf.js";
export const rang = 90;
export const passt = (id) => (moduleFuer(id == null ? "" : String(id).trim()).length ? { ort: String(id).trim() } : null);
export const an = () => true;
export const laden = () => import("../plan1222/ville-module/Strasse.jsx").then((m) => m.ModulStrassen);
export const dazu = (app) => ({ app });
