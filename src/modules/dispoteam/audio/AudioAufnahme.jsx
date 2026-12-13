// ============================================================
//  06.11.2026 · DISPO-TEAM — SPRACHNACHRICHT AUFNEHMEN.
//  Geste choisi : CLIQUER (pas maintenir) — accessible au clavier et sur
//  écran tactile sans geste fin. Un clic sur le micro démarre ; pendant
//  l'enregistrement : durée, niveau animé, « Abbrechen », « Anhören »
//  (arrêt + réécoute) et « Senden » (arrêt + envoi). Arrêt automatique à
//  2:00, qui mène à la réécoute.
//  `onAufnahme({ blob, mime, dauerMs, pegel })` est fourni par le panneau
//  (audioSpeichern + envoi du message) ; une erreur qu'il jette s'affiche
//  ici et la prise reste disponible. Une prise trop lourde est annoncée dès
//  la réécoute, et « Senden » est alors désactivé.
// ============================================================
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import AudioIcon from "./AudioIcon.jsx";
import { aufnahmeErstellen, FEHLER_TEXTE, HINWEIS_STOPPT } from "./aufnahme.js";
import { AUDIO_MAX_MS, AUDIO_MAX_TEXT, audioZuGross, dauerText } from "./vertrag.js";
import { anmelden } from "./wiedergabe.js";
import { audioStilEinhaengen } from "./audioStil.js";
import { fehlerKlartext } from "../../../lib/fehlerKlartext.js";   // Q9 (13.12) : jamais « Failed to fetch » sous le micro

const id = (s) => s;
const PEGEL_BALKEN = 24;


// La vue pure : rendue telle quelle dans les bancs (renderToStaticMarkup).
export function AufnahmeAnsicht({ zustand, balken = [], vorhoerUrl = "", vorhoerRef, busy = false, sendeFehler = "", gesperrt = false, tt = id,
  onStart, onAbbrechen, onAnhoeren, onSenden, onVerwerfen }) {
  const z = zustand || { phase: "bereit" };
  if (z.phase === "startet") {
    return (
      <div className="dta-leiste" role="group" aria-label={tt("Mikrofon wird geöffnet")}>
        <button type="button" className="dta-knopf dta-gefahr" onClick={onAbbrechen} aria-label={tt("Abbrechen")} title={tt("Abbrechen")}><AudioIcon name="muell" /></button>
        <button type="button" className="dta-knopf dta-mikro" aria-pressed="true" disabled aria-label={tt("Mikrofon wird geöffnet")}><AudioIcon name="mikro" /></button>
        <span className="dta-status" role="status">{tt("Mikrofon wird geöffnet…")}</span>
      </div>
    );
  }
  if (z.phase === "nimmt-auf" || z.phase === "stoppt") {
    const stoppt = z.phase === "stoppt";
    return (
      <div className="dta-leiste" role="group" aria-label={tt("Sprachaufnahme läuft")}>
        <button type="button" className="dta-knopf dta-gefahr" onClick={onAbbrechen} aria-label={tt("Abbrechen")} title={tt("Abbrechen")}><AudioIcon name="muell" /></button>
        <span className="dta-punkt" aria-hidden="true" />
        <span className="dta-zeit" role="timer" aria-live="off">{dauerText(z.dauerMs)}</span>
        {stoppt ? <span className="dta-status" role="status">{tt(z.hinweis || HINWEIS_STOPPT)}</span> : <span className="dta-pegel" aria-hidden="true">
          {Array.from({ length: PEGEL_BALKEN }, (_, i) => { const v = balken[balken.length - PEGEL_BALKEN + i] || 0; return <i key={i} style={{ height: Math.round(3 + v * 21) + "px" }} />; })}
        </span>}
        {!stoppt && <span className="dta-hinweis">{tt("max.")} {dauerText(AUDIO_MAX_MS)}</span>}
        {!stoppt && <button type="button" className="dta-knopf" onClick={onAnhoeren} aria-label={tt("Stopp und anhören")} title={tt("Stopp und anhören")}><AudioIcon name="stopp" /></button>}
        <button type="button" className="dta-knopf dta-haupt" onClick={onSenden} disabled={busy} aria-label={tt("Senden")} title={tt("Senden")}><AudioIcon name="senden" /></button>
      </div>
    );
  }
  if (z.phase === "fertig") {
    return (
      <div className="dta-block">
        <div className="dta-leiste" role="group" aria-label={tt("Sprachnachricht anhören")}>
          <button type="button" className="dta-knopf dta-gefahr" onClick={onVerwerfen} disabled={busy} aria-label={tt("Verwerfen")} title={tt("Verwerfen")}><AudioIcon name="muell" /></button>
          {vorhoerUrl ? <audio ref={vorhoerRef} className="dta-vorhoeren" controls src={vorhoerUrl} preload="metadata" /> : <span className="dta-vorhoeren" />}
          <span className="dta-zeit">{dauerText(z.dauerMs)}</span>
          <button type="button" className="dta-knopf dta-haupt" onClick={onSenden} disabled={busy || gesperrt} aria-label={tt("Senden")} title={tt("Senden")}><AudioIcon name="senden" /></button>
        </div>
        {sendeFehler ? <p className="dta-fehler" role="alert">{tt(sendeFehler)}</p> : null}
      </div>
    );
  }
  return (
    <div className="dta-start">
      <button type="button" className="dta-knopf dta-mikro" aria-pressed="false" onClick={onStart}
        aria-label={tt("Sprachnachricht aufnehmen")} title={tt("Sprachnachricht aufnehmen")}><AudioIcon name="mikro" /></button>
      {z.phase === "fehler" ? <p className="dta-fehler" role="alert">{tt(FEHLER_TEXTE[z.fehler] || FEHLER_TEXTE.fehler)}</p> : null}
    </div>
  );
}

