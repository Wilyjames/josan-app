// ============================================================
//  23.12.2026 — LA WIRKUNG SANS EFFET TIENT EN UNE LIGNE.
//  Un nom de Kunde ou une A-Nr. ne change ni heures, ni ArbZG, ni Abdeckung, ni LV : le panneau entier couvrait les
//  champs suivants pour dire quatre fois « unverändert ». « Rückgängig » reste.
//  Une liste de projets vide peut venir d'une lecture tombée (useProjekte rend [] en erreur quand les clés de lecture
//  sont AUS) : dans ce cas on ne dit pas « keine Folgen fürs LV », le grand bandeau garde la parole.
// ============================================================
import { tt } from "../../../i18n.js";
import { planWirkungSchliessen } from "../../../lib/planung/planWirkung.js";

const STILL = `
.pwb[data-still]{width:min(32.5rem,calc(100vw - 2rem));padding:.5rem .875rem}
.pwb[data-still] .pwb-kopf{flex-wrap:nowrap;align-items:center}
@media (max-width:37.5em){.pwb[data-still]{width:auto;padding:.625rem .75rem}.pwb[data-still] .pwb-satz{display:block}.pwb[data-still] .pwb-kopf{flex-wrap:wrap}}
`;

export function PlanWirkungStill({ css, aktuell, geaendert, zurueck, mehr = null }) {
  return (
    <section className="pwb" data-still="" role="status" aria-live="polite" aria-label={tt("Wirkung dieser Änderung")} data-anker="plan-wirkung">
      <style>{css + STILL}</style>
      <div className="pwb-kopf">
        <p className="pwb-satz" style={{ flex: "1 1 auto" }}>{tt("Keine Folgen für Stunden, Arbeitszeit, Abdeckung und LV.")}</p>
        <div className="pwb-knoepfe">
          <button type="button" className="pwb-k" data-art="sek" data-anker="plan-wirkung.rueckgaengig" disabled={!aktuell}
            title={geaendert ? tt("Die Zelle wurde inzwischen erneut geändert") : undefined} onClick={zurueck}>↶ {tt("Rückgängig")}</button>
          <button type="button" className="pwb-k" data-art="sek" data-anker="plan-wirkung.schliessen" onClick={planWirkungSchliessen}>{tt("Schließen")}</button>
        </div>
      </div>{mehr}
    </section>);
}
