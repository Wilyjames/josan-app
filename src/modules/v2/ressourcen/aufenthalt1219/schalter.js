// I166e (C2, 19.12.2026) · H2 / R07 — la clé fix:v2_aufenthalt_grenze_1219 (AUS par défaut ; seule la valeur "an" allume).
//  Lue par anschluss/echt.js (lauf, patch C1 besoins/I166e/aufenthalt/01) ; la règle est dans aufenthaltGrenze.js (pur).
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const AUFENTHALT_GRENZE = "fix:v2_aufenthalt_grenze_1219";
export const aufenthaltGrenzeAn = () => { try { return schalterAn(AUFENTHALT_GRENZE) === true; } catch { return false; } };