export default function AudioAufnahme({ onAufnahme, tt = id, umgebung, onPhase }) {
  const phaseRef = useRef(onPhase);
  useEffect(() => { phaseRef.current = onPhase; }, [onPhase]);
  const [zustand, setZustand] = useState({ phase: "bereit", dauerMs: 0 });
  const [balken, setBalken] = useState([]);
  const [busy, setBusy] = useState(false);
  const [sendeFehler, setSendeFehler] = useState("");
  const ref = useRef(null);
  const busyRef = useRef(false);   // verrou d'envoi : synchrone, insensible au double clic
  const vorhoerAb = useRef(null);
  const vorhoerRef = useCallback((el) => {
    if (vorhoerAb.current) { vorhoerAb.current(); vorhoerAb.current = null; }
    if (el) vorhoerAb.current = anmelden(el);   // la réécoute aussi : une seule lecture à la fois
  }, []);

  useEffect(() => { audioStilEinhaengen(); }, []);
  useEffect(() => {
    const a = aufnahmeErstellen({ umgebung, onZustand: (z) => {
      setZustand(z);
      if (phaseRef.current) phaseRef.current(z.phase);   // le panneau cache la saisie pendant la prise
      if (z.phase === "nimmt-auf") setBalken((b) => (b.length >= 64 ? b.slice(-63) : b).concat(z.pegel || 0));
    } });
    ref.current = a;
    return () => a.entsorgen();   // démontage : pistes du micro arrêtées, même pendant la demande
  }, [umgebung]);
  // L'adresse de réécoute découle de la prise (aucun setState dans un effet) ; l'effet ne fait que la libérer.
  const fertigErgebnis = zustand.phase === "fertig" ? zustand.ergebnis : null;
  const vorhoerUrl = useMemo(() => (fertigErgebnis && typeof URL !== "undefined" && URL.createObjectURL ? URL.createObjectURL(fertigErgebnis.blob) : ""), [fertigErgebnis]);
  useEffect(() => () => { if (vorhoerUrl) URL.revokeObjectURL(vorhoerUrl); }, [vorhoerUrl]);
  const gesperrt = audioZuGross(fertigErgebnis);
  const angezeigterFehler = sendeFehler || (gesperrt ? AUDIO_MAX_TEXT : "");

  const senden = async (ergebnis) => {
    if (!ergebnis || busyRef.current) return;
    if (audioZuGross(ergebnis)) { setSendeFehler(AUDIO_MAX_TEXT); return; }
    busyRef.current = true; setBusy(true); setSendeFehler("");
    try { await onAufnahme(ergebnis); await ref.current.abbrechen(); setBalken([]); }
    catch (e) { setSendeFehler(e && e.message ? fehlerKlartext(e.message) : "Nicht gesendet"); }
    finally { busyRef.current = false; setBusy(false); }
  };
  return (
    <AufnahmeAnsicht zustand={zustand} balken={balken} vorhoerUrl={vorhoerUrl} vorhoerRef={vorhoerRef} busy={busy}
      sendeFehler={angezeigterFehler} gesperrt={gesperrt} tt={tt}
      onStart={() => { setBalken([]); setSendeFehler(""); ref.current.starten(); }}
      onAbbrechen={() => { ref.current.abbrechen(); setBalken([]); }}
      onAnhoeren={() => ref.current.stoppen()}
      onSenden={async () => { if (busyRef.current) return; senden(zustand.phase === "fertig" ? zustand.ergebnis : await ref.current.stoppen()); }}
      onVerwerfen={() => { ref.current.abbrechen(); setSendeFehler(""); }} />
  );
}
