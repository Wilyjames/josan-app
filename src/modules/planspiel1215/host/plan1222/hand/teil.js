// PLANSPIEL 1222 · hand/ (C2-UEBERNEHMEN) — « Übernehmen » : les gestes de l'objet choisi (fiche) et le journal des décisions (unten).
//  In der Stadt : das Tagebuch steht in « Gedächtnis » und « Dossier » (host/pied1221/handTagebuch.js) ; `stadt` gibt der Hand nur die Messung der Minute.
import { lazy } from "react";
import { messungQuelle } from "./tagebuch.js";

export default { id: "hand", stadt: (app) => { messungQuelle(() => app.stunde || null); }, plaetze: { fiche: lazy(() => import("./HandFiche.jsx")), unten: lazy(() => import("./HandTagebuch.jsx")) } };
