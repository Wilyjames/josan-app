// WILY HÖRT UND SPRICHT IN DER STADT (FONCTIONS-2, 25.12.2026) — la clé zwilling:stadt_stimme_1225, livrée AUS (exactement « an »). Fiche : docs/schalter/zwilling-stadt-stimme-1225.md.
import { schalterAn } from "../../../lib/schalterKarte.js";
import { geraetVerfuegbar } from "../../../lib/stimme/erlaubnis1225.js";
export const STADT_STIMME_SCHALTER = "zwilling:stadt_stimme_1225";
export function stadtStimmeAn(an = schalterAn) { try { return an(STADT_STIMME_SCHALTER) === true; } catch { return false; } }
/** Dieser Browser trägt den Motor auf dem Gerät. */
export function stadtOhrDa(w = typeof window === "undefined" ? null : window) { try { return geraetVerfuegbar(w) === true; } catch { return false; } }
