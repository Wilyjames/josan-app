// ============================================================
//  ROUGES · 19.12.2026 — « 0 laufend » par Ablauf dans les intérieurs du Planspiel (clé fix:planspiel_laufend_null_1219, AUS).
//  Relevé ROUGES (sources coupées, 5 profils × 390/1280, 46 intérieurs) : avec fix:planspiel_null_1218 AN, l'en-tête dit
//  « Objekte nicht gelesen », mais chaque ligne de la liste des Abläufe disait « 0 laufend » (laufend = objekteVonAblauf(…).length,
//  lesen/innen/_innen.js : une liste d'objets vide PARCE QUE la source n'est pas lue donne 0).
//  Règle (même que fixPlanspielNull1218.objekteNichtGelesen, par ligne) : laufend = 0 ET le lecteur a déclaré une source non
//  lue (I.nichtGelesen, hors « signale ») → « nicht gelesen ». Un vrai 0 (toutes les sources lues) reste 0.
//  AUS (ou clé illisible) : la liste est rendue telle quelle (même référence) → l'écran d'avant, à l'octet.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const FIX_PLANSPIEL_LAUFEND_NULL_SCHALTER = "fix:planspiel_laufend_null_1219";
export const NG = "nicht gelesen";

const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const an = (f) => { try { return f(FIX_PLANSPIEL_LAUFEND_NULL_SCHALTER) === true; } catch { return false; } };
const ngIds = (I) => (Array.isArray(I && I.nichtGelesen) ? I.nichtGelesen : []).map((x) => (istObj(x) ? String(x.id || "") : String(x || ""))).filter(Boolean);

/** La liste des Abläufe d'un intérieur, chaque « laufend: 0 » dû à une source non lue remplacé par « nicht gelesen ». */
export function laufendZeilen(I, ablaeufe, { schalter = schalterAn } = {}) {
  if (!an(schalter) || !Array.isArray(ablaeufe) || !ablaeufe.some((a) => a && a.laufend === 0)) return ablaeufe;
  if (!ngIds(I).some((id) => id !== "signale")) return ablaeufe;
  return ablaeufe.map((a) => (a && a.laufend === 0 ? { ...a, laufend: NG } : a));
}
