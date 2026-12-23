// Z5 · 23.12.2026 — au Wochenplan : qui est parti et tient encore des Schichten ; un clic les libère (austrittPlan1223.js, clé AUS = rien).
import { useMemo } from "react";
import { tt } from "../../i18n.js";
import { heuteIso } from "../../lib/dates.js";
import { logEreignis } from "../../lib/verlauf.js";
import { austrittPlanAn, ausgeschiedeneImPlan, glockeId, schichtenFreigeben, schichtenWort, tagKurz } from "./austrittPlan1223.js";

export default function AustrittPlanBand({ sd, weeks, updateWeek, toast, onErsatz = null }) {
  const an = austrittPlanAn(), heute = heuteIso();
  const liste = useMemo(() => (an ? ausgeschiedeneImPlan(sd, weeks, heute) : []), [an, sd, weeks, heute]);
  if (!liste.length) return null;
  return <div className="hint no-print" data-anker="plan.ausgeschieden" role="status" style={{ margin: "0 0 10px", display: "grid", gap: 10 }}>
    {liste.map((p) => <div key={p.maId} style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-start", justifyContent: "space-between" }}>
      <details style={{ flex: "1 1 240px", color: "var(--tinte)" }}>
        <summary style={{ cursor: "pointer", minHeight: 44, display: "flex", alignItems: "center", flexWrap: "wrap", gap: 6 }}><span><b>{p.name}</b> {tt("ist ausgeschieden")} ({tagKurz(p.datum)}) {tt("und steht noch in")} <b>{schichtenWort(p.schichten.length)}</b>{tt(", die nächste")} {tagKurz(p.schichten[0].datum)}</span> <u>{tt("Schichten ansehen")}</u></summary>
        <ul style={{ listStyle: "none", margin: "6px 0 0", padding: 0, display: "grid", gap: 6 }}>{p.schichten.map((s) => <li key={`${s.weekTag}|${s.block}|${s.tag}|${s.pi}`} style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
          <span style={{ minWidth: "min(100%, 22rem)" }}>{[tagKurz(s.datum), s.zeit, s.baustelle, s.funktion].filter(Boolean).join(" · ")}</span>
          {onErsatz ? <button type="button" className="btn-ghost" data-anker="plan.ausgeschieden.ersatz" onClick={() => onErsatz(s)}>{tt("Ersatz suchen")}</button> : null}
        </li>)}</ul>
      </details>
      <button type="button" className="btn-dark" data-anker="plan.ausgeschieden.freigeben" onClick={() => {
        const n = schichtenFreigeben(p, { updateWeek, spur: logEreignis });
        import("../notifications/repository.js").then((m) => m.notificationsRepository.zurueckziehen(glockeId(p.maId))).catch(() => {});   // réglé : la cloche se retire
        toast && toast(`${schichtenWort(n)} ${tt("frei — bitte neu besetzen")}`, "ok");
      }}>{tt("Alle aus dem Plan nehmen")}</button>
    </div>)}
  </div>;
}
