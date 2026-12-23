// MA-1 · 23.12.2026 — la carte « Dein Plan konnte gerade nicht geladen werden » (MA-3, NichtGeladen.jsx) avec le dernier plan connu et son heure.
import { tt } from "../../i18n.js";
import { PlanNichtGeladen } from "./NichtGeladen.jsx";
import { letzterPlanText } from "./letzterPlan.js";

export function PlanFehlt({ meId = "", jetzt = null }) {
  const letzter = letzterPlanText(meId, jetzt instanceof Date && !isNaN(jetzt) ? jetzt : new Date());
  return (
    <section className="mx-card mx-nichtgeladen" data-anker="ma.plan-fehlt">
      <PlanNichtGeladen className="mx-nichtgeladen" />
      {letzter ? <p className="mx-lead" data-anker="ma.plan-fehlt.letzter">{tt(letzter)}</p> : null}
    </section>);
}
