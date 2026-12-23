// PLANSPIEL-FASSUNG · VORLIEBEN (C2-SIM-FREI, L12, 23.12.2026) — PUR. Aucune clé nouvelle.
import { schalterAn } from "../../../lib/schalterKarte.js";
/** Les deux clés existantes : celle des préférences et celle qui a ouvert leur écran dans le Planspiel. */
export function vorliebenAn(an = schalterAn) { try { return an("concept:v2_praeferenzen_1220") === true && an("fix:planspiel_l14_ecrans_v2_1221") === true; } catch { return false; } }
