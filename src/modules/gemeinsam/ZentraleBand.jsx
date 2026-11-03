// ============================================================
//  03.11.2026 · DIE BANDE EINER ZENTRALE — über jedem Schirm, der zu einer
//  Zentrale gehört : der Name der Zentrale, ihr Satz, und ihre Module als
//  Karten. Ein Klick = `go(view)`, derselbe Weg wie das Menü (Rechte
//  inklusive). Warum : `zentralen.js`.
//  Zweite Hand (Inhaber : « grossier … on doit se repérer ») : jedes Modul
//  trägt die Ikone, die es im Menü trägt — dasselbe Zeichen hier und dort ;
//  keine Nummer, kein Emoji. Das geöffnete Modul ist die goldene Karte.
// ============================================================
import { tt } from "../../i18n.js";
import { zentraleBand, EIGENER_KOPF } from "./zentralen.js";
import LinienIcon from "./LinienIcon.jsx";

export default function ZentraleBand({ view, nav, go }) {
  const z = zentraleBand(view, nav);
  if (!z) return null;
  return (
    <section className="zentrale no-print" data-anker={`zentrale.${z.id}`} aria-label={tt(z.titel)} data-kompakt={EIGENER_KOPF.includes(view) ? "ja" : undefined}>
      <div className="zentrale-kopf">
        <span className="zentrale-ic" aria-hidden="true"><LinienIcon name={z.linie} size={24} /></span>
        <div className="zentrale-text">
          <span className="zentrale-ueber">{tt("Zentrale")} · {z.glieder.length} {tt("Module")}</span>
          <h2 className="zentrale-titel">{tt(z.titel)}</h2>
          <p className="zentrale-satz">{tt(z.satz)}</p>
        </div>
      </div>
      <nav className="zentrale-glieder" aria-label={tt("Module der Zentrale")}>
        {z.glieder.map((g) => (
          <button key={g.view} type="button" className={"zentrale-glied" + (g.an ? " an" : "")} aria-current={g.an ? "page" : undefined}
            data-anker={`zentrale.${z.id}.${g.view}`} onClick={() => { if (!g.an && typeof go === "function") go(g.view); }}>
            <span className="zentrale-glied-ic" aria-hidden="true">{g.ikone}</span>
            <span className="zentrale-glied-text">
              <b className="zentrale-glied-t">{tt(g.label)}</b>
              <span className="zentrale-glied-u">{tt(g.unter)}</span>
            </span>
          </button>))}
      </nav>
    </section>);
}
