// ZWILLING-LOHN 1223 (Z4) — la clé du mois de paie dans « Abläufe ». Fiche : docs/schalter/zwilling-lohn-kette-1223.md. AUS : rien n'est chargé ni montré.
import { schalterAn } from "../../../lib/schalterKarte.js";
export const LOHN_KETTE_SCHALTER = "zwilling:lohn_kette_1223";
export function lohnKetteAn() { try { return schalterAn(LOHN_KETTE_SCHALTER) === true; } catch { return false; } }
