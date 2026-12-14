// ============================================================
//  Z1 · AUTO-PLAN (14.12.2026) — LA CLÉ DE L'AUTOPILOTE DE LA PLANUNG, CÔTÉ CLIENT.
//  « Tout le système tourne seul, von allein, sauf la paie » (propriétaire, 14.12).
//  Allumé SEULEMENT si les DEUX clés valent « an » : autopilot:planung_1214 (ce domaine) ET zwilling:autopilot_1214
//  (clé maîtresse, posée par la fenêtre AUTO). Une seule absente, illisible ou ≠ « an » : AUS — l'app d'hier, à l'octet.
//  Même règle côté serveur : public.autopilot_planung_an() (migration 20261214130000).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const AUTOPILOT_PLANUNG_SCHALTER = "autopilot:planung_1214";
export const AUTOPILOT_MEISTER_SCHALTER = "zwilling:autopilot_1214";

/** `o.an` / `o.meister` : bancs et scènes ; sinon la carte read_from. */
export function autopilotPlanungAn(o = {}) {
  try {
    const dom = o.an === undefined ? schalterAn(AUTOPILOT_PLANUNG_SCHALTER) === true : o.an === true;
    const mei = o.meister === undefined ? schalterAn(AUTOPILOT_MEISTER_SCHALTER) === true : o.meister === true;
    return dom && mei;
  } catch { return false; }
}
