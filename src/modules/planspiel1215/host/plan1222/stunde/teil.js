// PLANSPIEL 1222 · STUNDE — l'état commun pour le registre : k.stand = app.stunde (forme : _vertrag.js). `stadt` : posé dès que la ville a ses
//  données, puis repeint une fois : gares et fiches le lisent par PL.appStunde (docs/planspiel-1215/plan).
import { neuMalen } from "../../neuMalen.js";
import { stundeAnlegen } from "./anschluss.js";
export default { id: "stunde", stand: (app) => stundeAnlegen(app).stunde || null, stadt: (app) => { if (stundeAnlegen(app).stunde) neuMalen(); } };
