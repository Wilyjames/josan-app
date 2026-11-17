// ============================================================
//  07.11.2026 · B.ma2 · t-3 — LA SPRACHNACHRICHT À L'ÉCRAN (chat du Mitarbeiter).
//  · SpracheAufnahme : le 🎤 de la rangée d'envoi ; pendant la prise, une
//    barre sobre (🗑 Abbrechen · ● 0:12 · max. 2:00 · ■ Anhören · ➤ Senden) ;
//    après « Anhören », la réécoute et ➤ Senden / 🗑 Verwerfen.
//  · SpracheBlase : dans la bulle, ▶ / ⏸, la forme d'onde qui avance, la durée.
//    Le son se charge au premier ▶ (membres du fil seulement : le serveur juge).
//  L'enregistreur (sprache/aufnahme.js) arrête les pistes du micro à l'arrêt,
//  à l'annulation, au démontage et sur toute erreur.
//  La maquette v22 ne montre pas cette fonction (seule la maquette Team, en
//  pause, en porte une) : écran sobre proposé dans le style v22 (RENDU).
// ============================================================
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { aufnahmeErstellen, FEHLER_TEXTE, HINWEIS_STOPPT } from "../sprache/aufnahme.js";
import { SPRACHE_MAX_MS, dauerText } from "../sprache/vertrag.js";
import { spracheRepository } from "../sprache/repository.js";

const PEGEL = 20;

/** La vue pure de l'enregistreur (rendue aussi par les bancs et la sonde). */
export function SpracheAufnahmeAnsicht({ zustand, balken = [], vorhoerUrl = "", busy = false, fehler = "", tt = (s) => s,
  onStart, onAbbrechen, onAnhoeren, onSenden }) {
  const z = zustand || { phase: "bereit" };
  if (z.phase === "startet") {
    return (
      <div className="spr-leiste" role="group" aria-label={tt("Mikrofon wird geöffnet")}>
        <button type="button" className="btn-ghost sm spr-knopf" onClick={onAbbrechen} aria-label={tt("Abbrechen")} title={tt("Abbrechen")}>🗑</button>
        <span className="spr-status fns" role="status">{tt("Mikrofon wird geöffnet …")}</span>
      </div>
    );
  }
  if (z.phase === "nimmt-auf" || z.phase === "stoppt") {
    const stoppt = z.phase === "stoppt";
    return (
      <div className="spr-leiste" role="group" aria-label={tt("Sprachaufnahme läuft")} data-anker="ma-chat.sprache.aufnahme">
        <button type="button" className="btn-ghost sm spr-knopf" onClick={onAbbrechen} aria-label={tt("Abbrechen")} title={tt("Abbrechen")}>🗑</button>
        <span className="spr-punkt" aria-hidden="true" />
        <span className="spr-zeit" role="timer" aria-live="off">{dauerText(z.dauerMs)}</span>
        {stoppt ? <span className="spr-status fns" role="status">{tt(z.hinweis || HINWEIS_STOPPT)}</span>
          : <span className="spr-pegel" aria-hidden="true">{Array.from({ length: PEGEL }, (_, i) => {
            const v = balken[balken.length - PEGEL + i] || 0; return <i key={i} style={{ height: Math.round(3 + v * 19) + "px" }} />;
          })}</span>}
        {!stoppt && <span className="spr-max fns">{tt("max.")} {dauerText(SPRACHE_MAX_MS)}</span>}
        <span className="grow" />
        {!stoppt && <button type="button" className="btn-ghost sm spr-knopf" onClick={onAnhoeren} aria-label={tt("Stopp und anhören")} title={tt("Stopp und anhören")}>■</button>}
        <button type="button" className="btn-prim sendbtn spr-senden" onClick={onSenden} disabled={busy} aria-label={tt("Sprachnachricht senden")} title={tt("Sprachnachricht senden")}>➤</button>
      </div>
    );
  }
  if (z.phase === "fertig") {
    return (
      <div className="spr-block">
        <div className="spr-leiste" role="group" aria-label={tt("Sprachnachricht anhören")}>
          <button type="button" className="btn-ghost sm spr-knopf" onClick={onAbbrechen} disabled={busy} aria-label={tt("Verwerfen")} title={tt("Verwerfen")}>🗑</button>
          {vorhoerUrl ? <audio className="spr-vorhoeren" controls src={vorhoerUrl} preload="metadata" /> : <span className="spr-vorhoeren" />}
          <span className="spr-zeit">{dauerText(z.dauerMs)}</span>
          <button type="button" className="btn-prim sendbtn spr-senden" onClick={onSenden} disabled={busy} aria-label={tt("Sprachnachricht senden")} title={tt("Sprachnachricht senden")}>{busy ? "…" : "➤"}</button>
        </div>
        {fehler ? <div className="chat-note" role="alert">{tt(fehler)}</div> : null}
      </div>
    );
  }
  return (
    <>
      <button type="button" className="btn-ghost sm spr-mikro" data-anker="ma-chat.sprache" onClick={onStart}
        aria-label={tt("Sprachnachricht aufnehmen")} title={tt("Sprachnachricht aufnehmen")}>🎤</button>
      {(z.phase === "fehler" || fehler) ? <div className="chat-note spr-fehler" role="alert">{tt(fehler || FEHLER_TEXTE[z.fehler] || FEHLER_TEXTE.fehler)}</div> : null}
    </>
  );
}

