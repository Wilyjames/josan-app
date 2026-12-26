// WILY HÖRT UND SPRICHT IN DER STADT (FONCTIONS-2, 25.12.2026) — la clé zwilling:stadt_stimme_1225, livrée AUS (exactement « an »). Fiche : docs/schalter/zwilling-stadt-stimme-1225.md.
import { schalterAn } from "../../../lib/schalterKarte.js";
import { geraetVerfuegbar, tonVerfuegbar } from "../../../lib/stimme/erlaubnis1225.js";
import { SMART_SCHALTER, smartSchalterAn } from "../../smart/schalter.js";
export const STADT_STIMME_SCHALTER = "zwilling:stadt_stimme_1225";
export function stadtStimmeAn(an = schalterAn) { try { return an(STADT_STIMME_SCHALTER) === true; } catch { return false; } }
const fenster = () => (typeof window === "undefined" ? null : window);
/** Ein iPhone vor iOS 16.4 trägt den Motor nicht, aber es kann aufnehmen : dann hört der Server allein (wie `nurServerOhr` bei Wily, stimmeGeraet.js ; hier ohne dessen Gewicht). */
export function stadtNurServer(w = fenster(), an = schalterAn) { try { return !!w && geraetVerfuegbar(w) !== true && tonVerfuegbar(w) && an("josan:stimme_geraet_1224") === true && an("josan:ohr_server_1225") === true && !smartSchalterAn(SMART_SCHALTER.KEIN_MODELL); } catch { return false; } }
/** Dieser Browser trägt den Motor auf dem Gerät, oder der Server hört allein. */
export function stadtOhrDa(w = fenster()) { try { return geraetVerfuegbar(w) === true || stadtNurServer(w); } catch { return false; } }
