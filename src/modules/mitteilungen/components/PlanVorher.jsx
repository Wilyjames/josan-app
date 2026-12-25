// planung:plan_ersetzt_ungelesen_1225 — sous un plan envoyé : les plans d'avant, jamais lus, qu'il a remplacés. Rien à montrer : rien au DOM (clé AUS, ou message d'avant).
import { tt } from "../../../i18n.js";
import { planVorher } from "../../../lib/planErsetzt1225.js";
import "./planVorher.css";

const wann = (ts) => { const d = new Date(ts); return Number.isNaN(d.getTime()) ? "—" : d.toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }); };

export default function PlanVorher({ m }) {
  const alte = planVorher(m); if (!alte.length) return null;
  return (<details className="plan-vorher" data-anker="mitteilung.plan-vorher" data-wert={alte.length} onClick={(e) => e.stopPropagation()}>
    <summary>{alte.length === 1 ? tt("Ersetzt einen früheren Plan, der noch nicht gelesen war") : `${tt("Ersetzt")} ${alte.length} ${tt("frühere Pläne, die noch nicht gelesen waren")}`}</summary>
    {alte.map((a) => <div key={a.id || a.ts}><b>{wann(a.ts)}</b><p>{a.text}</p></div>)}
  </details>);
}