/** L'enregistreur branché. onSenden({ blob, mime, dauerMs, pegel }) rend une promesse ; un rejet reste affiché. */
export default function SpracheAufnahme({ tt = (s) => s, onSenden, onPhase = null, umgebung }) {
  const phaseRef = useRef(onPhase);
  useEffect(() => { phaseRef.current = onPhase; }, [onPhase]);
  const [zustand, setZustand] = useState({ phase: "bereit", dauerMs: 0 });
  const [balken, setBalken] = useState([]);
  const [busy, setBusy] = useState(false);
  const [fehler, setFehler] = useState("");
  const ref = useRef(null);
  const busyRef = useRef(false);   // verrou d'envoi synchrone : un double toucher n'envoie qu'une fois
  useEffect(() => {
    const a = aufnahmeErstellen({ umgebung, onZustand: (z) => {
      setZustand(z);
      if (phaseRef.current) phaseRef.current(z.phase);
      if (z.phase === "nimmt-auf") setBalken((b) => (b.length >= 64 ? b.slice(-63) : b).concat(z.pegel || 0));
    } });
    ref.current = a;
    return () => a.entsorgen();
  }, [umgebung]);
  const ergebnis = zustand.phase === "fertig" ? zustand.ergebnis : null;
  const vorhoerUrl = useMemo(() => (ergebnis && typeof URL !== "undefined" && URL.createObjectURL ? URL.createObjectURL(ergebnis.blob) : ""), [ergebnis]);
  useEffect(() => () => { if (vorhoerUrl) URL.revokeObjectURL(vorhoerUrl); }, [vorhoerUrl]);
  const senden = useCallback(async () => {
    if (busyRef.current || !ref.current) return;
    busyRef.current = true; setBusy(true); setFehler("");
    try {
      const e = zustand.phase === "fertig" ? zustand.ergebnis : await ref.current.stoppen();
      if (!e) return;
      await onSenden(e);
      await ref.current.abbrechen();   // envoyée : l'enregistreur revient au repos
      setBalken([]);
    } catch (err) {
      setFehler(klartextBreit(String((err && err.message) || "Das hat nicht geklappt — bitte erneut versuchen.")));
    } finally { busyRef.current = false; setBusy(false); }
  }, [zustand, onSenden]);
  return (
    <SpracheAufnahmeAnsicht zustand={zustand} balken={balken} vorhoerUrl={vorhoerUrl} busy={busy} fehler={fehler} tt={tt}
      onStart={() => { setFehler(""); setBalken([]); ref.current && ref.current.starten(); }}
      onAbbrechen={() => { setFehler(""); setBalken([]); ref.current && ref.current.abbrechen(); }}
      onAnhoeren={() => ref.current && ref.current.stoppen()}
      onSenden={senden} />
  );
}

let laufend = null;   // une seule lecture à la fois dans la page

/** Le lecteur dans la bulle. `sprache` = { id, dauerMs, welle } du message. */
export function SpracheBlase({ sprache, tt = (s) => s, repo = spracheRepository, abgelaufen = false }) {
  const [phase, setPhase] = useState("bereit");   // bereit | laedt | spielt | pause | fehler
  const [anteil, setAnteil] = useState(0);
  const audioRef = useRef(null); const wegRef = useRef(false);   // rev-chat : la bulle quittée pendant le chargement ne joue plus hors écran
  useEffect(() => { wegRef.current = false; return () => { wegRef.current = true; const a = audioRef.current; if (a) { a.pause(); if (laufend === a) laufend = null; } }; }, []);
  if (!sprache || !sprache.id) return null;
  // 08.11.2026 · vocaux 90 jours (20261108220400) : échue, la note se dit, sans lecteur ni appel au serveur.
  if (abgelaufen) return <div className="spr-blase spr-abgelaufen" data-anker="ma-chat.sprache.abgelaufen">🎤 {tt("Sprachnachricht abgelaufen")}</div>;
  const welle = sprache.welle && sprache.welle.length ? sprache.welle : Array.from({ length: 24 }, () => 30);
  const umschalten = async () => {
    const a0 = audioRef.current;
    if (a0 && phase === "spielt") { a0.pause(); return; }
    if (a0) { if (laufend && laufend !== a0) laufend.pause(); laufend = a0; a0.play().catch(() => setPhase("fehler")); return; }
    setPhase("laedt");
    try {
      const url = await repo.url(sprache.id); if (wegRef.current) return;
      const a = new Audio(url);
      audioRef.current = a;
      a.addEventListener("play", () => setPhase("spielt"));
      a.addEventListener("pause", () => setPhase("pause"));
      a.addEventListener("ended", () => { setPhase("bereit"); setAnteil(0); });
      a.addEventListener("timeupdate", () => { const d = a.duration && Number.isFinite(a.duration) ? a.duration : (sprache.dauerMs || 1) / 1000; setAnteil(Math.min(1, a.currentTime / d)); });
      if (laufend && laufend !== a) laufend.pause();
      laufend = a;
      await a.play();
    } catch { setPhase("fehler"); }
  };
  const spielt = phase === "spielt";
  return (
    <div className="spr-blase" data-anker="ma-chat.sprache.blase">
      <button type="button" className="spr-play" onClick={umschalten} disabled={phase === "laedt"}
        aria-label={spielt ? tt("Pause") : tt("Sprachnachricht abspielen")} title={spielt ? tt("Pause") : tt("Abspielen")}>
        {phase === "laedt" ? "…" : spielt ? "⏸" : "▶"}</button>
      <span className="spr-welle" aria-hidden="true">
        {welle.map((v, i) => <i key={i} className={i / welle.length < anteil ? "an" : ""} style={{ height: Math.round(4 + (v / 100) * 18) + "px" }} />)}
      </span>
      <span className="spr-dauer">{dauerText(sprache.dauerMs)}</span>
      {phase === "fehler" && <span className="spr-nv fns" role="alert">{tt("Sprachnachricht nicht verfügbar")}</span>}
    </div>
  );
}
