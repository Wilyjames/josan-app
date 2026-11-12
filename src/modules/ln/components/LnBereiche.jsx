// ============================================================
//  03.11.2026 · Die fünf Bereiche des Moduls Leistungsnachweise, als
//  klickbare Karten über dem Reiterband. Warum und welche : `lnBereiche.js`.
//  Zweite Hand : dieselbe Form wie ModulBereiche (Linien-Ikone, Titel, Satz,
//  Zähler-Pastille ; der aktive Bereich ist die nachtblaue Karte) — keine
//  Nummer, kein Emoji, kein Randstrich. Die Reiter stehen im Tooltip.
// ============================================================
import { tt } from "../../../i18n.js";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import { LN_BEREICHE, ersterReiter } from "../lnBereiche.js";

export default function LnBereiche({ aktiv, zahlen = {}, da = () => true, onWahl, reiterLabel = {}, gruppen = LN_BEREICHE, erster = ersterReiter }) {   // LN-ORDRE W2 (12.11) : `gruppen`/`erster` = les quatre groupes de lnOrdre.js sous AN ; sans eux, les cinq Bereiche d'hier
  return (
    <nav className="ln-bereiche no-print" aria-label={tt("Bereiche des Moduls Leistungsnachweise")} data-anker="ln.bereiche">
      {gruppen.map((b) => {
        const an = b.id === aktiv;
        const n = zahlen[b.id] || 0;
        const reiter = b.segs.filter((s) => da(s)).map((s) => tt(reiterLabel[s] || s)).join(" · ");
        return (
          <button key={b.id} type="button" className={"ln-card ln-bereich" + (an ? " an" : "")} aria-pressed={an}
            title={reiter} data-anker={`ln.bereich-${b.id}`} onClick={() => onWahl && onWahl(erster(b.id, da))}>
            <span className="mod-bereich-ic"><LinienIcon name={b.icon} /></span>
            <span className="mod-bereich-text">
              <b className="ln-card-t">{tt(b.titel)}</b>
              <span className="fns ln-bereich-unter">{tt(b.unter)}</span>
            </span>
            {n > 0 && <span className="ln-bereich-zahl" title={`${n} ${tt("offen")}`} aria-label={`${n} ${tt("offen")}`}>{n}</span>}
          </button>);
      })}
    </nav>);
}
