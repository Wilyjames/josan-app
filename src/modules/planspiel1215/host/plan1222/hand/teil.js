// PLANSPIEL 1222 · hand/ (C2-UEBERNEHMEN) — « Übernehmen » : les gestes de l'objet choisi (fiche) et le journal des décisions (unten).
//  In der Stadt : das Tagebuch steht in « Gedächtnis » und « Dossier » (host/pied1221/handTagebuch.js) ; `stadt` gibt der Hand die Messung der Minute
//  und lässt die Stadt nach jedem Handgriff sofort neu lesen (stadtNeu.js).
import { faul } from "../../../../../components/FaulerBildschirm.jsx";
import { messungQuelle } from "./tagebuch.js";
import { stadtNeuAnlegen } from "./stadtNeu.js";

export default { id: "hand", stadt: (app) => { messungQuelle(() => app.stunde || null); stadtNeuAnlegen(app); }, plaetze: { fiche: faul(() => import("./HandFiche.jsx"), { still: true }), unten: faul(() => import("./HandTagebuch.jsx"), { still: true }) } };
