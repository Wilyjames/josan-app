// ============================================================
//  V2-TERRAIN LOT 3 (plan 1217) — la clé de la Lage V2 COMPLÈTE (maquette du poste de direction, concept 10.2).
//  concept:v2_ecran_lage_voll_1218, livrée AUS. Elle s'ajoute à concept:v2_ecran_lage_1217 : les deux « an » → la Lage
//  complète à la place du haut de Lage ; sinon le haut de Lage de la fenêtre V2, tel quel. Fiche :
//  docs/schalter/concept-v2-ecran-lage-voll-1218.md. Lecteur pur de la carte.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_LAGE_VOLL = "concept:v2_ecran_lage_voll_1218";
export const lageVollAn = () => { try { return schalterAn(V2_LAGE_VOLL) === true; } catch { return false; } };
