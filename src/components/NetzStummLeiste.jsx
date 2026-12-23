// MA-TELEFON 23.12.2026 — la ligne « Netz antwortet nicht » (règle : lib/netzStumm1223.js).
import { tt } from "../i18n.js";
export default function NetzStummLeiste({ klasse, stil, mehr = null }) {
  return (
    <div className={klasse} role="status" style={stil} data-anker="netz-stumm">
      <span className="off-punkt" />
      <b>{tt("Netz antwortet nicht")}</b>
      <span>{tt("Deine Eingaben sind gespeichert und werden automatisch gesendet.")}</span>{mehr}
    </div>);
}
