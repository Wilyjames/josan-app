// 25.12.2026 (ordre du Chef : « changer les dates pour voir les changements dans chaque module ») — Finanzen › « Zeit & Trend » zeigt immer alle Monate : eine andere Woche oder ein anderer Monat steht darum als eigene Zeile darüber, mit ihren Zahlen.
// Im laufenden Monat und in der laufenden Woche : nichts, wie vorher. Die Regel : ../kopfZeit1225.js.
import { tt } from "../../../i18n.js"; import { euro, stundenStd } from "../../../lib/format.js";
export default function FinanzenZeit({ kopf, std, ein }) {
  if (!kopf || !kopf.andere) return null;
  return (<p className="hint" role="status" data-anker="finanzen.gewaehlte-zeit"><b>{kopf.titel}</b>: {stundenStd(std)} · {tt("eingegangen")} {euro(ein)}. {tt("Darunter stehen alle Monate und Wochen.")}</p>);
}
