// ============================================================
//  V2 · ANSCHLUSS · endpruefung1222.js (C2-SIM-KERN, 22.12.2026) — la porte vers la vérification finale commune (audit §6 ; AU-6.23).
//  Un seul contrôle pour tous les plans proposés : planspiel1215/host/plan1222/simkern/pruefen.js, chargé à la demande.
//  Clé commune planspiel:plan_konzept_1222 AUS : rien n'est chargé, rien n'est montré, les modèles rendent l'objet d'hier.
// ============================================================
import { lazy } from "react";
import { schalterAn } from "../../../lib/schalterKarte.js";

export const ENDPRUEFUNG_SCHALTER = "planspiel:plan_konzept_1222";
export const endpruefungAn = (an = schalterAn) => { try { return an(ENDPRUEFUNG_SCHALTER) === true; } catch { return false; } };
export const Pruefzeile = lazy(() => import("../../planspiel1215/host/plan1222/simkern/Pruefzeile.jsx"));
/** Les places qu'une variante de `zielSuche` pourvoit → la forme de `endpruefung` (les places déjà au plan sont reconnues là-bas). */
export const vorschlagAus = (v) => ((v && v.zuteilungen) || []).map((z) => ({ schichtId: z.engagementId, personId: z.ressourceId, funktion: z.rolle }));
