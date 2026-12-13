// ============================================================
//  Z1 · C16 (13.12.2026) — LE TRI PAR EFFET DANS LES LISTES DES MODULES (concept ch. 5 geste 3 ; clé
//  zwilling:concept_reste_1213 ; AUS ou plan non lu : la liste d'hier, objet pour objet — même référence rendue).
//  Branché par une seule ligne modifiée dans : le Kompass du GF-Cockpit (Koordination), le Radar du Teamleiter
//  (Eskalationen & Radar). L'ordre d'avant reste l'ordre à heures égales (tri stable).
// ============================================================
import { mitStunden, nachEffektSortieren } from "./effekt.js";
import { conceptResteAn } from "./schalter.js";
import { useConceptPlan } from "./laden.js";
import { berlinTag } from "../../../lib/dates.js";

/** Le crochet des listes : le plan commun, ou null (clé éteinte : rien n'est lu). */
export function useEffektPlan() { return useConceptPlan(true); }

const bereit = (plan) => conceptResteAn() && plan && Array.isArray(plan.schichten);

/** Le Kompass (kompassFuerProfil) trié par heures en jeu. */
export function kompassNachEffekt(kompass, plan, { heute = berlinTag(new Date()) } = {}) {
  if (!bereit(plan) || !kompass || !kompass.gelesen || !Array.isArray(kompass.aufgaben)) return kompass;
  return { ...kompass, aufgaben: nachEffektSortieren(mitStunden(kompass.aufgaben, plan.schichten, { heute })) };
}

/** Le Radar (radarSicht) trié par heures en jeu. */
export function radarNachEffekt(radar, plan, { heute = berlinTag(new Date()) } = {}) {
  if (!bereit(plan) || !radar || !radar.gelesen || !Array.isArray(radar.fakten)) return radar;
  return { ...radar, fakten: nachEffektSortieren(mitStunden(radar.fakten, plan.schichten, { heute })) };
}
