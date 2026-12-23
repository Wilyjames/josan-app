// ressourcen:info_1223 — la ligne ouverte d'un Befund répond aux sept questions (Was, Wen, Seit wann, Warum, Folge, Was tun, Woher).
import { Fragment } from "react";
import { tt } from "../../../i18n.js";

export default function BefundAntworten({ l }) {
  return (
    <details className="zvh-warum zvh-warum-zeile" style={{ marginLeft: ".75rem" }} data-anker="zwilling.befund-antworten">
      <summary><span className="zvh-warum-t" style={{ display: "inline" }}>{tt("Alles dazu")}</span></summary>
      <dl className="zvh-gruende" style={{ display: "grid", gridTemplateColumns: "minmax(6.5rem,11rem) minmax(0,1fr)", gap: ".25rem .75rem" }}>
        {l.map((a) => <Fragment key={a.f}><dt style={{ color: "var(--tx-muted)" }}>{tt(a.f)}</dt><dd style={{ margin: 0 }}>{tt(a.t)}</dd></Fragment>)}
      </dl>
    </details>
  );
}
