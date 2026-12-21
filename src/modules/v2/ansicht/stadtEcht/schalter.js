// ============================================================
//  V2 · ÉCRANS · stadtEcht/schalter.js (K-PS-STADT, compte 3, 21.12.2026, lot L15 P-V2-STADT) — la clé de la couche V2
//  RÉELLE sous la ville du Planspiel : planspiel:v2_stadt_echt_1221, livrée AUS. Lecteur pur de la carte (lib/schalterKarte.js).
//  AUS (absente, illisible, toute valeur ≠ « an ») : stadtHost.jsx fait exactement ce qu'il faisait hier (octet).
//  Fiche : docs/schalter/planspiel-v2-stadt-echt-1221.md.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_STADT_ECHT_SCHALTER = "planspiel:v2_stadt_echt_1221";
export const stadtEchtAn = () => { try { return schalterAn(V2_STADT_ECHT_SCHALTER) === true; } catch { return false; } };
