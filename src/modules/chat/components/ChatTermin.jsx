// ============================================================
//  07.11.2026 · B.ma2 · t-4 — LE TERMIN À L'ÉCRAN (chat du Mitarbeiter).
//  Maquette Team, partie MA (coord/uebergabe maquettes/team.html) : la carte
//  au calendrier (mois, jour), le nom, « quand · où », « n Zusagen », le bouton
//  « Zusagen » / « Zugesagt ✓ » ; le formulaire « Termin erstellen » (nom,
//  jour, heure, lieu facultatif). Rendu dans le style v22 (jetons), sobre.
//  L'auteur peut « Termin absagen » : il reste lisible, marqué « Abgesagt ».
//  L'écran ne décide aucun droit : le serveur juge.
// ============================================================
import { useState } from "react";
import DatumFeld from "../../../components/DatumFeld.jsx"; import ZeitFeld from "../../../components/ZeitFeld.jsx";
import { TERMIN_TITEL_MAX, TERMIN_ORT_MAX, terminFehler, beginnAus, morgenVorschlag, kalenderBlatt, wannText } from "../termine.js";

/** Le Termin dans la bulle. `termin` = la carte du serveur (ou null : la bulle dit seulement son texte). */
export function TerminKarte({ termin, tt = (s) => s, gesperrt = false, onZusagen = null, onAbsagen = null }) {
  if (!termin) return null;
  const b = kalenderBlatt(termin.beginn);
  const zu = gesperrt || termin.abgesagt || !onZusagen;
  return (
    <div className={"ter-karte" + (termin.abgesagt ? " ist-abgesagt" : "")} data-anker="ma-chat.termin" role="group" aria-label={tt("Termin") + ": " + termin.titel}>
      <div className="ter-kopf">
        <span className="ter-blatt" aria-hidden="true"><b>{b.monat}</b><span>{b.tag}</span></span>
        <span className="ter-text">
          <b className="ter-titel">{termin.titel}</b>
          <small>{wannText(termin.beginn)}{termin.ort ? " · " + termin.ort : ""}</small>
          <small title={termin.namen.join(", ")}>{termin.zusagen === 1 ? tt("1 Zusage") : termin.zusagen + " " + tt("Zusagen")}</small>
        </span>
      </div>
      {termin.abgesagt
        ? <div className="ter-abgesagt">{tt("Abgesagt")}</div>
        : (
          <div className="ter-fuss">
            <button type="button" className={"ter-zusagen" + (termin.meine ? " an" : "")} disabled={zu} title={zu ? tt(termin.abgesagt ? "Der Termin ist abgesagt" : gesperrt ? "Nur lesen" : "Zusagen gerade nicht möglich") : ""} aria-pressed={termin.meine}
              data-anker="ma-chat.termin.zusagen" onClick={() => onZusagen && onZusagen(termin.id)}>
              {termin.meine ? tt("Zugesagt ✓") : tt("Zusagen")}</button>
            {termin.eigene && !gesperrt && onAbsagen &&
              <button type="button" className="linkbtn ter-absagen" data-anker="ma-chat.termin.absagen" onClick={() => onAbsagen(termin.id)}>{tt("Termin absagen")}</button>}
          </div>
        )}
    </div>
  );
}

/** Le formulaire « Termin erstellen ». onErstellen({ titel, ort, beginn }) rend une promesse. */
export function TerminErstellen({ tt = (s) => s, onErstellen, onAbbrechen, start = null }) {
  const v = morgenVorschlag();
  const [titel, setTitel] = useState((start && start.titel) || "");
  const [datum, setDatum] = useState((start && start.datum) || v.datum);
  const [uhrzeit, setUhrzeit] = useState((start && start.uhrzeit) || v.uhrzeit);
  const [ort, setOrt] = useState((start && start.ort) || "");
  const [busy, setBusy] = useState(false);
  const [fehler, setFehler] = useState("");
  const beginn = beginnAus(datum, uhrzeit);
  const grund = terminFehler({ titel, ort, beginn });
  const los = async () => {
    if (grund || busy) return;
    setBusy(true); setFehler("");
    try { await onErstellen({ titel, ort, beginn }); }
    catch (e) {
      setFehler(e && e.code === "42501" ? tt("Dafür fehlt die Berechtigung.")
        : e && e.code === "54000" ? tt("Heute schon zu viele Termine — bitte morgen wieder.")
          : tt("Das hat nicht geklappt — bitte erneut versuchen."));
    }
    setBusy(false);
  };
  return (
    <div className="umf-form ter-form" role="group" aria-label={tt("Termin erstellen")} data-anker="ma-chat.termin.neu">
      <div className="umf-form-kopf"><b>📅 {tt("Termin erstellen")}</b></div>
      <label className="cst-label">
        <span>{tt("Name des Termins")}</span>
        <input className="inp" maxLength={TERMIN_TITEL_MAX} value={titel} data-anker="ma-chat.termin.titel"
          placeholder={tt("z. B. Sicherheitsunterweisung")} onChange={(e) => setTitel(e.target.value)} />
      </label>
      <div className="ter-form-zeit">
        <label className="cst-label"><span>{tt("Tag")}</span>
          <DatumFeld className="inp" value={datum} onChange={(e) => setDatum(e.target.value)} /></label>
        <label className="cst-label"><span>{tt("Uhrzeit")}</span>
          <ZeitFeld className="inp" value={uhrzeit} onChange={(e) => setUhrzeit(e.target.value)} /></label>
      </div>
      <label className="cst-label">
        <span>{tt("Ort (optional)")}</span>
        <input className="inp" maxLength={TERMIN_ORT_MAX} value={ort} placeholder={tt("z. B. BS-021")} onChange={(e) => setOrt(e.target.value)} />
      </label>
      {fehler && <div className="chat-note" role="alert">{fehler}</div>}
      <div className="cst-knoepfe">
        {grund && <span className="fns">{tt(grund)}</span>}
        <span className="grow" />
        <button type="button" className="linkbtn" disabled={busy} onClick={onAbbrechen}>{tt("Abbrechen")}</button>
        <button type="button" className="btn-prim sm" data-anker="ma-chat.termin.senden" disabled={busy || !!grund} title={busy ? tt("Wird gesendet …") : grund ? tt(grund) : ""} onClick={los}>{busy ? "…" : tt("Senden")}</button>
      </div>
    </div>
  );
}
