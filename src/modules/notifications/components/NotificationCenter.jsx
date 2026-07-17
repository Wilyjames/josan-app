// ============================================================
//  NotificationCenter — liste groupée « Zu erledigen » / « Infos »
//  (PLAN-V2 §5). Priorités visuelles : liseré gauche + pastille
//  (kritisch=rouge, wichtig=ambre, info=neutre), accusé de lecture
//  obligatoire pour kritisch, filtre Tag/Woche/Monat, i18n via tt().
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { gruppiere, filterePeriode, relZeit, relFrist, istOffen } from "../logic.js";

const PERIODEN = [["tag", "Heute"], ["woche", "Woche"], ["monat", "Monat"], ["alle", "Alle"]];

function Eintrag({ n, now, onOeffnen, onBestaetigen }) {
  const offen = istOffen(n);
  const frist = offen && n.deadline ? relFrist(n.deadline, now) : null;
  return (
    <div
      className={"nc-item p-" + (n.prioritaet || "info") + (offen ? "" : " erledigt")}
      role="button" tabIndex={0}
      onClick={() => onOeffnen(n)}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOeffnen(n); } }}>
      <span className="nc-dot" aria-hidden="true" />
      <div className="nc-main">
        <div className="nc-t">
          <span>{tt(n.titel)}</span>
          {!n.gelesen_am && <i className="nc-neu" title={tt("Ungelesen")} />}
        </div>
        {n.text && <div className="nc-x">{tt(n.text)}</div>}
        <div className="nc-meta">
          <span className="nc-zeit">{relZeit(n.created_at, now)}</span>
          {frist && <span className={"nc-frist" + (frist.ueber ? " ueber" : "")}>⏱ {frist.text}</span>}
        </div>
        {n.prioritaet === "kritisch" && !n.bestaetigt_am && (
          <button className="nc-ack"
            onClick={(e) => { e.stopPropagation(); onBestaetigen(n.id); }}>
            ✓ {tt("Zur Kenntnis genommen")}
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Centre de notifications (contenu du panneau de la cloche).
 * `onOeffnen(n)` : marquer lue + naviguer vers l'élément concerné.
 */
export default function NotificationCenter({ list, laedt, onOeffnen, onBestaetigen, onAlleGelesen, onClose }) {
  const [periode, setPeriode] = useState("woche");
  const now = new Date();
  const gefiltert = filterePeriode(list || [], periode, now);
  const { zuErledigen, infos } = gruppiere(gefiltert);
  const ungelesen = (list || []).some((n) => !n.gelesen_am);

  return (
    <div className="ncenter">
      <div className="nc-head">
        <b>{tt("Benachrichtigungen")}</b>
        {ungelesen && (
          <button className="nc-alle" onClick={onAlleGelesen}>{tt("Alle als gelesen markieren")}</button>
        )}
        {onClose && (
          <button className="nc-close" aria-label={tt("Schließen")} title={tt("Schließen")} onClick={onClose}>✕</button>
        )}
      </div>
      <div className="nc-filter" role="tablist" aria-label={tt("Zeitraum")}>
        {PERIODEN.map(([k, lbl]) => (
          <button key={k} className={periode === k ? "on" : ""} role="tab"
            aria-selected={periode === k} onClick={() => setPeriode(k)}>{tt(lbl)}</button>
        ))}
      </div>
      <div className="nc-body">
        {laedt && <div className="nc-leer">…</div>}
        {!laedt && !gefiltert.length && (
          <div className="nc-leer"><b>🔔</b>{tt("Keine Benachrichtigungen")}</div>
        )}
        {zuErledigen.length > 0 && (
          <div className="nc-sec">{tt("Zu erledigen")}<i>{zuErledigen.length}</i></div>
        )}
        {zuErledigen.map((n) => (
          <Eintrag key={n.id} n={n} now={now} onOeffnen={onOeffnen} onBestaetigen={onBestaetigen} />
        ))}
        {infos.length > 0 && <div className="nc-sec">{tt("Infos")}</div>}
        {infos.map((n) => (
          <Eintrag key={n.id} n={n} now={now} onOeffnen={onOeffnen} onBestaetigen={onBestaetigen} />
        ))}
      </div>
    </div>
  );
}
