// ============================================================
//  Z1 · Q6 (13.12.2026) — le curseur libre du Leitstand (concept 15.6), clé zwilling:q6_konzept_1213.
//  ‹ semaine › : une semaine à la fois, de −ZURUECK à +VOR ; trois raccourcis (Vorwoche, Diese Woche, Nächste Woche).
//  Aucun <select>, aucune date à saisir. Positions : q6/zeitraum.js.
// ============================================================
import { tt } from "../../../i18n.js";
import { ZURUECK, VOR, versatz, wochenText } from "./zeitraum.js";

export function Zeitregler({ wert, setzen, heute, zu = false }) { /* zu : HF-TEXTE 14.12 (hotfix:anzeige_1214) — le lundi, « vorwoche » se dit « letzte abgeschlossene Woche » */
  const n = versatz(wert) ?? 0;
  const geh = (m) => setzen(m === 0 ? "woche" : m === -1 ? "vorwoche" : m === 1 ? "naechste" : `w:${m}`);
  return (
    <div className="zqz" role="group" aria-label={tt("Zeitraum")} data-versatz={n}>
      <button type="button" className="zqz-pfeil" aria-label={tt("Eine Woche zurück")} data-geste="zeit-zurueck" disabled={n <= -ZURUECK} onClick={() => geh(n - 1)}>‹</button>
      <span className="zqz-woche" aria-live="polite"><b>{wochenText(wert, heute)}</b><small>{zu ? tt("letzte abgeschlossene Woche") : n === 0 ? tt("diese Woche") : n < 0 ? `${tt("vor")} ${-n} ${tt(-n === 1 ? "Woche" : "Wochen")}` : `${tt("in")} ${n} ${tt(n === 1 ? "Woche" : "Wochen")} · ${tt("Vorschau")}`}</small></span>
      <button type="button" className="zqz-pfeil" aria-label={tt("Eine Woche vor")} data-geste="zeit-vor" disabled={n >= VOR} onClick={() => geh(n + 1)}>›</button>
      {n !== 0 ? <button type="button" className="zpl-knopf zqz-heute" data-geste="zeit-heute" onClick={() => geh(0)}>{tt("Diese Woche")}</button> : null}
    </div>
  );
}
