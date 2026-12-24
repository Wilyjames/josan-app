// ============================================================
//  V2 · ANSICHT · zeitluecken1220/PlanStaende.jsx (compte 3, 20.12.2026) — la carte « Plan in 30 Tagen · Stand » (concept §13.1
//  l. 934) : veröffentlichter Plan, Planentwurf et Annahme, séparés, jamais additionnés ; chacun « nicht gelesen » tant que l'état
//  d'envoi du plan n'est pas lu par la V2 ; les semaines du créneau déposées ou non. Rien n'est écrit, aucun bouton qui agit.
//  Monté dans l'écran Zeit par dazu.js (clé concept:v2_plan_staende_1220 ET concept:v2_echte_daten_1217). Aucun id, aucun nom.
// ============================================================
import { useEffect, useState, useSyncExternalStore } from "react";
import { tt } from "../../../../i18n.js";
import { V2Stil, NeuMarke } from "../Teile.jsx";
import { appStand } from "../../anschluss/appStand.js"; import { appStandLesend } from "../../anschluss/wocheSelbst1221.js";
import { useLeser } from "../../anschluss/leserHook.js";
import { tagVon } from "../../kern/zeit.js";
import { planStaendeModell } from "./planStaende.js";

const minuteJetzt = () => Math.floor(Date.now() / 60000);

/** Pure pour les tests : le modèle arrive par props (null = rien lu). */
export function PlanStaendeAnsicht({ m }) {
  const titel = "Plan in 30 Tagen · getrennt, nie addiert";
  return (
    <section className="v2e" aria-label={tt("Plan in 30 Tagen")} data-v2-plan-staende="" data-art={m ? m.art : "nicht_gelesen"}>
      <V2Stil />
      <div className="v2e-karte v2e-neu">
        <NeuMarke />
        <p className="v2e-ueber">{tt(titel)} · {tt("nur lesen")}</p>
        <p className="v2e-satz" data-v2-plan-staende-text="">{tt(m ? m.text : "Plan in 30 Tagen: nicht gelesen")}</p>
        {m && m.staende.length ? <ul className="v2z-liste" data-v2-plan-staende-liste="">{m.staende.map((s) => <li key={s.stand} data-stand={s.stand}>{tt(s.text)}</li>)}</ul> : null}
        {m ? m.wochen.map((w, i) => <p key={i} className="v2e-leise" data-v2-plan-staende-woche="">{tt(w)}</p>) : null}
      </div>
    </section>
  );
}

export function PlanStaendeHost() {
  const stand = useSyncExternalStore(appStandLesend, appStand, appStand);
  const L = useLeser();
  const [jetzt, setJetzt] = useState(minuteJetzt);
  useEffect(() => { const t = setInterval(() => setJetzt(minuteJetzt()), 60000); return () => clearInterval(t); }, []);
  return <PlanStaendeAnsicht m={planStaendeModell({ stand, L, heute: tagVon(jetzt) })} />;
}
