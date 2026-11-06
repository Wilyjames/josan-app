// ============================================================
//  06.11.2026 · DISPO-TEAM — L'ENREGISTREUR (sans React, testable en node).
//  Zustände : "bereit" → "nimmt-auf" → "fertig" (réécoute) | "fehler".
//  Les pistes du micro sont arrêtées à l'arrêt, à l'annulation et au
//  démontage (`entsorgen`) : le témoin du micro s'éteint.
//  Tout l'environnement est injectable (navigator, MediaRecorder,
//  AudioContext, horloge, minuteries) : les bancs le simulent.
// ============================================================
import { AUDIO_MAX_MS, mimeWaehlen } from "./vertrag.js";

export const FEHLER_TEXTE = {
  "nicht-moeglich": "Sprachaufnahme auf diesem Gerät nicht möglich",
  verweigert: "Mikrofon blockiert. Bitte den Zugriff erlauben: auf das Schloss-Symbol links neben der Adresse tippen → Mikrofon → Erlauben, dann die Seite neu laden. (iPhone: Einstellungen → Safari → Mikrofon → Erlauben.)",
  "kein-mikro": "Kein Mikrofon gefunden. Bitte ein Mikrofon anschließen.",
  fehler: "Aufnahme konnte nicht gestartet werden.",
};

function standardUmgebung() {
  const g = typeof globalThis !== "undefined" ? globalThis : {};
  return {
    navigator: g.navigator, MediaRecorder: g.MediaRecorder,
    AudioContext: g.AudioContext || g.webkitAudioContext,
    jetzt: () => Date.now(),
    setInterval: (f, ms) => setInterval(f, ms), clearInterval: (h) => clearInterval(h),
  };
}

export function fehlerArt(e) {
  const n = e && e.name;
  if (n === "NotAllowedError" || n === "SecurityError" || n === "PermissionDeniedError") return "verweigert";
  if (n === "NotFoundError" || n === "DevicesNotFoundError" || n === "OverconstrainedError") return "kein-mikro";
  return "fehler";
}

export function aufnahmeErstellen({ umgebung, onZustand, takt = 100 } = {}) {
  const u = { ...standardUmgebung(), ...(umgebung || {}) };
  let z = { phase: "bereit", dauerMs: 0, pegel: 0, fehler: null, ergebnis: null };
  let stream = null, rec = null, ctx = null, analyser = null, uhr = null, start = 0, teile = [], pegelReihe = [];
  let wartend = null, verwerfen = false, tot = false;
  const melden = (neu) => { z = { ...z, ...neu }; if (!tot && onZustand) onZustand(z); };

  function aufraeumen() {
    if (uhr != null) { u.clearInterval(uhr); uhr = null; }
    if (stream) { for (const t of stream.getTracks()) { try { t.stop(); } catch { /* rien */ } } stream = null; }
    if (ctx) { try { ctx.close && ctx.close(); } catch { /* rien */ } ctx = null; analyser = null; }
  }
  function pegelMessen() {
    if (!analyser) return 0;
    const d = new Uint8Array(analyser.fftSize || 256); analyser.getByteTimeDomainData(d);
    let s = 0; for (const v of d) { const x = (v - 128) / 128; s += x * x; }
    return Math.min(1, Math.sqrt(s / d.length) * 3);
  }

  async function starten() {
    if (z.phase === "nimmt-auf") return z;
    const mime = mimeWaehlen(u.MediaRecorder);
    const md = u.navigator && u.navigator.mediaDevices;
    if (!mime || !md || typeof md.getUserMedia !== "function") { melden({ phase: "fehler", fehler: "nicht-moeglich" }); return z; }
    try { stream = await md.getUserMedia({ audio: true }); }
    catch (e) { melden({ phase: "fehler", fehler: fehlerArt(e) }); return z; }
    try { rec = new u.MediaRecorder(stream, { mimeType: mime, audioBitsPerSecond: 32000 }); }
    catch { aufraeumen(); melden({ phase: "fehler", fehler: "nicht-moeglich" }); return z; }
    teile = []; pegelReihe = []; verwerfen = false;
    rec.ondataavailable = (e) => { if (e && e.data && e.data.size) teile.push(e.data); };
    rec.onstop = () => {
      const dauerMs = Math.min(AUDIO_MAX_MS, u.jetzt() - start);
      aufraeumen();
      const w = wartend; wartend = null;
      if (verwerfen) { melden({ phase: "bereit", dauerMs: 0, pegel: 0, ergebnis: null }); w && w(null); return; }
      const blob = new Blob(teile, { type: mime });
      const ergebnis = { blob, mime, dauerMs, pegel: pegelReihe.slice() };
      melden({ phase: "fertig", dauerMs, pegel: 0, ergebnis });
      w && w(ergebnis);
    };
    if (u.AudioContext) {
      try { ctx = new u.AudioContext(); analyser = ctx.createAnalyser(); analyser.fftSize = 256; ctx.createMediaStreamSource(stream).connect(analyser); }
      catch { ctx = null; analyser = null; }
    }
    start = u.jetzt();
    rec.start(250);
    melden({ phase: "nimmt-auf", dauerMs: 0, pegel: 0, fehler: null, ergebnis: null });
    uhr = u.setInterval(() => {
      const d = u.jetzt() - start, p = pegelMessen();
      pegelReihe.push(p);
      if (d >= AUDIO_MAX_MS) { melden({ dauerMs: AUDIO_MAX_MS, pegel: p }); stoppen(); return; }
      melden({ dauerMs: d, pegel: p });
    }, takt);
    return z;
  }

  // → Promise<ergebnis|null>
  function stoppen() {
    if (!rec || z.phase !== "nimmt-auf" || rec.state === "inactive") return Promise.resolve(z.ergebnis);
    return new Promise((res) => { wartend = res; if (uhr != null) { u.clearInterval(uhr); uhr = null; } rec.stop(); });
  }
  function abbrechen() {
    if (rec && z.phase === "nimmt-auf" && rec.state !== "inactive") { verwerfen = true; const p = new Promise((r) => { wartend = r; }); rec.stop(); return p; }
    aufraeumen(); melden({ phase: "bereit", dauerMs: 0, pegel: 0, fehler: null, ergebnis: null }); return Promise.resolve(null);
  }
  function entsorgen() {
    verwerfen = true; tot = true;
    if (rec && rec.state !== "inactive") { try { rec.stop(); } catch { /* rien */ } }
    aufraeumen();
  }
  return { starten, stoppen, abbrechen, entsorgen, zustand: () => z };
}
