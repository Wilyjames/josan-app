// ============================================================
//  Z1 · RACCORDEMENT 6 — la Bilanz compte les heures sauvées (clé zwilling:raccord_36_1213 ; AUS : aucun nœud).
//  Les heures ne s'additionnent que si les faits fermés les portaient ; sinon la carte le dit et donne le nombre de cas
//  « angenommen und erledigt ». Jamais une heure estimée. Rien n'est lu de plus que ce que la Bilanz a déjà.
// ============================================================
import { tt } from "../../../i18n.js";
import { r36An } from "./schalter.js";
import { gerettet, gerettetText } from "./gedaechtnis.js";
import { Z36_CSS } from "./stil.js";
import { q3An } from "../q3/schalter.js"; import { gerettetMitPlan } from "../q3/bilanzPlan.js"; import { usePlanSchichten, BilanzPlanZeile } from "../q3/BilanzPlan.jsx";   // Q3 · 138 : heures mesurées sur le plan (AUS : rien)
import { premiumUeberallAn } from "../premium/schalter.js"; import { GerettetPremium } from "../premium/R36Premium.jsx";   // Z1 D1 (13.12)
import { bilanzGemessenAn } from "./bilanzGemessen.js"; import BilanzGemessen from "./BilanzGemessen.jsx";   // Z1 ligne 150 (13.12) : les heures mesurées, clé zwilling:bilanz_gemessen_1213 (AUS : la carte d'hier)

/** @param {{ bilanz?: object, vorher?: Array, an?: boolean }} p — `bilanz` : `bilanzDerWoche(...)` ; `vorher` : la photo. */
export default function BilanzStunden({ bilanz = null, vorher = null, an = undefined }) {
  const ein = an === undefined ? r36An() : !!an;
  const q3 = ein && q3An(); const plan = usePlanSchichten(q3);   // Q3 · 138 : AUS → undefined, aucune lecture
  if (!ein) return null;
  if (bilanzGemessenAn()) return <BilanzGemessen bilanz={bilanz} />;   // ligne 150 : des heures mesurées, ligne par ligne
  const g = q3 && plan !== undefined ? gerettetMitPlan(bilanz, vorher, plan) : gerettet(bilanz, vorher);
  if (premiumUeberallAn()) return q3 ? <GerettetPremium g={g} zusatz={<BilanzPlanZeile g={g} />} /> : <GerettetPremium g={g} />;   // Z1 D1 : AUS → la suite, d'hier
  const ton = !g.gemessen ? "grau" : g.stunden != null ? "ok" : "info";
  return (
    <section className="z36 z36-karte" data-anker="bilanz.gerettet" aria-label={tt("Gerettete Stunden")}>
      <style>{Z36_CSS}</style>
      <div className="z36-kopf">
        <span className="z36-marke">{tt("Zwilling")}</span>
        <h4 className="z36-t">{tt("Gerettete Stunden")}</h4>
        <span className="z36-pille" data-ton={ton}>
          {!g.gemessen ? tt("nicht gemessen") : g.stunden != null ? `${String(g.stunden).replace(".", ",")} ${tt("Std.")}` : `${g.faelle} ${tt(g.faelle === 1 ? "Fall" : "Fälle")}`}
        </span>
      </div>
      <p className="z36-satz">{tt(gerettetText(g))}</p>
      {q3 ? <BilanzPlanZeile g={g} /> : null}
    </section>
  );
}
