// JOSAN UND ZWILLING, EIN KOPF (S7-EINS, 23.12.2026) — la clé : josan:zwilling_eins_1223, livrée AUS (exactement « an »). PUR.
import { schalterAn } from "../../../lib/schalterKarte.js";
export const ZWILLING_EINS_SCHALTER = "josan:zwilling_eins_1223";
/** AUS, illisible ou pas encore lue : l'écran d'hier. */
export function zwillingEinsAn(an = schalterAn) { try { return an(ZWILLING_EINS_SCHALTER) === true; } catch { return false; } }
