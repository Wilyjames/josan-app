// ============================================================
//  NUIT 21.11 · n°150 (B) — la pastille Plan compte aussi la semaine N+1
//  quand elle est déjà PUBLIÉE (freigegeben, le même juge que MaPlan) : le
//  Mitarbeiter qui a reçu son plan de la semaine prochaine voit qu'il attend
//  sa réponse, sans devoir ouvrir le Plan.
//
//  Clé : ma:plan_pastille_n1_1121 — AUS par défaut, lue === true
//  (docs/schalter/ma-plan-pastille-n1-1121.md). AUS = la semaine en cours
//  seule, comme hier. Sans juge de publication : rien (on ne compte jamais
//  une semaine qu'on ne sait pas publiée).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { weekIndexForDate } from "../../lib/woche.js";

export const PLAN_PASTILLE_N1 = "ma:plan_pastille_n1_1121";
export function planPastilleN1An() { try { return schalterAn(PLAN_PASTILLE_N1) === true; } catch { return false; } }

/** La semaine N+1 si la clé est AN et qu'elle est publiée ; sinon null. */
export function naechsteVeroeffentlichteWoche(data, jetzt, freigegeben) {
  if (!planPastilleN1An() || typeof freigegeben !== "function") return null;
  if (!data || !Array.isArray(data.weeks)) return null;
  const t = jetzt instanceof Date ? jetzt.getTime() : Date.now();
  const i = weekIndexForDate(data, new Date(t + 7 * 86400000));
  const w = i >= 0 ? data.weeks[i] : null;
  try { return w && freigegeben(w) ? w : null; } catch { return null; }
}
