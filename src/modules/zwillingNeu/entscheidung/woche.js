// ZWILLING NACH PLANSPIEL 1223 · Z3 — la semaine lue pour la première liste (schnell.js) : calculée dans le Worker de la liste (kern/rechner.js), ou dans la page en repli.
import { mitTuevLuecke } from "../../planspielFassung/direkt/faelle/tuevLuecke.js";
/** La semaine en données seules, pour le Worker : les permis déjà lus par personne ; les liens de recherche d'un lit (des fonctions, sans effet sur un Weg) restent ici. PUR. */
export function wocheAlsDaten(WO) {
  const { welt, opt } = WO, F = opt.fuehrerscheine, ids = ((welt.personal || {}).ressourcen || []).map((r) => r.id);
  return { welt: welt.betten ? { ...welt, betten: { ...welt.betten, werkzeuge: {} } } : welt, opt: { ...opt, fuehrerscheine: typeof F === "function" ? Object.fromEntries(ids.map((id) => [id, F(id)])) : F } };
}
/** @param m { OZ, EI } : optimum/zwillingModell.js et simkern/eingang.js */
export const wocheRechnen = (m, stand, jetzt) => m.OZ.wocheHolen(m.EI.eingangAusApp({ stand: mitTuevLuecke(stand, jetzt), jetzt }));
/** Côté Worker : → la semaine prête à partir vers la page, ou null (la page la lit alors elle-même). */
export async function wocheFertig(stand, jetzt) {
  try {
    const [EI, OZ] = await Promise.all([import("../../planspiel1215/host/plan1222/simkern/eingang.js"), import("../../planspiel1215/host/plan1222/optimum/zwillingModell.js")]), WO = wocheRechnen({ EI, OZ }, stand, jetzt);
    return WO.gelesen ? structuredClone({ ...WO, ...wocheAlsDaten(WO) }) : null;
  } catch (e) { console.warn("[entscheidungen] Woche im Worker:", String((e && e.message) || e).slice(0, 200)); return null; }
}
