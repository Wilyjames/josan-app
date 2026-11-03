// ============================================================
//  03.11.2026 · Die fünf Bereiche des Moduls Leistungsnachweise, als
//  klickbare Karten über dem Reiterband. Warum und welche : `lnBereiche.js`.
//  Farben und Formen sind die des Moduls (`ln-card`, `ln-card-tag`,
//  `wchip`, Palette C) — keine eigene Farbe.
// ============================================================
import { tt } from "../../../i18n.js";
import { C } from "../../../styles.js";
import { LN_BEREICHE, ersterReiter } from "../lnBereiche.js";

export default function LnBereiche({ aktiv, zahlen = {}, da = () => true, onWahl, reiterLabel = {} }) {
  return (
    <nav className="ln-bereiche no-print" aria-label={tt("Bereiche des Moduls Leistungsnachweise")} data-anker="ln.bereiche">
      {LN_BEREICHE.map((b, i) => {
        const an = b.id === aktiv;
        const n = zahlen[b.id] || 0;
        const reiter = b.segs.filter((s) => da(s));
        return (
          <button key={b.id} type="button" className={"ln-card ln-bereich" + (an ? " an" : "")} aria-pressed={an}
            data-anker={`ln.bereich-${b.id}`} style={{ borderLeftColor: an ? C.prim : undefined }}
            onClick={() => onWahl && onWahl(ersterReiter(b.id, da))}>
            <span className="ln-bereich-kopf">
              <span className="ln-card-tag">{String(i + 1).padStart(2, "0")}</span>
              <b className="ln-card-t">{b.ic} {tt(b.titel)}</b>
              {n > 0 && <span className="wchip amber ln-bereich-zahl" aria-label={`${n} ${tt("offen")}`}>{n} {tt("offen")}</span>}
            </span>
            <span className="fns ln-bereich-unter">{tt(b.unter)}</span>
            <span className="ln-bereich-reiter">{reiter.map((s) => tt(reiterLabel[s] || s)).join(", ")}</span>
          </button>);
      })}
    </nav>);
}
