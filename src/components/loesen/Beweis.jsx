// 25.12.2026 · DER BEWEIS, IN DER ZEILE DES ERGEBNISSES (ZWILLING-SMART-3 ; Vertrag : lib/zwilling/loesen/beweis.js). « … 14:05 · geprüft », oder was noch fehlt ; die Person tut nichts dafür.
//  Der ganze Satz (« Gelöst um 14:05 · geprüft ») ist der Titel des Worts ; die Schritte stehen auf Wunsch darunter (Loesungen.jsx).
import { Fragment } from "react";
import { tt } from "../../i18n.js";
import { schrittWort } from "../../lib/zwilling/loesen/beweis.js";

const WORT = { liest: "Wird nachgelesen …", geprueft: "geprüft", ungelesen: "noch nicht geprüft" };
export function Schritte({ b }) { return <ul className="loes-schritte">{b.schritte.map((s) => <li key={s.id} data-da={s.da ? "ja" : "nein"}>{tt(schrittWort(s))}</li>)}</ul>; }

export default function Beweis({ b, neu }) {
  return <Fragment><span className="loes-gelesen" data-beweis={b.stand} data-rest={b.rest ? "" : undefined} title={b.satz}>{b.rest || (WORT[b.stand] ? tt(WORT[b.stand]) : b.satz)}</span>
    {b.stand === "ungelesen" ? <button type="button" className="loes-link" data-loesen="neu-lesen" onClick={(e) => { e.stopPropagation(); neu(); }}>{tt("Neu lesen")}</button> : null}</Fragment>;
}
