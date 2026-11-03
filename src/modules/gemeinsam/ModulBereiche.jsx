// ============================================================
//  03.11.2026 · Die Bereiche eines Moduls als klickbare Karten (Material,
//  Material-QR ; das LN-Modul hat LnBereiche.jsx, dieselbe Form).
//  Farben : ln-card + Jetons (styles/modulPremium.js), keine eigene Farbe.
// ============================================================
import { tt } from "../../i18n.js";
import { ersterReiterIn } from "./modulBereiche.js";

export default function ModulBereiche({ bereiche = [], aktiv, zahlen = {}, da = () => true, onWahl, reiterLabel = {}, anker = "modul" }) {
  return (
    <nav className="mod-bereiche no-print" aria-label={tt("Bereiche")} data-anker={`${anker}.bereiche`}>
      {bereiche.map((b, i) => {
        const an = b.id === aktiv;
        const n = zahlen[b.id] || 0;
        const reiter = b.segs.filter((s) => da(s));
        return (
          <button key={b.id} type="button" className={"ln-card mod-bereich" + (an ? " an" : "")} aria-pressed={an}
            data-anker={`${anker}.bereich-${b.id}`} onClick={() => onWahl && onWahl(ersterReiterIn(bereiche, b.id, da))}>
            <span className="mod-bereich-kopf">
              <span className="ln-card-tag">{String(i + 1).padStart(2, "0")}</span>
              <b className="ln-card-t">{tt(b.titel)}</b>
            </span>
            {n > 0 && <span className="mod-bereich-zahl" title={`${n} ${tt("offen")}`} aria-label={`${n} ${tt("offen")}`}>{n}</span>}
            <span className="fns mod-bereich-unter">{tt(b.unter)}</span>
            <span className="mod-bereich-reiter">{reiter.map((s) => tt(reiterLabel[s] || s)).join(", ")}</span>
          </button>);
      })}
    </nav>);
}
