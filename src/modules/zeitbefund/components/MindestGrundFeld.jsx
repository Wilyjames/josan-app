// ============================================================
//  09.11.2026 · LN-OPTIMIERUNG ⑨ — DER RAPPEL UND DER GRUND UNTER DEM 8-H-MINIMUM (Abrechnung des Lohn-Managers).
//  Erscheint im Formular der Abrechnung, sobald die Minuten unter 8 h liegen und der Tag den Boden öffnen würde
//  (lohn/mindestGrund.js#mindestGrundPflicht — dieselbe Regel wie die Porte). Ohne Grund bleibt « Abrechnen »
//  gesperrt ; die Porte verweigert ebenso. Eigene Datei : Zeiterfassung.jsx wird mit Zeilennummern zitiert.
// ============================================================
import GeduldigesFeld from "../../../components/GeduldigesFeld.jsx";
import { tt } from "../../../i18n.js";
import { MINDEST_OHNE_GRUND, MINDEST_GRUND_HINWEIS } from "../../lohn/mindestGrund.js";

export default function MindestGrundFeld({ value = "", onCommit }) {
  return (
    <div className="ze-abr-feld ze-abr-feld-breit" data-anker="ze-abr-mindest">
      <div className="hint orange" data-anker="ze-abr-mindest-hinweis" role="alert">
        <b>{tt(MINDEST_OHNE_GRUND)}</b>
        <div className="fns" style={{ marginTop: 4 }}>{tt(MINDEST_GRUND_HINWEIS)}</div>
      </div>
      <label className="ze-abr-feld ze-abr-feld-breit" style={{ marginTop: 6 }}>
        <span className="ze-abr-l">{tt("Grund (unter 8 Std.)")}</span>
        <GeduldigesFeld value={value} ankerName="ze-abr-eingabe-mindest-grund" mehrzeilig sichern pauseMs={300}
          className="inp ze-inp" aria-label={tt("Grund (unter 8 Std.)")}
          placeholder={tt("Warum weniger als 8 Std.? (Pflicht)")}
          onCommit={onCommit} />
      </label>
    </div>
  );
}
