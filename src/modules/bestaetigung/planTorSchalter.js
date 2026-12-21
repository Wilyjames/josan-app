// ============================================================
//  21.11.2026 · CONF2-1 — L'INTERRUPTEUR DE LA PORTE DU PLAN.
//  INTERRUPTEUR : `read_from["bestaetigung:plan_tor_1121"] = "an"`.
//  AUS (défaut, carte illisible comprise) = l'app d'hier, octet pour octet : la réponse s'écrit sous la
//  clé de position du geste, sans relire le plan ; la file hors ligne renvoie sa valeur sans porte.
//  EIN : la porte en ligne (planTor.js) et la porte de rejeu de la file (conf2RejeuTor.js) jugent.
//  Fiche : docs/schalter/bestaetigung-plan-tor-1121.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const PLAN_TOR_SCHALTER = "bestaetigung:plan_tor_1121";
const forciert = new Map();
/** AUS par défaut ; une carte illisible vaut AUS. */
export function planTorAn() {
  if (forciert.has(PLAN_TOR_SCHALTER)) return forciert.get(PLAN_TOR_SCHALTER);
  try { return schalterAn(PLAN_TOR_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force, `null` rend la main à la carte. */
export function planTorSetzen(an) {
  if (an == null) forciert.delete(PLAN_TOR_SCHALTER); else forciert.set(PLAN_TOR_SCHALTER, !!an);
}
