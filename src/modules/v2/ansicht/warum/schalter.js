// ============================================================
//  V2 · LOT C (18.12, fenêtre V2) — la clé de « Warum? » et des liens du dossier : concept:v2_ecran_warum_1218, livrée AUS.
//  Lecteur pur de la carte (lib/schalterKarte.js). Absente, illisible, toute valeur ≠ « an » : éteinte → le Dossier et le
//  Wochenplan rendent exactement ce qu'ils rendaient. N'agit que là où concept:v2_ecran_dossier_1217 est AN.
//  Fiche : docs/schalter/concept-v2-ecran-warum-1218.md.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_ECRAN_WARUM = "concept:v2_ecran_warum_1218";
export const v2WarumAn = () => { try { return schalterAn(V2_ECRAN_WARUM) === true; } catch { return false; } };
