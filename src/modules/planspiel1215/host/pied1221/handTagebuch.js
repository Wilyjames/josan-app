// C2-UEBERNEHMEN · 22.12.2026 — le pied des lieux « Gedächtnis » et « Dossier » : das Tagebuch der Entscheidungen (plan1222/hand/HandTagebuch.jsx).
// Entscheidung → gemachte Schritte → gemessene Wirkung. Clé planspiel:plan_konzept_1222. Lecture seule.
import { handAn } from "../plan1222/hand/fenster.js";
const ORTE = Object.freeze(["org.gedaechtnis", "konzept.entscheidung"]);
export const rang = 5;
export const passt = (id) => (ORTE.includes(String(id == null ? "" : id).trim()) ? { offen: true } : null);
export const an = (k) => (k ? handAn(k) : handAn());
export const laden = () => import("../plan1222/hand/HandTagebuch.jsx").then((m) => m.default);
/** La mesure de la minute (stunde/) pour l'effet ; absente : « nicht gelesen ». */
export const dazu = (app) => ({ k: { stand: (app && app.stunde) || null } });
