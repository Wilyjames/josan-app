// ============================================================
//  03.11.2026 · Die Bereiche eines Moduls als klickbare Karten (Material,
//  Material-QR, Kraftstoff, Unterkunft, Mitteilungen ; das LN-Modul hat
//  LnBereiche.jsx, dieselbe Form). Zweite Hand (Inhaber : « grossier, mal
//  aligné ») : keine Nummern 01/02 mehr (es ist keine Reihenfolge), kein
//  Emoji — eine Linien-Ikone aus der Familie des Menüs, der Titel, ein
//  Satz, der Zähler als Pastille. Der aktive Bereich ist die nachtblaue
//  Karte : der Zustand liegt in der Form, nicht in einem Randstrich.
//  Die Reiter des Bereichs stehen im Tooltip ; das Reiterband darunter
//  zeigt sie ohnehin.
// ============================================================
import { tt } from "../../i18n.js";
import { ersterReiterIn } from "./modulBereiche.js";
import LinienIcon from "./LinienIcon.jsx";

export default function ModulBereiche({ bereiche = [], aktiv, zahlen = {}, da = () => true, onWahl, reiterLabel = {}, anker = "modul" }) {
  return (
    <nav className="mod-bereiche no-print" aria-label={tt("Bereiche")} data-anker={`${anker}.bereiche`}>
      {bereiche.map((b) => {
        const an = b.id === aktiv;
        const n = zahlen[b.id] || 0;
        const reiter = b.segs.filter((s) => da(s)).map((s) => tt(reiterLabel[s] || s)).join(" · ");
        return (
          <button key={b.id} type="button" className={"ln-card mod-bereich" + (an ? " an" : "")} aria-pressed={an}
            title={reiter} data-anker={`${anker}.bereich-${b.id}`} onClick={() => onWahl && onWahl(ersterReiterIn(bereiche, b.id, da))}>
            <span className="mod-bereich-ic"><LinienIcon name={b.icon} /></span>
            <span className="mod-bereich-text">
              <b className="ln-card-t">{tt(b.titel)}</b>
              <span className="fns mod-bereich-unter">{tt(b.unter)}</span>
            </span>
            {n > 0 && <span className="mod-bereich-zahl" title={`${n} ${tt("offen")}`} aria-label={`${n} ${tt("offen")}`}>{n}</span>}
          </button>);
      })}
    </nav>);
}
