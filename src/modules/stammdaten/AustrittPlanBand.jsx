// Z5 · 23.12.2026 — au Wochenplan : qui est parti et tient encore des Schichten ; un clic les libère (austrittPlan1223.js, clé AUS = rien).
import { useMemo } from "react";
import { tt } from "../../i18n.js";
import { heuteIso } from "../../lib/dates.js";
import { logEreignis } from "../../lib/verlauf.js";
import { austrittPlanAn, ausgeschiedeneImPlan, glockeId, schichtenFreigeben, schichtenSatz, schichtenWort, tagKurz } from "./austrittPlan1223.js";

export default function AustrittPlanBand({ sd, weeks, updateWeek, toast }) {
  const an = austrittPlanAn(), heute = heuteIso();
  const liste = useMemo(() => (an ? ausgeschiedeneImPlan(sd, weeks, heute) : []), [an, sd, weeks, heute]);
  if (!liste.length) return null;
  return <div className="hint no-print" data-anker="plan.ausgeschieden" role="status" style={{ margin: "0 0 10px", display: "grid", gap: 10 }}>
    {liste.map((p) => <div key={p.maId} style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", justifyContent: "space-between" }}>
      <span style={{ flex: "1 1 240px", color: "var(--tinte)" }}><b>{p.name}</b> {tt("ist ausgeschieden")} ({tagKurz(p.datum)}) {tt("und steht noch in")} <b>{schichtenWort(p.schichten.length)}</b>: {schichtenSatz(p.schichten)}</span>
      <button type="button" className="btn-dark" data-anker="plan.ausgeschieden.freigeben" onClick={() => {
        const n = schichtenFreigeben(p, { updateWeek, spur: logEreignis });
        import("../notifications/repository.js").then((m) => m.notificationsRepository.zurueckziehen(glockeId(p.maId))).catch(() => {});   // réglé : la cloche se retire
        toast && toast(`${schichtenWort(n)} ${tt("frei — bitte neu besetzen")}`, "ok");
      }}>{tt("Aus dem Plan nehmen")}</button>
    </div>)}
  </div>;
}
