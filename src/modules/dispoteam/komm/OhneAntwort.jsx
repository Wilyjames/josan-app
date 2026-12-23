// A5-MITTEILUNGEN 23.12.2026 — « wer wartet auf Antwort » dans Team › Chats (ohneAntwort.js), clé komm:ohne_antwort_1223. Éteinte : rien.
import { tt } from "../../../i18n.js";
import { ohneAntwortSatz } from "./ohneAntwort.js";
import "./ohneAntwort.css";

/** La phrase du haut ; un clic montre exactement ces personnes, un second remet la liste. */
export default function OhneAntwort({ liste, an, onWahl }) {
  if (!liste || !liste.length) return null;
  return (
    <button type="button" className="km-wartet" aria-pressed={an} data-anker="team.ohne-antwort" onClick={() => onWahl(an ? "alle" : "wartet")}>
      <b>{tt(ohneAntwortSatz(liste))}</b><span>{tt(an ? "Alle Chats zeigen" : "Nur diese zeigen")}</span>
    </button>
  );
}
