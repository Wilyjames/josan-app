// ============================================================
//  06.11.2026 · DISPO-TEAM — L'ENREGISTREUR (sans React, testable en node).
//  Zustände : "bereit" → "startet" (micro demandé) → "nimmt-auf" →
//  "fertig" (réécoute) | "fehler".
//  Les pistes du micro sont arrêtées à l'arrêt, à l'annulation, au
//  démontage (`entsorgen`) et sur TOUTE erreur après getUserMedia : le
//  témoin du micro s'éteint.
//  Un seul démarrage à la fois : un second clic pendant « startet » est
//  ignoré ; un démarrage annulé (Abbrechen, démontage) ferme le flux reçu
//  en retard. Après chaque attente, l'état est revérifié (`gen`, `tot`).
//  Tout l'environnement est injectable (navigator, MediaRecorder,
//  AudioContext, horloge, minuteries) : les bancs le simulent.
// ============================================================
import { AUDIO_MAX_MS, mimeWaehlen } from "./vertrag.js";

export const FEHLER_TEXTE = {
  "nicht-moeglich": "Sprachaufnahme auf diesem Gerät nicht möglich",
  verweigert: "Mikrofon blockiert. Bitte den Zugriff erlauben: auf das Schloss-Symbol links neben der Adresse tippen → Mikrofon → Erlauben, dann die Seite neu laden. (iPhone: Einstellungen → Safari → Mikrofon → Erlauben.)",
  "kein-mikro": "Kein Mikrofon gefunden. Bitte ein Mikrofon anschließen.",
  "start-fehler": "Aufnahme konnte nicht gestartet werden. Bitte erneut versuchen.",
  leer: "Aufnahme ist leer. Bitte erneut aufnehmen.",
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

const spurenStoppen = (s) => { if (s && typeof s.getTracks === "function") for (const t of s.getTracks()) { try { t.stop(); } catch { /* rien */ } } };

export function aufnahmeErstellen({ umgebung, onZustand, takt = 100 } = {}) {
  const u = { ...standardUmgebung(), ...(umgebung || {}) };
  let z = { phase: "bereit", dauerMs: 0, pegel: 0, fehler: null, ergebnis: null };
  let stream = null, rec = null, ctx = null, analyser = null, uhr = null, start = 0, teile = [], pegelReihe = [];
  let wartend = null, verwerfen = false, tot = false, gen = 0;
  const melden = (neu) => { z = { ...z, ...neu }; if (!tot && onZustand) onZustand(z); };

  function aufraeumen() {
    if (uhr != null) { u.clearInterval(uhr); uhr = null; }
    spurenStoppen(stream); stream = null;
    if (ctx) { try { ctx.close && ctx.close(); } catch { /* rien */ } ctx = null; analyser = null; }
  }
  function scheitern(art) { aufraeumen(); rec = null; melden({ phase: "fehler", fehler: art, dauerMs: 0, pegel: 0, ergebnis: null }); return z; }
  function pegelMessen() {
    if (!analyser) return 0;
    const d = new Uint8Array(analyser.fftSize || 256); analyser.getByteTimeDomainData(d);
    let s = 0; for (const v of d) { const x = (v - 128) / 128; s += x * x; }
    return Math.min(1, Math.sqrt(s / d.length) * 3);
  }

  async function starten() {
    if (tot || z.phase === "startet" || z.phase === "nimmt-auf") return z;   // verrou : un seul démarrage
    const mime = mimeWaehlen(u.MediaRecorder);
    const md = u.navigator && u.navigator.mediaDevices;
    if (!mime || !md || typeof md.getUserMedia !== "function") return scheitern("nicht-moeglich");
    const meins = ++gen;
    melden({ phase: "startet", dauerMs: 0, pegel: 0, fehler: null, ergebnis: null });
    let s;
    try { s = await md.getUserMedia({ audio: true }); }
    catch (e) { if (tot || meins !== gen) return z; return scheitern(fehlerArt(e)); }
    if (tot || meins !== gen) { spurenStoppen(s); return z; }   // démonté ou annulé pendant la demande
    stream = s;
    try { rec = new u.MediaRecorder(stream, { mimeType: mime, audioBitsPerSecond: 32000 }); }
    catch { return scheitern("nicht-moeglich"); }
    teile = []; pegelReihe = []; verwerfen = false;
    const meinRec = rec;
    rec.ondataavailable = (e) => { if (e && e.data && e.data.size) teile.push(e.data); };
    rec.onstop = () => {
      if (meinRec !== rec) return;
      const dauerMs = Math.min(AUDIO_MAX_MS, u.jetzt() - start);
      aufraeumen(); rec = null;
      const w = wartend; wartend = null;
      if (verwerfen || tot) { melden({ phase: "bereit", dauerMs: 0, pegel: 0, ergebnis: null }); w && w(null); return; }
      const blob = new Blob(teile, { type: mime });
      if (!blob.size) { melden({ phase: "fehler", fehler: "leer", dauerMs: 0, pegel: 0, ergebnis: null }); w && w(null); return; }
      const ergebnis = { blob, mime, dauerMs, pegel: pegelReihe.slice() };
      melden({ phase: "fertig", dauerMs, pegel: 0, ergebnis });
      w && w(ergebnis);
    };
    if (u.AudioContext) {
      try { ctx = new u.AudioContext(); analyser = ctx.createAnalyser(); analyser.fftSize = 256; ctx.createMediaStreamSource(stream).connect(analyser); }
      catch { try { ctx && ctx.close && ctx.close(); } catch { /* rien */ } ctx = null; analyser = null; }
    }
    start = u.jetzt();
    try { rec.start(250); } catch { return scheitern("start-fehler"); }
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
    return new Promise((res) => {
      wartend = res; if (uhr != null) { u.clearInterval(uhr); uhr = null; }
      try { rec.stop(); } catch { scheitern("fehler"); wartend = null; res(null); }
    });
  }
  function abbrechen() {
    if (z.phase === "startet") { gen++; melden({ phase: "bereit", dauerMs: 0, pegel: 0, fehler: null, ergebnis: null }); return Promise.resolve(null); }
    if (rec && z.phase === "nimmt-auf" && rec.state !== "inactive") {
      verwerfen = true; const p = new Promise((r) => { wartend = r; });
      try { rec.stop(); } catch { aufraeumen(); rec = null; melden({ phase: "bereit", dauerMs: 0, pegel: 0, ergebnis: null }); wartend = null; return Promise.resolve(null); }
      return p;
    }
    aufraeumen(); melden({ phase: "bereit", dauerMs: 0, pegel: 0, fehler: null, ergebnis: null }); return Promise.resolve(null);
  }
  function entsorgen() {
    verwerfen = true; tot = true; gen++;
    if (rec && rec.state !== "inactive") { try { rec.stop(); } catch { /* rien */ } }
    aufraeumen(); rec = null;
  }
  return { starten, stoppen, abbrechen, entsorgen, zustand: () => z };
}
