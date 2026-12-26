// Z3 · 26.12.2026 — ein Befund, der ohne Netz gedrückt und später vom Server abgelehnt wurde : er steht hier mit seinem Grund, bis die Person ihn weglegt (befundWarten1226.js).
import { useSyncExternalStore } from "react";
import { tt } from "../../../i18n.js";
import { C } from "../../../styles.js";
import { durchMeta } from "../logic.js";
import { aufBefunde, befundeHier, befundVerwerfen } from "../befundWarten1226.js";

const stand = () => { const l = befundeHier().filter((e) => e.fehler); return l.length ? JSON.stringify(l) : ""; };
export default function BefundWartetHinweis() {
  const roh = useSyncExternalStore(aufBefunde, stand, () => ""); if (!roh) return null;
  return JSON.parse(roh).map((e) => (
    <div key={e.id} className="hint" role="alert" data-anker="durchfuehrung.befund-abgelehnt" style={{ borderLeft: `3px solid ${C.red}`, display: "flex", flexWrap: "wrap", gap: "var(--sp-2)", alignItems: "center" }}>
      <span style={{ flex: "1 1 260px" }}><b>{tt("Nicht gespeichert")}: {tt(durchMeta(e.args.status).label)}</b> · {e.args.name}{e.args.datumLabel ? ` · ${e.args.datumLabel}` : ""}{e.args.baustelle ? ` · ${e.args.baustelle}` : ""}<br />{tt(e.fehler)}</span>
      <button type="button" className="btn-mini" onClick={() => befundVerwerfen(e.id)}>{tt("Verwerfen")}</button>
    </div>));
}
