// ZWILLING NACH PLANSPIEL 1223 · Z3 — la semaine lue pour la première liste (schnell.js) : calculée dans le Worker de la liste (kern/rechner.js), ou dans la page en repli.
import { mitTuevLuecke } from "../../planspielFassung/direkt/faelle/tuevLuecke.js";
/** La semaine en données seules, pour le Worker : les permis déjà lus par personne ; les liens de recherche d'un lit (des fonctions, sans effet sur un Weg) restent ici. PUR. */
export function wocheAlsDaten(WO) {
  const { welt, opt } = WO, F = opt.fuehrerscheine, ids = ((welt.personal || {}).ressourcen || []).map((r) => r.id);
  return { welt: welt.betten ? { ...welt, betten: { ...welt.betten, werkzeuge: {} } } : welt, opt: { ...opt, fuehrerscheine: typeof F === "function" ? Object.fromEntries(ids.map((id) => [id, F(id)])) : F } };
}
/** @param m { OZ, EI } : optimum/zwillingModell.js et simkern/eingang.js. Dieselben Nachweise wie « Bester Plan » und die Stadt (planung:plan_ungeprueft_1226 ; aus : derselbe Stand, nichts gelesen). */
export async function wocheRechnen(m, stand, jetzt) {
  const mit = await (await import("../../einsatzsteuerung/besterPlan/nachweise1226.js")).nachweiseFuerPlan(stand, { jetzt });
  return m.OZ.wocheHolen(m.EI.eingangAusApp({ stand: mitTuevLuecke(mit, jetzt), jetzt }));
}
/** Côté Worker : → la semaine prête à partir vers la page, ou null (la page la lit alors elle-même). */
export async function wocheFertig(stand, jetzt) {
  try {
    const [EI, OZ] = await Promise.all([import("../../planspiel1215/host/plan1222/simkern/eingang.js"), import("../../planspiel1215/host/plan1222/optimum/zwillingModell.js")]), WO = await wocheRechnen({ EI, OZ }, stand, jetzt);
    return WO.gelesen ? structuredClone({ ...WO, ...wocheAlsDaten(WO) }) : null;
  } catch (e) { console.warn("[entscheidungen] Woche im Worker:", String((e && e.message) || e).slice(0, 200)); return null; }
}
