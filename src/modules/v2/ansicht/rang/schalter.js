// ============================================================
//  V2 · ÉCRANS · rang/schalter.js (C2-ABWAEGUNG-RANG, I19, 19.12.2026) — clé concept:v2_abwaegung_rang_1219, livrée AUS
//  (fiche docs/schalter/concept-v2-abwaegung-rang-1219.md, Empfehlung: an). Sans carte, carte illisible ou valeur ≠ « an » :
//  Choix (Abwägung) et InverseEcht appellent exactement ce qu'ils appelaient avant ; rendu identique à l'octet.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_ABWAEGUNG_RANG = "concept:v2_abwaegung_rang_1219";
export const v2AbwaegungRangAn = () => { try { return schalterAn(V2_ABWAEGUNG_RANG) === true; } catch { return false; } };
