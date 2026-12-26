// SMART-1 · 26.12.2026 (audit:meldung_1226, AUS) — « Meldung vorbereiten » in der Akte, unter der Audit-Probe : der Text an den Auftraggeber, zum Ändern, Kopieren oder Öffnen im E-Mail-Programm.
// Die App sendet nichts und speichert nichts. Ohne gezogene Probe zieht der Knopf sie zuerst (`ziehen`), mit derselben Lesung wie « Audit-Probe ».
import { useState } from "react";
import { tt } from "../../../i18n.js";
import "../auditMeldung1226.css";
import { auditMeldung, meldungMail } from "../../../lib/audit/meldung1226.js";

export default function AuditMeldung({ probe = null, paket = null, ziehen = null, laeuft = false }) {
  const [offen, setOffen] = useState(false), [eigen, setEigen] = useState(null), [kopiert, setKopiert] = useState("");
  const neu = offen ? auditMeldung({ probe, paket }) : null, m = eigen || neu, alt = !!eigen && !!neu && eigen.aus !== neu.text;
  const auf = () => { setOffen(true); setKopiert(""); if (!probe && ziehen) ziehen(); };
  const aendern = (feld, wert) => { setKopiert(""); setEigen({ ...m, aus: eigen ? eigen.aus : neu.text, [feld]: wert }); };
  const kopieren = async () => { try { await navigator.clipboard.writeText(`${m.betreff}\n\n${m.text}`); setKopiert("ja"); } catch { setKopiert("nein"); } };
  if (!offen) return <div className="akt-akt"><button type="button" className="akt-mehr" data-anker="akte.audit-meldung-vorbereiten" onClick={auf} disabled={laeuft} title={tt("Den Text an den Auftraggeber aus der Audit-Probe schreiben. Gesendet wird nichts.")}>{tt("Meldung vorbereiten")}</button></div>;
  return (
    <div className="akt-meldung" data-anker="akte.audit-meldung" aria-busy={laeuft && !m}>
      <b>{tt("Meldung an den Auftraggeber")}</b>
      {!m ? <p className="akt-hinweis" role="status">{tt(laeuft ? "Die Audit-Probe wird gezogen …" : "Ohne Audit-Probe gibt es noch keinen Text.")}</p> : <>
        {neu && neu.intern.length ? <div className="akt-meldung-intern" data-anker="akte.audit-meldung-intern"><p>{tt("Vor dem Senden klären. Das steht nicht im Text:")}</p><ul>{neu.intern.map((t) => <li key={t}>{t}</li>)}</ul></div> : null}
        <label>{tt("Betreff")}<textarea className="inp akt-meldung-betreff" rows={2} value={m.betreff} onChange={(e) => aendern("betreff", e.target.value.replace(/\s*\n\s*/gu, " "))} /></label>
        <label>{tt("Text")}<textarea className="inp akt-meldung-text" rows={14} value={m.text} onChange={(e) => aendern("text", e.target.value)} /></label>
        {alt && <p className="akt-hinweis" role="status">{tt("Die Audit-Probe ist neuer als dein Text.")} <button type="button" className="btn-ghost sm" data-anker="akte.audit-meldung-neu" onClick={() => { setEigen(null); setKopiert(""); }}>{tt("Text neu schreiben")}</button></p>}
        <p className="akt-hinweis">{tt("Lies den Text, bevor du ihn sendest. Die App sendet nichts.")}</p>
      </>}
      <div className="akt-akt">
        {m && <a className="akt-mehr akt-meldung-haupt" data-anker="akte.audit-meldung-mail" href={meldungMail(m)}>{tt("In E-Mail öffnen")}</a>}
        {m && <button type="button" className="akt-mehr" data-anker="akte.audit-meldung-kopieren" onClick={kopieren}>{tt(kopiert === "ja" ? "Kopiert" : "Text kopieren")}</button>}
        <button type="button" className="akt-mehr" data-anker="akte.audit-meldung-zu" onClick={() => setOffen(false)}>{tt("Schließen")}</button>
      </div>
      <span role="status" className="akt-hinweis">{kopiert === "nein" ? tt("Kopieren ging hier nicht. Markiere den Text und kopiere ihn selbst.") : ""}</span>
    </div>
  );
}
