// I160e (C2, 19.12.2026) · R09 — la clé fix:v2_fahrer_echt_1219 (AUS par défaut ; seule la valeur "an" allume).
//  Lue par echt.js (lauf) et zusatz.js (relais) ; la règle elle-même est dans fahrerEcht1219.js (pur).
import { schalterAn } from "../../../lib/schalterKarte.js";

export const FAHRER_ECHT = "fix:v2_fahrer_echt_1219";
export const fahrerEchtAn = () => { try { return schalterAn(FAHRER_ECHT) === true; } catch { return false; } };
