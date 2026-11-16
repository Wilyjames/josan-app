// ============================================================
//  K3/fn-datencenter : LE PANNEAU D'UN PLAN D'ACTION (Concept v3 §10).
//
//  Il MONTRE les étapes proposées par `lib/dokument/aktionsplan.js` ; il ne
//  les exécute pas. Chaque étape a son bouton, qui pose SA question — et
//  seule la prochaine étape est armée. Aucune étape ne part au chargement.
// ============================================================
import { tt } from "../../../i18n.js";
import { schrittZustand, RUECKWEG_LABEL } from "../planSchritt.js"; import { DROLE_LABEL } from "../../../lib/roles.js";

export default function DatencenterPlan({ plan, erledigt = [], laeuft = false, onSchritt, onSchliessen }) {
  if (!plan) return null;
  return (
    <section className="dc-teil" data-anker="datencenter.plan" data-plan={plan.id}>
      <div className="dc-teil-h">
        <b>{tt("Plan — ein Ja pro Schritt")}</b>
        <span className="grow" />
        <button type="button" className="btn-ghost sm dc-tap" data-anker="datencenter.plan.schliessen"
          onClick={onSchliessen}>{tt("Plan schließen")}</button>
      </div>
      <div className="hint">{tt("Nichts geschieht von selbst: jeder Schritt wartet auf dein Ja.")}</div>{plan.anlass && plan.anlass.loesbarDurch ? <div className="hint">{tt("Verantwortlich")}: {tt(DROLE_LABEL[plan.anlass.loesbarDurch] || plan.anlass.loesbarDurch)}</div> : null}   {/* P026-3 : le plan d'une pièce manquante dit qui peut la fournir (`anlass.loesbarDurch`, qu'aucun écran ne lisait) */}
      <ol className="dc-liste">
        {plan.schritte.map((s, n) => {
          const z = schrittZustand(plan, s, erledigt);
          return (
            <li key={s.id} className="dc-zeile" data-anker="datencenter.plan.schritt" data-zustand={z}>
              <div className="dc-zeile-kopf">
                <b className="dc-name">{n + 1}. {tt(s.text)}</b>
                <span className="wchip">{z === "erledigt" ? tt("erledigt") : z === "bereit" ? tt("bereit") : tt("wartet")}</span>
              </div>
              {s.vorbedingung && <div className="fns">{tt("Vorher geprüft")}: {tt(s.vorbedingung)}</div>}
              <div className="fns">{s.tor === "neuBerechnen" ? null : s.umkehrbar
                ? `${tt("Rückweg")}: ${tt(RUECKWEG_LABEL[s.rueckweg] || s.rueckweg)}`
                : tt("Nicht umkehrbar.")}</div>
              <div className="dc-akt">
                <button type="button" className="btn-prim sm dc-tap" data-anker="datencenter.plan.schritt-ja"
                  disabled={z !== "bereit" || laeuft} onClick={() => onSchritt && onSchritt(s)}
                  title={laeuft ? tt("Ein Schritt läuft gerade.") : z === "erledigt" ? tt("Dieser Schritt ist schon erledigt.") : z !== "bereit" ? tt("Erst die vorigen Schritte ausführen.") : ""}>
                  ✓ {tt("Schritt ausführen")}</button>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
