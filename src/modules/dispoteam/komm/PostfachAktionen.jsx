// 08.11.2026 · KOMM-DESIGN-9 — B4 « ⋮ Aktionen » d'une personne du Postfach (akteModal de la palette), sur postfachAktionen.js :
// Check-in-Protokoll + correction à quatre yeux (proposer → un AUTRE Prüfer übernimmt / verwirft), Schulungen (zuweisen / archivieren).
// Ouvert seulement hors Nur-Ansicht (le bouton n'existe pas sinon) ; chaque geste repasse par la garde du serveur.
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { Ic } from "./kommTeile.jsx"; import { WeiterChat } from "./WeiterTeam.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import DatumFeld from "../../../components/DatumFeld.jsx"; import ZeitFeld from "../../../components/ZeitFeld.jsx";
import { SCHNELL, postfachAktionen, protokollZeile, neuAm, KORREKTUR_FELDER, korrekturVorgabe, aktionUhr, schulDatum } from "./postfachAktionen.js"; import { korrekturUebernehmen } from "./checkinKorrekturGlocke.js";   // nuit 21.11 : cloche au Mitarbeiter, clé AUS

const FELD_NAME = Object.fromEntries(KORREKTUR_FELDER);

// 09.11 · KOMM-12 (Proprietaire : « les actions sur un Mitarbeiter sont très restreintes, ce n'est que Schulung ») : en tête, les gestes
// rapides — écrire (son fil dans Team), appeler, et ses écrans de prod (Plan, Abwesenheiten, Stammdaten, LN, Dokumente, Schulungen).
// Un écran n'est proposé que si le profil y a DÉJÀ accès (`ansichten` = allow de l'hôte) : aucun droit neuf, `go` garde sa porte.


