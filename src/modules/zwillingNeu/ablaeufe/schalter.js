// ZWILLING NACH PLANSPIEL 1223 · Z4-ABLAEUFE : la clé commune (créée par Z0-SOCLE, livrée éteinte). Seul « an » allume ; carte illisible = l'écran d'hier.
import { schalterAn } from "../../../lib/schalterKarte.js";
export const NACH_PLANSPIEL_SCHALTER = "zwilling:nach_planspiel_1223";
export const nachPlanspielAn = () => { try { return schalterAn(NACH_PLANSPIEL_SCHALTER) === true; } catch { return false; } };
