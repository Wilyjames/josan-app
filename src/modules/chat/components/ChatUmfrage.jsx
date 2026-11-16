// ============================================================
//  07.11.2026 · B.ma2 · t-2 — L'UMFRAGE À L'ÉCRAN (chat du Mitarbeiter).
//  · UmfrageKarte : dans la bulle — la question, une ligne par réponse (un
//    toucher vote, la barre montre la part), « N haben abgestimmt », les noms
//    en title ; l'auteur peut « Umfrage beenden » (elle reste lisible).
//  · UmfrageErstellen : le petit formulaire sous le fil — question, 2 à 10
//    réponses, « Mehrere Antworten erlauben ».
//  La maquette v22 ne montre pas cette fonction (seule la maquette Team, en
//  pause, en porte une) : écran sobre proposé dans le style v22 (RENDU).
//  L'écran ne décide aucun droit : le serveur juge.
// ============================================================
import { useState } from "react";
import { UMFRAGE_FRAGE_MAX, UMFRAGE_OPTION_MAX, UMFRAGE_MAX, UMFRAGE_MIN, umfrageFehler, anteil } from "../umfragen.js";

/** L'Umfrage dans la bulle. `um` = la carte du serveur (ou null : la bulle dit seulement son texte). */
export function UmfrageKarte({ um, tt = (s) => s, gesperrt = false, onWaehlen = null, onSchliessen = null }) {
  if (!um) return null;
  const zu = gesperrt || um.geschlossen || !onWaehlen;
  return (
    <div className="umf-karte" data-anker="ma-chat.umfrage" role="group" aria-label={tt("Umfrage") + ": " + um.frage}>
      <div className="umf-kopf"><span aria-hidden="true">📊</span> <b className="umf-frage">{um.frage}</b></div>
      <div className="umf-hinweis fns">{um.geschlossen ? tt("Umfrage beendet") : um.mehrfach ? tt("Mehrere Antworten möglich") : tt("Eine Antwort wählen")}</div>
      <ul className="umf-liste">
        {um.optionen.map((o, i) => {
          const an = um.meine.includes(i);
          const p = anteil(um, i);
          return (
            <li key={i}>
              <button type="button" className={"umf-option" + (an ? " an" : "")} disabled={zu} aria-pressed={an}
                title={(um.namen[i] || []).join(", ")} data-anker="ma-chat.umfrage.option" onClick={() => onWaehlen && onWaehlen(um.id, i)}>
                <span className="umf-balken" aria-hidden="true" style={{ width: p + "%" }} />
                <span className="umf-marke" aria-hidden="true">{an ? (um.mehrfach ? "☑" : "◉") : (um.mehrfach ? "☐" : "○")}</span>
                <span className="umf-text">{o}</span>
                <span className="umf-zahl">{um.stimmen[i]}{um.waehler ? " · " + p + " %" : ""}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="umf-fuss fns">
        <span>{um.waehler === 1 ? tt("1 Person hat abgestimmt") : um.waehler + " " + tt("Personen haben abgestimmt")}</span>
        {um.eigene && !um.geschlossen && !gesperrt && onSchliessen &&
          <button type="button" className="linkbtn umf-beenden" data-anker="ma-chat.umfrage.beenden" onClick={() => onSchliessen(um.id)}>{tt("Umfrage beenden")}</button>}
      </div>
    </div>
  );
}

/** Le formulaire « Neue Umfrage ». onErstellen({ frage, optionen, mehrfach }) rend une promesse. */
export function UmfrageErstellen({ tt = (s) => s, onErstellen, onAbbrechen, start = null }) {
  const [frage, setFrage] = useState((start && start.frage) || "");
  const [optionen, setOptionen] = useState((start && start.optionen) || ["", ""]);
  const [mehrfach, setMehrfach] = useState(!!(start && start.mehrfach));
  const [busy, setBusy] = useState(false);
  const [fehler, setFehler] = useState("");
  const wert = { frage, optionen, mehrfach };
  const grund = umfrageFehler(wert);
  const setze = (i, v) => setOptionen((l) => l.map((x, j) => (j === i ? v : x)));
  const los = async () => {
    if (grund || busy) return;
    setBusy(true); setFehler("");
    try { await onErstellen(wert); }
    catch (e) {
      setFehler(e && e.code === "42501" ? tt("Dafür fehlt die Berechtigung.")
        : e && e.code === "54000" ? tt("Heute schon zu viele Umfragen — bitte morgen wieder.")
          : tt("Das hat nicht geklappt — bitte erneut versuchen."));
    }
    setBusy(false);
  };
  return (
    <div className="umf-form" role="group" aria-label={tt("Neue Umfrage")} data-anker="ma-chat.umfrage.neu">
      <div className="umf-form-kopf"><b>📊 {tt("Neue Umfrage")}</b></div>
      <label className="cst-label">
        <span>{tt("Frage")}</span>
        <input className="inp" maxLength={UMFRAGE_FRAGE_MAX} value={frage} data-anker="ma-chat.umfrage.frage"
          placeholder={tt("z. B. Wann fahren wir morgen los?")} onChange={(e) => setFrage(e.target.value)} />
      </label>
      {optionen.map((o, i) => (
        <div key={i} className="umf-form-zeile">
          <input className="inp" maxLength={UMFRAGE_OPTION_MAX} value={o} aria-label={tt("Antwort") + " " + (i + 1)}
            placeholder={tt("Antwort") + " " + (i + 1)} onChange={(e) => setze(i, e.target.value)} />
          {optionen.length > UMFRAGE_MIN &&
            <button type="button" className="btn-ghost sm umf-weg" aria-label={tt("Antwort entfernen")} title={tt("Antwort entfernen")}
              onClick={() => setOptionen((l) => l.filter((_, j) => j !== i))}>×</button>}
        </div>
      ))}
      {optionen.length < UMFRAGE_MAX &&
        <button type="button" className="btn-ghost sm umf-plus" onClick={() => setOptionen((l) => [...l, ""])}>＋ {tt("Antwort hinzufügen")}</button>}
      <label className="cst-heute"><input type="checkbox" checked={mehrfach} onChange={(e) => setMehrfach(e.target.checked)} /> {tt("Mehrere Antworten erlauben")}</label>
      {fehler && <div className="chat-note" role="alert">{fehler}</div>}
      <div className="cst-knoepfe">
        {grund && <span className="fns">{tt(grund)}</span>}
        <span className="grow" />
        <button type="button" className="linkbtn" disabled={busy} onClick={onAbbrechen}>{tt("Abbrechen")}</button>
        <button type="button" className="btn-prim sm" data-anker="ma-chat.umfrage.senden" disabled={busy || !!grund} title={grund ? tt(grund) : undefined} onClick={los}>{busy ? "…" : tt("Umfrage senden")}</button>
      </div>
    </div>
  );
}

export default UmfrageErstellen;
