// PLANSPIEL 1222 · STUNDE — l'état commun pour le registre : k.stand = app.stunde (forme : _vertrag.js). Aucun dessin ici.
import { stundeAnlegen } from "./anschluss.js";
export default { id: "stunde", stand: (app) => stundeAnlegen(app).stunde || null };
