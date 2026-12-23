// Z5 (23.12.2026, planung:absage_im_plan_1223, AUS : rien) — la case du Wochenplan dit « kann nicht », avec l'heure du message.
// Le motif ne se montre pas ici : il est dans les messages, pour qui a le droit de les lire.
import { tt } from "../../../i18n.js";

export default function KannNichtMarke({ absage = null }) {
  if (!absage) return null;
  const t = new Date(absage.ts || ""), uhr = isNaN(t) ? "" : t.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" });
  return <span className="wchip red" data-anker="plan.kann-nicht" title={tt("Hat „Kann nicht“ gemeldet. Steht noch im Plan, bis du Ersatz einträgst.")}>{tt("kann nicht")}{uhr ? ` ${uhr}` : ""}</span>;
}
