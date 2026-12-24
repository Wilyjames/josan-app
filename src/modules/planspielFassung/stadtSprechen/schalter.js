// MIT DER STADT SPRECHEN (T1, ZWILLING-SMART-1, 24.12.2026) — la clé : zwilling:stadt_sprechen_1224, livrée AUS (exactement « an »). PUR.
import { schalterAn } from "../../../lib/schalterKarte.js";
export const STADT_SPRECHEN_SCHALTER = "zwilling:stadt_sprechen_1224";
/** AUS, illisible ou pas encore lue : Josan et la ville d'hier, exactement. */
export function stadtSprechenAn(an = schalterAn) { try { return an(STADT_SPRECHEN_SCHALTER) === true; } catch { return false; } }
