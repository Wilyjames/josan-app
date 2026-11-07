// ============================================================
//  07.11.2026 · LAUF 4 · fenêtre MA — HEUTE : semaine Mo–So, « Neu in Team »,
//  « Alles zur Schicht » en lignes compactes (maquette v22). Purs : aucun hook.
// ============================================================
import { useEffect } from "react";
import { tt } from "../../../i18n.js";
import { stilEinsetzen } from "../stil.js";
import { alleszurSchichtZeilen } from "../logic.js";

export function HeuteWoche({ tage = [], onTag, onPlan, frei = false }) {
  useEffect(() => { stilEinsetzen(); }, []);
  const n = tage.reduce((s, t) => s + t.schichten.length, 0);
  return (
    <section className="sx-karte sx-woche mc-karte" data-anker="start.ma.woche" aria-labelledby="sx-ma-woche">
      <div className="mc-sec">
        <h3 className="sx-h" id="sx-ma-woche">{tt(frei ? "Ab morgen" : "Diese Woche")}</h3>
        <small data-anker="start.ma.woche.zahl">{n} {tt(n === 1 ? "Schicht" : "Schichten")}</small>
        {onPlan && <button type="button" className="mc-r" onClick={onPlan}>{tt("Zum Plan")}</button>}
      </div>
      <ol className="mc-woche" style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {tage.map((t) => {
          const s = t.schichten[0] || null;
          return (
            <li key={t.tag} data-anker="start.ma.tag" data-tag={t.tag} style={{ minWidth: 0 }}>
              <button type="button" className={"mc-tag" + (t.heute ? " heute" : "") + (s ? "" : " frei")} style={{ width: "100%" }}
                aria-current={t.heute ? "date" : undefined} onClick={() => onTag && onTag(t, s)}>
                {tt(t.kurz)}<b>{t.nr}</b><i>{s ? (s.baustelle || "—") + (t.schichten.length > 1 ? ` +${t.schichten.length - 1}` : "") : tt("frei")}</i>
              </button>
            </li>);
        })}
      </ol>
    </section>
  );
}

const zeitVon = (ts) => {
  const d = ts ? new Date(ts) : null; if (!d || isNaN(d)) return "";
  const heute = new Date(); const gestern = new Date(); gestern.setDate(heute.getDate() - 1);
  if (d.toDateString() === heute.toDateString()) return d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
  if (d.toDateString() === gestern.toDateString()) return tt("gestern");
  return d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" });
};

export function NeuInTeam({ nachrichten = [], ungelesen = 0, onTeam }) {
  useEffect(() => { stilEinsetzen(); }, []);
  return (
    <section className="mc-karte" data-anker="heute.neu-in-team">
      <div className="mc-sec"><h3>{tt("Neu in Team")}</h3>
        <small>{ungelesen > 0 ? `${ungelesen} ${tt("ungelesen")}` : tt("alles gelesen")}</small>
        {onTeam && <button type="button" className="mc-r" data-anker="heute.neu-in-team.oeffnen" onClick={onTeam}>{tt("Team öffnen")}</button>}</div>
      {nachrichten.length ? nachrichten.map((m) => (
        <div key={m.id} className="mc-msg" data-anker="heute.neu-in-team.msg">
          <span className="mc-av" aria-hidden="true">D</span>
          <span className="mc-tx"><b>{tt("Disposition")}</b><span>{zeitVon(m.ts)}</span><p>{m.text || ""}</p></span>
        </div>)) : <p className="mc-lead">{tt("Noch keine Nachrichten.")}</p>}
    </section>
  );
}

export function AllesZurSchicht({ ms, chatUngelesen = 0, onChat }) {
  useEffect(() => { stilEinsetzen(); }, []);
  const zeilen = alleszurSchichtZeilen(ms, { chatUngelesen });
  if (!zeilen.length) return null;
  const geh = (z) => {
    if (!z.ziel) { if (onChat) onChat(); return; }
    try { const el = document.querySelector(`[data-anker="${z.ziel}"]`) || document.querySelector('[data-anker="sakra-mappe"]');
      if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "start" }); } catch { /* rien */ }
  };
  return (
    <section className="mc-karte" data-anker="heute.alles-zur-schicht">
      <div className="mc-sec"><h3>{tt("Alles zur Schicht")}</h3><small>{ms.einsatz.baustelle}</small></div>
      {zeilen.map((z) => (
        <button key={z.k} type="button" className="mc-zeile" data-anker="heute.alles-zur-schicht.zeile" data-k={z.k} onClick={() => geh(z)}>
          <span className="mc-ic" aria-hidden="true">{z.ic}</span>
          <span className="mc-tx"><b>{tt(z.t)}</b><small>{z.s}</small></span>
          {z.n > 0 && <span className={"mc-cnt" + (z.dringend ? " u" : "")}>{z.n}</span>}
          <span aria-hidden="true">›</span>
        </button>))}
    </section>
  );
}

/** « Heute frei » (maquette v22) : pas de Schicht aujourd'hui ; la porte vers la prochaine. */
export function HeuteFrei({ naechste = null, onPlan = null }) {
  useEffect(() => { stilEinsetzen(); }, []);
  const text = naechste ? [naechste.wochentag, naechste.von, naechste.baustelle].filter(Boolean).join(" · ") : "";
  return (
    <section className="mc-held" data-anker="heute.frei">
      <div className="mc-k">{tt("Heute")}</div>
      <h2>{tt("Heute frei")}</h2>
      <p className="mc-hp">{tt("Erhol dich gut. Nichts mit Frist heute.")}</p>
      {naechste ? <div className="mc-acts">
        {onPlan ? <button type="button" className="mc-btn" data-anker="start.ma.naechste" onClick={onPlan}>📅 {tt("Nächste Schicht")}: {text}</button>
          : <span className="mc-btn" data-anker="start.ma.naechste">📅 {tt("Nächste Schicht")}: {text}</span>}
      </div> : <p className="mc-lead">{tt("Keine Schicht geplant")}</p>}
    </section>
  );
}
