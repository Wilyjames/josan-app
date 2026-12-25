// TEAM IN DER STADT (JUMEAU-2, 25.12.2026 ; Ordre des Chefs : « Team dans le Zwilling »). Clé livrée AUS ; éteinte : rien n'est chargé, demandé ni montré.
import { schalterAn } from "../../../lib/schalterKarte.js";
export const TEAM_STADT_SCHALTER = "zwilling:team_1225";
export function teamStadtAn(an = schalterAn) { try { return an(TEAM_STADT_SCHALTER) === true; } catch { return false; } }
