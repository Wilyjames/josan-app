// 25.12.2026 · DER BEWEIS, EINE ZEILE UNTER DEM ERGEBNIS (ZWILLING-SMART-3 ; Vertrag : lib/zwilling/loesen/beweis.js). « Gelöst um 14:05 · geprüft », oder was noch fehlt ; die Person tut nichts dafür.
import { tt } from "../../i18n.js";
import { schrittWort } from "../../lib/zwilling/loesen/beweis.js";

export default function Beweis({ b, neu }) {
  if (b.stand === "liest") return <p className="loes-w" role="status" data-beweis="liest">{tt(b.satz)}</p>;
  return (
    <div className="loes-beweis" data-beweis={b.stand}>
      <p className="loes-w" role="status">{b.stand === "geprueft" ? <b>{b.satz}</b> : b.satz}{b.stand === "ungelesen" ? <button type="button" className="loes-weg" data-loesen="neu-lesen" onClick={(e) => { e.stopPropagation(); neu(); }}>{tt("Neu lesen")}</button> : null}</p>
      {b.schritte.length > 1 ? <ul>{b.schritte.map((s) => <li key={s.id} data-da={s.da ? "ja" : "nein"}>{tt(schrittWort(s))}</li>)}</ul> : null}
    </div>
  );
}
