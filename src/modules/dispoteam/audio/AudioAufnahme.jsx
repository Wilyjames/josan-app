// ============================================================
//  06.11.2026 · DISPO-TEAM — SPRACHNACHRICHT AUFNEHMEN.
//  Geste choisi : CLIQUER (pas maintenir) — accessible au clavier et sur
//  écran tactile sans geste fin. Un clic sur le micro démarre ; pendant
//  l'enregistrement : durée, niveau animé, « Abbrechen », « Anhören »
//  (arrêt + réécoute) et « Senden » (arrêt + envoi). Arrêt automatique à
//  2:00, qui mène à la réécoute.
//  `onAufnahme({ blob, mime, dauerMs, pegel })` est fourni par le panneau
//  (audioSpeichern + envoi du message) ; une erreur qu'il jette (ex. « zu
//  groß ») s'affiche ici et la prise reste disponible.
// ============================================================
import { useEffect, useRef, useState } from "react";
import AudioIcon from "./AudioIcon.jsx";
import { aufnahmeErstellen, FEHLER_TEXTE } from "./aufnahme.js";
import { AUDIO_MAX_MS, dauerText } from "./vertrag.js";
import { audioStilEinhaengen } from "./audioStil.js";

const id = (s) => s;
const PEGEL_BALKEN = 24;

// La vue pure : rendue telle quelle dans les bancs (renderToStaticMarkup).
export function AufnahmeAnsicht({ zustand, balken = [], vorhoerUrl = "", busy = false, sendeFehler = "", tt = id,
  onStart, onAbbrechen, onAnhoeren, onSenden, onVerwerfen }) {
  const z = zustand || { phase: "bereit" };
  if (z.phase === "nimmt-auf") {
    return (
      <div className="dta-leiste" role="group" aria-label={tt("Sprachaufnahme läuft")}>
        <button type="button" className="dta-knopf dta-gefahr" onClick={onAbbrechen} aria-label={tt("Abbrechen")} title={tt("Abbrechen")}><AudioIcon name="muell" /></button>
        <span className="dta-punkt" aria-hidden="true" />
        <span className="dta-zeit" role="timer" aria-live="off">{dauerText(z.dauerMs)}</span>
        <span className="dta-pegel" aria-hidden="true">
          {Array.from({ length: PEGEL_BALKEN }, (_, i) => { const v = balken[balken.length - PEGEL_BALKEN + i] || 0; return <i key={i} style={{ height: Math.round(3 + v * 21) + "px" }} />; })}
        </span>
        <span className="dta-hinweis">{tt("max.")} {dauerText(AUDIO_MAX_MS)}</span>
        <button type="button" className="dta-knopf" onClick={onAnhoeren} aria-label={tt("Stopp und anhören")} title={tt("Stopp und anhören")}><AudioIcon name="stopp" /></button>
        <button type="button" className="dta-knopf dta-haupt" onClick={onSenden} aria-label={tt("Senden")} title={tt("Senden")}><AudioIcon name="senden" /></button>
      </div>
    );
  }
  if (z.phase === "fertig") {
    return (
      <div>
        <div className="dta-leiste" role="group" aria-label={tt("Sprachnachricht anhören")}>
          <button type="button" className="dta-knopf dta-gefahr" onClick={onVerwerfen} disabled={busy} aria-label={tt("Verwerfen")} title={tt("Verwerfen")}><AudioIcon name="muell" /></button>
          {vorhoerUrl ? <audio className="dta-vorhoeren" controls src={vorhoerUrl} preload="metadata" /> : <span className="dta-vorhoeren" />}
          <span className="dta-zeit">{dauerText(z.dauerMs)}</span>
          <button type="button" className="dta-knopf dta-haupt" onClick={onSenden} disabled={busy} aria-label={tt("Senden")} title={tt("Senden")}><AudioIcon name="senden" /></button>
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

export default function AudioAufnahme({ onAufnahme, tt = id, umgebung }) {
  const [zustand, setZustand] = useState({ phase: "bereit", dauerMs: 0 });
  const [balken, setBalken] = useState([]);
  const [busy, setBusy] = useState(false);
  const [sendeFehler, setSendeFehler] = useState("");
  const [vorhoerUrl, setVorhoerUrl] = useState("");
  const ref = useRef(null);

  useEffect(() => { audioStilEinhaengen(); }, []);
  useEffect(() => {
    const a = aufnahmeErstellen({ umgebung, onZustand: (z) => {
      setZustand(z);
      if (z.phase === "nimmt-auf") setBalken((b) => (b.length >= 64 ? b.slice(-63) : b).concat(z.pegel || 0));
    } });
    ref.current = a;
    return () => a.entsorgen();   // démontage : pistes du micro arrêtées
  }, [umgebung]);
  useEffect(() => {
    const e = zustand.ergebnis;
    if (zustand.phase !== "fertig" || !e || typeof URL === "undefined" || !URL.createObjectURL) { setVorhoerUrl(""); return undefined; }
    const u = URL.createObjectURL(e.blob); setVorhoerUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [zustand.phase, zustand.ergebnis]);

  const senden = async (ergebnis) => {
    if (!ergebnis || busy) return;
    setBusy(true); setSendeFehler("");
    try { await onAufnahme(ergebnis); await ref.current.abbrechen(); setBalken([]); }
    catch (e) { setSendeFehler((e && e.message) || "Nicht gesendet"); }
    finally { setBusy(false); }
  };
  return (
    <AufnahmeAnsicht zustand={zustand} balken={balken} vorhoerUrl={vorhoerUrl} busy={busy} sendeFehler={sendeFehler} tt={tt}
      onStart={() => { setBalken([]); setSendeFehler(""); ref.current.starten(); }}
      onAbbrechen={() => { ref.current.abbrechen(); setBalken([]); }}
      onAnhoeren={() => ref.current.stoppen()}
      onSenden={async () => senden(zustand.phase === "fertig" ? zustand.ergebnis : await ref.current.stoppen())}
      onVerwerfen={() => { ref.current.abbrechen(); setSendeFehler(""); }} />
  );
}
