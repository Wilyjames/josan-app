// ============================================================
//  03.11.2026 · DIE BANDE EINER ZENTRALE — über jedem Schirm, der zu einer
//  Zentrale gehört : der Name der Zentrale, ihr Satz, und ihre Module als
//  Karten (das gewählte unterstrichen in Gold). Ein Klick = `go(view)`,
//  derselbe Weg wie das Menü (Rechte inklusive). Warum : `zentralen.js`.
// ============================================================
import { tt } from "../../i18n.js";
import { zentraleSicht } from "./zentralen.js";

export default function ZentraleBand({ view, nav, go }) {
  const z = zentraleSicht(view, nav);
  if (!z) return null;
  return (
    <section className="zentrale no-print" data-anker={`zentrale.${z.id}`} aria-label={tt(z.titel)}>
      <div className="zentrale-kopf">
        <span className="zentrale-ic" aria-hidden="true">{z.ic}</span>
        <div className="zentrale-text">
          <span className="zentrale-ueber">{tt("Zentrale")} · {z.glieder.length} {tt("Module")}</span>
          <h2 className="zentrale-titel">{tt(z.titel)}</h2>
          <p className="zentrale-satz">{tt(z.satz)}</p>
        </div>
      </div>
      <nav className="zentrale-glieder" aria-label={tt("Module der Zentrale")}>
        {z.glieder.map((g, i) => (
          <button key={g.view} type="button" className={"zentrale-glied" + (g.an ? " an" : "")} aria-current={g.an ? "page" : undefined}
            data-anker={`zentrale.${z.id}.${g.view}`} onClick={() => { if (!g.an && typeof go === "function") go(g.view); }}>
            <span className="zentrale-glied-nr">{String(i + 1).padStart(2, "0")}</span>
            <b className="zentrale-glied-t">{tt(g.label)}</b>
            <span className="zentrale-glied-u">{tt(g.unter)}</span>
          </button>))}
      </nav>
    </section>);
}
