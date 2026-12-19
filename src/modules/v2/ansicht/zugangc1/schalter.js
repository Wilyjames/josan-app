// ============================================================
//  C2-ZUGANG-C1 (lot F41, 19.12.2026) — la clé des corrections d'accessibilité des écrans V2 du compte 1 :
//  concept:v2_zugang_c1_1219, AUS par défaut. Sans carte, carte illisible, toute autre valeur que « an » : éteinte →
//  V2Stil rend exactement ce qu'il rendait (une seule <style>, à l'octet). Fiche : docs/schalter/concept-v2-zugang-c1-1219.md.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const ZUGANG_C1_SCHALTER = "concept:v2_zugang_c1_1219";
/** Vrai seulement si la clé est « an ». */
export const zugangC1An = (karte = schalterAn) => { try { return karte(ZUGANG_C1_SCHALTER) === true; } catch { return false; } };
