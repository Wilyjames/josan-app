// ============================================================
//  V2-SELBST (plan 1217, fenêtre V2-SELBST) — la clé de l'écran « Fälle je Bereich » de la Selbstständigkeit V2.
//  concept:v2_selbst_faelle_1217, livrée AUS. Elle s'ajoute à celle de l'écran (concept:v2_ecran_selbst_1217, fenêtre V2) :
//  les deux « an » → la version complète (dossiers comptés par le serveur, Rückgängig) ; sinon l'écran de V2 tel quel.
//  Fiche : docs/schalter/concept-v2-selbst-faelle-1217.md.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_SELBST_FAELLE = "concept:v2_selbst_faelle_1217";
export const selbstFaelleAn = () => { try { return schalterAn(V2_SELBST_FAELLE) === true; } catch { return false; } };
