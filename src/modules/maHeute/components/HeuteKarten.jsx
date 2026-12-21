// ============================================================
//  07.11.2026 · LAUF 4 · fenêtre MA — HEUTE : semaine Mo–So, « Neu in Team »,
//  « Alles zur Schicht » en lignes compactes (maquette v22). Purs : aucun hook.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { stilEinsetzen } from "../stil.js";
import { alleszurSchichtZeilen } from "../logic.js"; import { dialogA11y } from "../../../lib/dialogFokus.js"; import { barrierefreiAn } from "../../gemeinsam/barrierefrei.js"; import { sheetOeffnen } from "../../ma-design/sheetFokus.js";   // J4 (14.11) : focus dans le panneau, Tab piege, focus rendu au bouton ; tout sous ui:barrierefrei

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

export function NeuInTeam({ nachrichten = null, eintraege = null, ungelesen = 0, onTeam, nichtGelesen = false }) {
  useEffect(() => { stilEinsetzen(); }, []);
  const L = eintraege || (nachrichten || []).map((m) => ({ id: m.id, art: "dispo", wer: "Disposition", wo: "", text: m.text || "", ts: m.ts }));
  const AV = { dispo: "D", baustelle: "B", abteilung: "A" };
  return (
    <section className="mc-karte" data-anker="heute.neu-in-team">
      <div className="mc-sec"><h3>{tt("Neu in Team")}</h3>
        <small>{ungelesen > 0 ? `${ungelesen} ${tt("ungelesen")}` : tt("alles gelesen")}</small>
        {onTeam && <button type="button" className="mc-r" data-anker="heute.neu-in-team.oeffnen" onClick={onTeam}>{tt("Team öffnen")}</button>}</div>
      {L.length ? L.map((m) => (
        <div key={m.id} className="mc-msg" data-anker="heute.neu-in-team.msg" data-art={m.art}>
          <span className="mc-av" aria-hidden="true">{AV[m.art] || "•"}</span>
          <span className="mc-tx"><b>{tt(m.wer)}{m.wo ? ` · ${m.wo}` : ""}</b><span>{zeitVon(m.ts)}</span><p>{m.text}</p></span>
        </div>)) : nichtGelesen ? <p className="mc-lead" data-anker="heute.neu-in-team.nicht-gelesen">{tt("Nachrichten nicht gelesen.")}</p> : <p className="mc-lead">{tt("Noch keine Nachrichten.")}</p>}
    </section>
  );
}

/** Le panneau d'une ligne : ce que la Mappe sait de cette section, lu tel quel. */
function SchichtPanelInhalt({ k, ms, onDokument }) {
  const liste = (x) => (x && Array.isArray(x.liste) ? x.liste : []);
  const e = ms.einsatz || {};
  if (k === "kontakte") {
    const L = liste(ms.kontakte);
    return L.length ? <ul className="mc-pl">{L.map((x, i) => (
      <li key={i} data-anker="heute.panel.kontakt"><b>{x.name || tt("ohne Namen")}</b>{x.label ? <small> · {tt(x.label)}</small> : null}
        {x.telefon ? <a className="mc-btn" href={`tel:${String(x.telefon).replace(/\s+/g, "")}`}>📞 {x.telefon}</a> : <small> · {tt("keine Nummer hinterlegt")}</small>}</li>))}</ul>
      : <p className="mc-lead">{tt("Für diese Schicht ist kein Kontakt hinterlegt.")}</p>;
  }
  if (k === "hinweise") {
    const L = liste(ms.hinweise);
    return L.length ? <ul className="mc-pl">{L.map((h, i) => (
      <li key={i} data-anker="heute.panel.hinweis">{h.kritisch ? "⚠ " : ""}{h.text}{h.kategorieLabel ? <small> · {tt(h.kategorieLabel)}</small> : null}</li>))}</ul>
      : <p className="mc-lead">{tt("Für diese Schicht ist kein Hinweis hinterlegt.")}</p>;
  }
  if (k === "massnahme") {
    const F = [["Baustelle", e.baustelle], ["Kunde", e.kunde], ["A-Nr.", e.anr], ["Funktion", e.funktion], ["Treffpunkt", e.treffpunkt], ["Ansprechpartner", e.ansprechpartner], ["Uhrzeit", e.uhrzeit]].filter(([, v]) => v);
    return <dl className="mc-dl">{F.map(([t, v]) => <div key={t}><dt>{tt(t)}</dt><dd>{v}</dd></div>)}</dl>;
  }
  if (k === "dokumente") {
    const L = liste(ms.dokumente);
    return L.length ? <ul className="mc-pl">{L.map((d) => (
      <li key={d.id || d.wort} data-anker="heute.panel.dokument"><b>{tt(d.wort || "Dokument")}</b>
        {d.version ? <small> · {tt("Version")} {d.version}</small> : null}
        {onDokument && d.id ? <button type="button" className="mc-mini" onClick={() => onDokument(d.id)}>
          {Array.isArray(d.fuerMich) && d.fuerMich.length && d.offen > 0 ? tt("Öffnen und unterschreiben") : tt("Öffnen")}</button> : null}</li>))}</ul>
      : <p className="mc-lead">{tt("Für diese Schicht liegt kein Dokument vor.")}</p>;
  }
  if (k === "material") {
    const m = ms.material || {};
    const P = Array.isArray(m.posten) ? m.posten : (Array.isArray(m.erwartet) ? m.erwartet.map((x) => ({ name: typeof x === "string" ? x : (x && x.name) || "" })) : []);
    return P.length ? <ul className="mc-pl">{P.map((p, i) => (
      <li key={i} data-anker="heute.panel.material"><b>{p.name}</b>{p.menge != null ? <small> · {p.menge}{p.einheit ? " " + p.einheit : ""}</small> : null}</li>))}</ul>
      : <p className="mc-lead">{tt("Für diese Schicht ist kein Material geplant.")}</p>;
  }
  return null;
}

