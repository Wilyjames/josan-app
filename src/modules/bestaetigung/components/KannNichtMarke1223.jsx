// Z5 (23.12.2026, planung:absage_im_plan_1223, AUS : rien) — la case du Wochenplan dit « kann nicht », avec l'heure du message.
// Le motif ne se montre pas ici : il est dans les messages, pour qui a le droit de les lire.
import { tt } from "../../../i18n.js";

// Sur la carte de la semaine : l'icône seule, à la place de « nicht gesendet » (cartes de taille uniforme, HF8 17.11), les mots au survol.
const uhrVon = (absage) => { const t = new Date(absage.ts || ""); return isNaN(t) ? "" : t.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" }); };

export default function KannNichtMarke({ absage = null, karte = false }) {
  if (!absage) return null;
  const uhr = uhrVon(absage);
  if (karte) { const wort = tt("kann nicht") + (uhr ? ` ${uhr}` : ""); return <span className="wchip red" data-nicht-gesendet="absage" role="img" aria-label={wort} title={wort + " — " + tt("Hat „Kann nicht“ gemeldet. Steht noch im Plan, bis du Ersatz einträgst.")}>✋</span>; }
  return <span className="wchip red" data-anker="plan.kann-nicht" title={tt("Hat „Kann nicht“ gemeldet. Steht noch im Plan, bis du Ersatz einträgst.")}>{tt("kann nicht")}{uhr ? ` ${uhr}` : ""}</span>;
}
