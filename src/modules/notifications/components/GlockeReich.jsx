// A5-MITTEILUNGEN 23.12.2026 — les réponses d'une cloche (infoStandard1223.js), clé glocke:info_standard_1223. Éteinte : rien ne se monte.
import { useContext, useState } from "react";
import { tt } from "../../../i18n.js";
import { infoStandardAn, reich } from "../infoStandard1223.js";
import { GlockeWochen } from "../glockeWochen.js";
import "./glockeReich.css";

export default function GlockeReich({ n, now }) {
  const [auf, setAuf] = useState(false); const weeks = useContext(GlockeWochen);
  if (!infoStandardAn()) return null;
  const { zeile, karte } = reich(n, { weeks, now });
  if (!zeile && !karte.length) return null;
  return (
    <div className="nc-reich" data-testid="glocke.reich">
      {zeile && <div className="nc-reich-z">{tt(zeile)}</div>}
      {karte.length > 0 && <button type="button" className="linkbtn nc-reich-b" aria-expanded={auf} onKeyDown={(e) => e.stopPropagation()}
        onClick={(e) => { e.stopPropagation(); setAuf((x) => !x); }}>{tt(auf ? "Weniger anzeigen" : "Warum und was tun?")}</button>}
      {auf && <dl className="nc-reich-k">{karte.map(([frage, antwort]) => <div key={frage}><dt>{tt(frage)}</dt><dd>{tt(antwort)}</dd></div>)}</dl>}
    </div>
  );
}
