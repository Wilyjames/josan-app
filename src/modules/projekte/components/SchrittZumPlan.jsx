// P1 · 24.12.2026 — un projet neuf disait « noch keine Baustelle im Plan », « noch kein Einsatz », sans dire quoi faire ni où. Ici : le pas suivant,
// avec les numéros du projet, et le bouton vers le Wochenplan (pour qui a cet écran). Rien n'est écrit ; la règle est celle de gehoertZuProjekt :
// une Schicht compte au projet dès qu'elle porte sa Projekt-Nr., une de ses A-Nummern ou une de ses Baustellen.
import { tt } from "../../../i18n.js";
import { schrittText } from "../schrittZumPlan.js";
import { hostDarf, hostGeh } from "../../smart/verbundenHost.js";

export default function SchrittZumPlan({ projekt, children = null }) {
  return <div className="fns" data-testid="projekt-schritt-plan">{schrittText(projekt)} {children}
    {hostDarf("plan") && <button type="button" className="btn-ghost sm no-print" style={{ marginTop: "var(--sp-1)" }} onClick={() => hostGeh({ view: "plan" })}>{tt("→ Wochenplan")}</button>}</div>;
}