export default function PostfachAktionen({ maId, wer, funktion = "", nurLesen = true, toast = null, onZurueck, onSchreiben = null, tel = "", go = null, ansichten = null }) {
  const o = { nurLesen };
  const [prot, setProt] = useState(undefined);
  const [pruef, setPruef] = useState([]);
  const [schul, setSchul] = useState(undefined);
  const [korr, setKorr] = useState(null);        // { ref, feld, zeit, grund }
  const [neuS, setNeuS] = useState(null);        // { thema, datum, notiz }
  const [laeuft, setLaeuft] = useState(false);
  const [neu, setNeu] = useState(0);
  useEffect(() => {
    let weg = false; const g = { nurLesen };
    Promise.all([postfachAktionen.protokoll(maId, g), postfachAktionen.pruefungOffen(g), postfachAktionen.schulungen(maId, g)])
      .then(([p, q, s]) => { if (!weg) { setProt(p); setPruef(Array.isArray(q) ? q : []); setSchul(s); } }, () => { if (!weg) { setProt(null); setSchul(null); } });
    return () => { weg = true; };
  }, [maId, nurLesen, neu]);
  const tun = async (f, ok) => {
    setLaeuft(true);
    try { await f(); if (toast) toast(tt(ok)); setNeu((x) => x + 1); return true; }
    catch (e) { if (toast) toast(tt((e && e.message) || "Nicht gespeichert"), "err"); return false; } finally { setLaeuft(false); }
  };
  const refs = new Set((prot || []).map((z) => z.ref));
  const meine = pruef.filter((p) => refs.has(p.ref));
  const zeileVon = (ref) => (prot || []).find((z) => z.ref === ref);
  const korrSenden = async () => {
    const z = zeileVon(korr.ref);
    const ok = await tun(() => postfachAktionen.korrigieren(maId, { ref: korr.ref, feld: korr.feld, neu: neuAm(z, korr.zeit, korr.feld), grund: korr.grund }, o), "Korrektur zur Prüfung gesendet");
    if (ok) setKorr(null);
  };
  const schulSenden = async () => {
    const ok = await tun(() => postfachAktionen.schulungZuweisen(maId, neuS, o), "Schulung zugewiesen");
    if (ok) setNeuS(null);
  };
  return <>
    <div className="lh sub"><button type="button" className="ib" onClick={onZurueck} aria-label={tt("Zurück")} data-anker="team.akte.zurueck"><Ic n="back" /></button><h1>{wer} · {tt("Aktionen")}</h1></div>
    <div className="list km-rubrik km-flaeche ak-db km-akte" data-anker="team.akte">
      {funktion && <p className="rq-lead">{tt(funktion)}</p>}
      <div className="ak-h">{tt("SCHNELLAKTIONEN")}</div>
      <div className="km-akte-schnell" data-anker="team.akte.schnell">
        {onSchreiben && <button type="button" className="km-as" onClick={onSchreiben} data-anker="team.akte.schreiben"><Ic n="chats" /><span>{tt("Nachricht schreiben")}</span></button>}
        {tel && <a className="km-as" href={tel} data-anker="team.akte.anrufen"><Ic n="phone" /><span>{tt("Anrufen")}</span></a>}
        {typeof go === "function" && SCHNELL.filter(([v]) => Array.isArray(ansichten) && ansichten.includes(v)).map(([v, i, l]) => (
          <button key={v} type="button" className="km-as" onClick={() => go(v)} data-anker={"team.akte.geh." + v}><Ic n={i} /><span>{tt(l)}</span></button>))}
      </div>
      <WeiterChat faden={"ma:" + maId} sache={{ art: "person", id: "mitarbeiter:" + maId, name: wer }} />
      <div className="ak-h">{tt("CHECK-IN-PROTOKOLL")}</div>
      {prot === undefined && <div className="empty-l" aria-busy="true">{tt("Wird geladen …")}</div>}
      {prot === null && <div className="empty-l">{tt("Check-in-Protokoll gerade nicht lesbar")}</div>}
      {Array.isArray(prot) && !prot.length && <div className="none">{tt("Noch kein Check-in")}</div>}
      {Array.isArray(prot) && prot.map((z) => { const r = protokollZeile(z); return (
        <div key={r.ref} className="ak-ck" data-anker={"team.akte.ck." + r.ref}>
          <span className="grow"><b>{r.titel}</b><small>{r.werte}{r.korrigiert ? " · " + tt("korrigiert") : ""}</small>{r.vorschlag && <small className="km-akte-vorschlag">{tt(r.vorschlag)}</small>}</span>
          <button type="button" className="btn" disabled={laeuft} onClick={() => setKorr({ ref: r.ref, feld: "vor_ort", zeit: korrekturVorgabe(z, "vor_ort"), grund: "" })} data-anker={"team.akte.korr." + r.ref}>{tt("↩ Check-in korrigieren")}</button>
        </div>); })}
      {korr && <form className="km-akte-form" onSubmit={(e) => { e.preventDefault(); korrSenden(); }} data-anker="team.akte.korr.form">
        <label className="rq-f"><small>{tt("Feld")}</small><JosanWahl className="inp" value={korr.feld} onChange={(e) => setKorr({ ...korr, feld: e.target.value, zeit: korrekturVorgabe(zeileVon(korr.ref), e.target.value) })}>{KORREKTUR_FELDER.map(([f, l]) => <option key={f} value={f}>{tt(l)}</option>)}</JosanWahl></label>
        <label className="rq-f"><small>{tt("Richtige Uhrzeit")}</small><ZeitFeld className="inp" value={korr.zeit} onChange={(e) => setKorr({ ...korr, zeit: e.target.value })} required /></label>
        <label className="rq-f"><small>{tt("Grund (Pflicht)")}</small><textarea className="inp" rows={2} value={korr.grund} onChange={(e) => setKorr({ ...korr, grund: e.target.value })} placeholder={tt("z. B. Handy ohne Netz, Ankunft laut Sakra 07:02")} required /></label>
        <p className="rq-hint">{tt("Vier Augen: die Korrektur gilt erst, wenn ein anderer Prüfer sie übernimmt. Die alte Zeit bleibt im Verlauf.")}</p>
        <div className="ak-acts"><button type="button" className="btn" onClick={() => setKorr(null)}>{tt("Abbrechen")}</button><button type="submit" className="btn pri" disabled={laeuft || !korr.grund.trim()}>{tt("Zur Prüfung senden")}</button></div>
      </form>}
      {meine.length > 0 && <><div className="ak-h">{tt("ZU PRÜFEN")}</div>
        {meine.map((p) => (
          <div key={p.korrektur} className="ak-ck" data-anker={"team.akte.pruef." + p.korrektur}>
            <span className="grow"><b>{tt(FELD_NAME[p.feld] || p.feld)}: {aktionUhr(p.alt)} → {aktionUhr(p.neu)}</b><small>{p.wer} · {p.grund}</small></span>
            <button type="button" className="btn" disabled={laeuft} onClick={() => tun(() => postfachAktionen.entscheiden(p.korrektur, "verworfen", null, o), "Korrektur verworfen")} data-anker={"team.akte.verwerfen." + p.korrektur}>{tt("Verwerfen")}</button>
            <button type="button" className="btn pri" disabled={laeuft} onClick={() => tun(() => korrekturUebernehmen(postfachAktionen, maId, p, o), "Korrektur übernommen")} data-anker={"team.akte.uebernehmen." + p.korrektur}>{tt("Übernehmen")}</button>
          </div>))}</>}
      <div className="ak-h">{tt("SCHULUNGEN")}</div>
      {schul === null && <div className="empty-l">{tt("Schulungen gerade nicht lesbar")}</div>}
      {Array.isArray(schul) && !schul.length && <div className="none">{tt("Keine Schulung zugewiesen")}</div>}
      {Array.isArray(schul) && schul.map((s) => (
        <div key={s.id} className="ak-ck" data-anker={"team.akte.schul." + s.id}>
          <span className="grow"><b>{s.thema}</b><small>{[schulDatum(s.datum), s.von_name && tt("zugewiesen von") + " " + s.von_name].filter(Boolean).join(" · ")}</small></span>
          <button type="button" className="btn" disabled={laeuft} onClick={() => tun(() => postfachAktionen.schulungArchivieren(s.id, o), "Schulung archiviert")} data-anker={"team.akte.archiv." + s.id}>{tt("Archivieren")}</button>
        </div>))}
      {!neuS && <div className="ak-acts"><button type="button" className="btn" disabled={laeuft} onClick={() => setNeuS({ thema: "", datum: "", notiz: "" })} data-anker="team.akte.schulung">{tt("＋ Schulung")}</button></div>}
      {neuS && <form className="km-akte-form" onSubmit={(e) => { e.preventDefault(); schulSenden(); }} data-anker="team.akte.schul.form">
        <label className="rq-f"><small>{tt("Thema")}</small><input className="inp" value={neuS.thema} onChange={(e) => setNeuS({ ...neuS, thema: e.target.value })} placeholder={tt("z. B. Unterweisung Arbeiten im Gleisbereich")} required /></label>
        <label className="rq-f"><small>{tt("Datum")}</small><DatumFeld className="inp" value={neuS.datum} onChange={(e) => setNeuS({ ...neuS, datum: e.target.value })} /></label>
        <label className="rq-f"><small>{tt("Notiz (optional)")}</small><input className="inp" value={neuS.notiz} onChange={(e) => setNeuS({ ...neuS, notiz: e.target.value })} /></label>
        <div className="ak-acts"><button type="button" className="btn" onClick={() => setNeuS(null)}>{tt("Abbrechen")}</button><button type="submit" className="btn pri" disabled={laeuft || !neuS.thema.trim()}>{tt("Zuweisen")}</button></div>
      </form>}
    </div>
  </>;
}