export function AllesZurSchicht({ ms, chatUngelesen = 0, onChat, onDokument, startOffen = null }) {
  useEffect(() => { stilEinsetzen(); }, []);
  const [offen, setOffen] = useState(startOffen);
  const xRef = useRef(null), zuRef = useRef(null);   // P104 (ORDRES-LOT-16 l.188) : le focus entre dans la feuille et revient au bouton a la fermeture
  useEffect(() => { zuRef.current = () => setOffen(null); });   // la fermeture DU MOMENT, hors rendu (jamais l'ancienne fonction)
  useEffect(() => {
    if (!offen || typeof document === "undefined") return undefined;
    if (barrierefreiAn()) return sheetOeffnen({ doc: document, zuRef, knopf: xRef.current });   // EIN : une seule ecoute d'Echap pour la vie de la feuille, focus sur « Schliessen », rendu a l'element d'avant
    const esc = (ev) => { if (ev.key === "Escape") setOffen(null); }; document.addEventListener("keydown", esc); return () => document.removeEventListener("keydown", esc);   // AUS : l'Echap d'aujourd'hui, mot pour mot
  }, [offen]);
  const zeilen = alleszurSchichtZeilen(ms, { chatUngelesen });
  if (!zeilen.length) return null;
  const z0 = offen ? zeilen.find((z) => z.k === offen) : null;
  return (
    <section className="mc-karte" data-anker="heute.alles-zur-schicht">
      <div className="mc-sec"><h3>{tt("Alles zur Schicht")}</h3><small>{ms.einsatz.baustelle}</small></div>
      {zeilen.map((z) => (
        <button key={z.k} type="button" className="mc-zeile" data-anker="heute.alles-zur-schicht.zeile" data-k={z.k}
          aria-haspopup={z.k === "chat" ? undefined : "dialog"}
          onClick={() => { if (z.k === "chat") { if (onChat) onChat(); } else setOffen(z.k); }}>
          <span className="mc-ic" aria-hidden="true">{z.ic}</span>
          <span className="mc-tx"><b>{tt(z.t)}</b><small>{z.s}</small></span>
          {z.n > 0 && <span className={"mc-cnt" + (z.dringend ? " u" : "")}>{z.n}</span>}
          <span aria-hidden="true">›</span>
        </button>))}
      {z0 && <div className="mc-sheet-grund" data-anker="heute.panel" role="presentation" onClick={(ev) => { if (ev.target === ev.currentTarget) setOffen(null); }}>
        <div className="mc-sheet" role="dialog" aria-modal="true" aria-label={tt(z0.t)} data-k={z0.k} {...dialogA11y(tt(z0.t))}>
          <div className="mc-sec"><h3><span aria-hidden="true">{z0.ic}</span> {tt(z0.t)}</h3><small>{ms.einsatz.baustelle}</small>
            <button type="button" className="mc-r" data-anker="heute.panel.schliessen" ref={xRef} onClick={() => setOffen(null)}>{tt("Schließen")}</button></div>
          <SchichtPanelInhalt k={z0.k} ms={ms} onDokument={onDokument ? (id) => { setOffen(null); onDokument(id); } : null} />
        </div>
      </div>}
    </section>
  );
}

/** « Heute frei » (maquette v22) : pas de Schicht aujourd'hui ; la porte vers la prochaine.
 *  `fristHeute` (fristHeuteZahl) : 0 → « Nichts mit Frist heute » ; n → « n mit Frist heute » ;
 *  null (on ne sait pas) → seulement « Erhol dich gut. ». Jamais une phrase en dur sans donnée. */
export function HeuteFrei({ naechste = null, onPlan = null, fristHeute = null }) {
  useEffect(() => { stilEinsetzen(); }, []);
  const text = naechste ? [naechste.wochentag, naechste.von, naechste.baustelle].filter(Boolean).join(" · ") : "";
  return (
    <section className="mc-held" data-anker="heute.frei">
      <div className="mc-k">{tt("Heute")}</div>
      <h2>{tt("Heute frei")}</h2>
      {fristHeute === 0 ? <p className="mc-hp" data-anker="heute.frei.frist" data-n="0">{tt("Erhol dich gut. Nichts mit Frist heute.")}</p>
        : <p className="mc-hp">{tt("Erhol dich gut.")}{fristHeute > 0
          ? <> <b className="mc-frist" data-anker="heute.frei.frist" data-n={fristHeute}>{fristHeute} {tt("mit Frist heute")}</b></> : null}</p>}
      {naechste ? <div className="mc-acts">
        {onPlan ? <button type="button" className="mc-btn" data-anker="start.ma.naechste" onClick={onPlan}>📅 {tt("Nächste Schicht")}: {text}</button>
          : <span className="mc-btn" data-anker="start.ma.naechste">📅 {tt("Nächste Schicht")}: {text}</span>}
      </div> : <p className="mc-lead">{tt("Keine Schicht geplant")}</p>}
    </section>
  );
}

export default HeuteWoche;
