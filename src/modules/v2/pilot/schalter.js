// ============================================================
//  V2 · PILOT (compte 2, fenêtre C2-PILOT) — la clé de l'écran « Pilot » (concept 17.3, 17.4) : concept:v2_pilot_1219,
//  livrée AUS (absente, illisible, toute valeur ≠ « an » → l'hôte rend null, rien n'est chargé). Empfehlung : an.
//  Fiche : docs/schalter/concept-v2-pilot-1219.md. Lecteur pur de la carte.
// ============================================================
import { readFromKarte, schalterAn } from "../../../lib/schalterKarte.js";

export const V2_PILOT_SCHALTER = "concept:v2_pilot_1219";
export const v2PilotAn = () => { try { return schalterAn(V2_PILOT_SCHALTER) === true; } catch { return false; } };
/** La carte read_from déjà lue (aucune lecture de plus) ; illisible → null (« nicht gelesen »). */
export const pilotKarte = () => { try { const k = readFromKarte(); return k && typeof k === "object" ? k : null; } catch { return null; } };
export const PILOT_ANKER = "v2.pilot";
