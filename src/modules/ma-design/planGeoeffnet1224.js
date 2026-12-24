// ============================================================
//  JUMEAU-1 · 24.12.2026 — QUAND LA PERSONNE A OUVERT SON PLAN (ordre du Chef : la ville et Wily lisent la donnée, ils ne disent plus
//  « nicht gelesen »). La donnée n'existait pas : la voici. Table ma_plan_geoeffnet (migration 20261224009600), une ligne par personne et semaine.
//  Clé `ma:plan_geoeffnet_1224` (read_from, AUS) : éteinte, rien n'est écrit ni lu. Fiche : docs/schalter/ma-plan-geoeffnet-1224.md.
//  ÉCRIT : à l'ouverture de « Heute » ou de « Woche », par la personne elle-même (jamais en vue empruntée, jamais en démo), une fois par
//  heure et par semaine au plus ; l'heure est celle du serveur. Un envoi tombé ne dérange personne : il repart à la prochaine ouverture.
//  LU : par qui voit déjà les Zusagen (droit ansicht.unbest), dans la ville (planspielFassung/direkt/teile/anschluss.js).
//  Banc : src/modules/ma-design/__tests__/plan-geoeffnet-1224.test.js et plan-geoeffnet-pglite-1224.test.js
// ============================================================
import { useEffect, createElement } from "react";
import { tt } from "../../i18n.js";
import { schalterAn } from "../../data/backendFlag.js";
import { DEMO } from "../../lib/storage.js";
import { berlinTag, montagVonWeekTag } from "../../lib/dates.js";

export const PLAN_GEOEFFNET = "ma:plan_geoeffnet_1224";
export function planGeoeffnetAn(an = schalterAn) { try { return an(PLAN_GEOEFFNET) === true; } catch { return false; } }

const STUNDE = 36e5, gemeldet = new Map();   // « <compte>|<semaine> » → l'heure du dernier envoi réussi, dans cette session
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** PUR : la semaine du plan où tombe ce jour (Berlin), ou "". */
export function wocheVon(weeks, jetzt = new Date()) {
  const heute = berlinTag(jetzt);
  for (const w of Array.isArray(weeks) ? weeks : []) {
    const m = w && w.tag ? montagVonWeekTag(w.tag) : null; if (!m) continue;
    const von = iso(m), bis = iso(new Date(m.getFullYear(), m.getMonth(), m.getDate() + 6));
    if (heute >= von && heute <= bis) return w.tag;
  }
  return "";
}
const rufStandard = async (tag) => { const { supabase } = await import("../../supabase.js"); return supabase.rpc("ma_plan_geoeffnet_melden", { p_tag: tag }); };
/** Un envoi, au plus un par heure pour ce compte et cette semaine. Rend true s'il est parti et accepté. Ne lève jamais. */
export async function planGeoeffnetMelden({ tag, meId, nurLesen = false, an = planGeoeffnetAn, demo = DEMO, jetzt = Date.now(), ruf = rufStandard } = {}) {
  try {
    if (!tag || !meId || nurLesen || demo || !an()) return false;
    const k = `${meId}|${tag}`, zuletzt = gemeldet.get(k);
    if (zuletzt != null && jetzt - zuletzt < STUNDE) return false;
    gemeldet.set(k, jetzt);   // posé avant l'appel : deux écrans montés au même instant n'envoient pas deux fois
    const r = await ruf(tag);
    if (!r || r.error) { if (gemeldet.get(k) === jetzt) gemeldet.delete(k); return false; }
    return true;
  } catch { try { gemeldet.delete(`${meId}|${tag}`); } catch { /* rien */ } return false; }
}
export const planGeoeffnetVergessen = () => gemeldet.clear();   // bancs
/** « Heute » : la semaine d'aujourd'hui. « Woche » : la semaine affichée (`tag`). Seulement quand le plan est vraiment lu (`bereit`). */
export function usePlanGeoeffnet({ tag = "", weeks = null, meId = "", nurLesen = false, bereit = true } = {}) {
  const ziel = tag || wocheVon(weeks);
  useEffect(() => { if (bereit && ziel && meId && !nurLesen) planGeoeffnetMelden({ tag: ziel, meId, nurLesen }); }, [ziel, meId, nurLesen, bereit]);
}

/** La personne le sait : sous sa semaine, une phrase dit que le bureau voit l'heure d'ouverture. Clé éteinte : rien. */
export const PLAN_GEOEFFNET_SATZ = "Das Büro sieht, wann du deinen Plan geöffnet hast.";
export function PlanGeoeffnetHinweis() {
  return planGeoeffnetAn() ? createElement("p", { className: "mx-hint2", "data-anker": "ma-plan.geoeffnet-hinweis" }, tt(PLAN_GEOEFFNET_SATZ)) : null;
}
