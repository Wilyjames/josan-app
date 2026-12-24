// MA-1 · 23.12.2026 — la carte « Dein Plan konnte gerade nicht geladen werden » (MA-3, NichtGeladen.jsx) avec le dernier plan connu et son heure.
import { tt } from "../../i18n.js";
import { NichtGeladen, PlanNichtGeladen } from "./NichtGeladen.jsx"; import { planNeuLesen } from "../../lib/planUngelesen.js";
import { letzterPlanText } from "./letzterPlan.js";

/** Les Schichten sont là, mais pas les réponses déjà données (D22). */
export function AntwortenFehlen() {
  return <section className="mx-card mx-nichtgeladen" data-anker="ma.antworten-fehlen"><NichtGeladen className="mx-nichtgeladen" onErneut={planNeuLesen} was="Deine Antworten konnten gerade nicht geladen werden. Was du schon bestätigt hast, gilt weiter." /></section>;
}

export function PlanFehlt({ meId = "", jetzt = null, stunden = false }) {
  if (stunden) return <section className="mx-card mx-nichtgeladen" data-anker="ma.stunden-fehlen"><NichtGeladen was="stunden" onErneut={planNeuLesen} className="mx-nichtgeladen" /></section>;   // die Wochen sind da, Bestätigungen oder Zeiten nicht
  const letzter = letzterPlanText(meId, jetzt instanceof Date && !isNaN(jetzt) ? jetzt : new Date());
  return (
    <section className="mx-card mx-nichtgeladen" data-anker="ma.plan-fehlt">
      <PlanNichtGeladen className="mx-nichtgeladen" />
      {letzter ? <small data-anker="ma.plan-fehlt.letzter">{tt(letzter)}</small> : null}
    </section>);
}
