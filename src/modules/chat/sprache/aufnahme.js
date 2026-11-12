// ============================================================
//  07.11.2026 · B.ma2 · t-3 — COPIE de src/modules/dispoteam/audio/aufnahme.js
//  (Dispo-Team, en pause : le propriétaire le refait de zéro ; l'original n'est pas
//  touché). Seul l'import change : les bornes viennent de ../sprache/vertrag.js,
//  celles du serveur du chat MA (20261108220200).
// ============================================================
// ============================================================
//  06.11.2026 · DISPO-TEAM — L'ENREGISTREUR (sans React, testable en node).
//  Zustände : "bereit" → "startet" (micro demandé, 15 s au plus) →
//  "nimmt-auf" → "stoppt" (arrêt asynchrone du navigateur) → "fertig"
//  (réécoute) | "fehler".
//  Les pistes du micro sont arrêtées à l'arrêt, à l'annulation, au
//  démontage (`entsorgen`) et sur TOUTE erreur après getUserMedia : le
//  témoin du micro s'éteint.
//  Un seul démarrage à la fois ; un démarrage annulé (Abbrechen, démontage,
//  délai) ferme le flux reçu en retard. Après chaque attente, l'état est
//  revérifié (`gen`, `tot`).
//  L'annulation GAGNE toujours : un Abbrechen pendant « stoppt » jette la
//  prise, et tous ceux qui attendaient l'arrêt (Senden compris) reçoivent
//  null — rien ne part après une annulation. Un Senden pendant « stoppt »
//  attend la fin de l'arrêt au lieu d'être ignoré.
//  Page cachée pendant la prise → arrêt (la prise reste à réécouter) : un
//  minuteur gelé ne fabrique jamais une durée.
//  Tout l'environnement est injectable (navigator, MediaRecorder,
//  AudioContext, document, horloge, minuteries) : les bancs le simulent.
// ============================================================
import { SPRACHE_MAX_MS as AUDIO_MAX_MS, mimeWaehlen } from "./vertrag.js";

export const START_FRIST_MS = 15000;
export const SPRUNG_MS = 1500;   // borne d'UN pas pour l'affichage (la durée envoyée vient du décodage)
export const FEHLER_TEXTE = {
  "nicht-moeglich": "Sprachaufnahme auf diesem Gerät nicht möglich",
  verweigert: "Mikrofon blockiert. Bitte den Zugriff erlauben: auf das Schloss-Symbol links neben der Adresse tippen → Mikrofon → Erlauben, dann die Seite neu laden. (iPhone: Einstellungen → Safari → Mikrofon → Erlauben.)",
  "kein-mikro": "Kein Mikrofon gefunden. Bitte ein Mikrofon anschließen.",
  "start-fehler": "Aufnahme konnte nicht gestartet werden. Bitte erneut versuchen.",
  "keine-antwort": "Keine Antwort auf die Mikrofon-Anfrage. Bitte die Anfrage des Browsers bestätigen und erneut auf das Mikrofon tippen.",
  leer: "Aufnahme ist leer. Bitte erneut aufnehmen.",
  fehler: "Aufnahme konnte nicht gestartet werden.",
};
export const HINWEIS_STOPPT = "Aufnahme wird beendet …";

function standardUmgebung() {
  const g = typeof globalThis !== "undefined" ? globalThis : {};
  return {
    navigator: g.navigator, MediaRecorder: g.MediaRecorder,
    AudioContext: g.AudioContext || g.webkitAudioContext,
    document: g.document,
    jetzt: () => Date.now(),
    setInterval: (f, ms) => setInterval(f, ms), clearInterval: (h) => clearInterval(h),
    setTimeout: (f, ms) => setTimeout(f, ms), clearTimeout: (h) => clearTimeout(h),
  };
}

export function fehlerArt(e) {
  const n = e && e.name;
  if (n === "NotAllowedError" || n === "SecurityError" || n === "PermissionDeniedError") return "verweigert";
  if (n === "NotFoundError" || n === "DevicesNotFoundError" || n === "OverconstrainedError") return "kein-mikro";
  return "fehler";
}

const spurenStoppen = (s) => { if (s && typeof s.getTracks === "function") for (const t of s.getTracks()) { try { t.stop(); } catch { /* rien */ } } };
const LEER_Z = { dauerMs: 0, pegel: 0, ergebnis: null, hinweis: "" };

export function aufnahmeErstellen({ umgebung, onZustand, takt = 100 } = {}) {
  const u = { ...standardUmgebung(), ...(umgebung || {}) };
  let z = { phase: "bereit", dauerMs: 0, pegel: 0, fehler: null, ergebnis: null, hinweis: "" };
  let stream = null, rec = null, ctx = null, analyser = null, uhr = null, frist = null, zuletzt = 0, gemessen = 0, teile = [], pegelReihe = [];
  let wartende = [], verwerfen = false, tot = false, gen = 0;
  const melden = (neu) => { z = { ...z, ...neu }; if (!tot && onZustand) onZustand(z); };
  const doc = u.document && typeof u.document.addEventListener === "function" ? u.document : null;
  const beiSichtbarkeit = () => { if (doc && doc.hidden && z.phase === "nimmt-auf") stoppen(); };

  function fertigMelden(wert) { const w = wartende; wartende = []; for (const f of w) f(wert); }
  function aufraeumen() {
    if (uhr != null) { u.clearInterval(uhr); uhr = null; }
    if (frist != null) { u.clearTimeout(frist); frist = null; }
    if (doc) doc.removeEventListener("visibilitychange", beiSichtbarkeit);
    spurenStoppen(stream); stream = null;
    if (ctx) { try { ctx.close && ctx.close(); } catch { /* rien */ } ctx = null; analyser = null; }
  }
  function scheitern(art) { aufraeumen(); rec = null; melden({ phase: "fehler", fehler: art, ...LEER_Z }); fertigMelden(null); return z; }
  function pegelMessen() {
    if (!analyser) return 0;
    const d = new Uint8Array(analyser.fftSize || 256); analyser.getByteTimeDomainData(d);
    let s = 0; for (const v of d) { const x = (v - 128) / 128; s += x * x; }
    return Math.min(1, Math.sqrt(s / d.length) * 3);
  }

  async function starten() {
    if (tot) return z;
    if (z.phase === "stoppt") { melden({ hinweis: HINWEIS_STOPPT }); return z; }   // retour visible, pas de second départ
    if (z.phase === "startet" || z.phase === "nimmt-auf") return z;   // verrou : un seul démarrage
    const mime = mimeWaehlen(u.MediaRecorder);
    const md = u.navigator && u.navigator.mediaDevices;
    if (!mime || !md || typeof md.getUserMedia !== "function") return scheitern("nicht-moeglich");
    const meins = ++gen;
    melden({ phase: "startet", fehler: null, ...LEER_Z });
    frist = u.setTimeout(() => { frist = null; if (meins === gen && z.phase === "startet") { gen++; scheitern("keine-antwort"); } }, START_FRIST_MS);
    let s;
    try { s = await md.getUserMedia({ audio: true }); }
    catch (e) { if (tot || meins !== gen) return z; return scheitern(fehlerArt(e)); }
    if (tot || meins !== gen) { spurenStoppen(s); return z; }   // démonté, annulé ou délai passé pendant la demande
    if (frist != null) { u.clearTimeout(frist); frist = null; }
    stream = s;
    try { rec = new u.MediaRecorder(stream, { mimeType: mime, audioBitsPerSecond: 32000 }); }
    catch { return scheitern("nicht-moeglich"); }
    teile = []; pegelReihe = []; verwerfen = false;
    const meinRec = rec;
    rec.ondataavailable = (e) => { if (e && e.data && e.data.size) teile.push(e.data); };
    rec.onstop = () => {
      if (meinRec !== rec) return;
      const dauerMs = Math.min(AUDIO_MAX_MS, gemessen);   // affichage seulement : la durée envoyée vient de l'audio décodé
      aufraeumen(); rec = null;
      if (verwerfen || tot) { melden({ phase: "bereit", fehler: null, ...LEER_Z }); fertigMelden(null); return; }
      const blob = new Blob(teile, { type: mime });
      if (!blob.size) { melden({ phase: "fehler", fehler: "leer", ...LEER_Z }); fertigMelden(null); return; }
      const ergebnis = { blob, mime, dauerMs, pegel: pegelReihe.slice() };
      melden({ phase: "fertig", ...LEER_Z, dauerMs, ergebnis });
      fertigMelden(ergebnis);
    };
    if (u.AudioContext) {
      try { ctx = new u.AudioContext(); analyser = ctx.createAnalyser(); analyser.fftSize = 256; ctx.createMediaStreamSource(stream).connect(analyser); }
      catch { try { ctx && ctx.close && ctx.close(); } catch { /* rien */ } ctx = null; analyser = null; }
    }
    zuletzt = u.jetzt(); gemessen = 0;
    try { rec.start(250); } catch { return scheitern("start-fehler"); }
    if (doc) doc.addEventListener("visibilitychange", beiSichtbarkeit);
    melden({ phase: "nimmt-auf", fehler: null, ...LEER_Z });
    uhr = u.setInterval(() => {
      // Durée affichée = somme des pas MESURÉS, chacun borné : un minuteur gelé ne fabrique pas
      // 2:00 d'un coup. Un trou n'arrête PAS la prise (tour 4) : un fil principal bloqué ou un
      // appareil lent enregistrent normalement ; la page cachée a son propre arrêt ; la durée
      // envoyée vient de l'audio décodé.
      const jetzt = u.jetzt(), schritt = jetzt - zuletzt; zuletzt = jetzt;
      gemessen += Math.max(0, Math.min(schritt, SPRUNG_MS));
      const p = pegelMessen();
      pegelReihe.push(p);
      if (gemessen >= AUDIO_MAX_MS) { gemessen = AUDIO_MAX_MS; melden({ dauerMs: AUDIO_MAX_MS, pegel: p }); stoppen(); return; }
      melden({ dauerMs: gemessen, pegel: p });
    }, takt);
    return z;
  }

  // → Promise<ergebnis|null>. Pendant « stoppt », attend la fin de l'arrêt (Senden n'est pas ignoré).
  function stoppen() {
    if (z.phase === "stoppt") return new Promise((res) => wartende.push(res));
    if (!rec || z.phase !== "nimmt-auf" || rec.state === "inactive") return Promise.resolve(z.phase === "fertig" ? z.ergebnis : null);
    return new Promise((res) => {
      wartende.push(res);
      if (uhr != null) { u.clearInterval(uhr); uhr = null; }
      melden({ phase: "stoppt", pegel: 0 });
      try { rec.stop(); } catch { scheitern("fehler"); }
    });
  }
  // L'annulation gagne : jamais de « fertig » ni d'envoi après elle.
  function abbrechen() {
    if (z.phase === "startet") { gen++; aufraeumen(); melden({ phase: "bereit", fehler: null, ...LEER_Z }); return Promise.resolve(null); }
    // arrêt en cours : la prise sera jetée à `onstop` ; ceux qui attendaient (Senden) reçoivent null TOUT DE SUITE.
    // La phase reste « stoppt » jusqu'à `onstop` (pas de nouveau départ tant que le flux n'est pas fermé).
    if (z.phase === "stoppt") { verwerfen = true; fertigMelden(null); return Promise.resolve(null); }
    if (rec && z.phase === "nimmt-auf" && rec.state !== "inactive") {
      verwerfen = true; const p = new Promise((r) => wartende.push(r));
      if (uhr != null) { u.clearInterval(uhr); uhr = null; }
      melden({ phase: "stoppt", pegel: 0 });
      try { rec.stop(); } catch { aufraeumen(); rec = null; melden({ phase: "bereit", fehler: null, ...LEER_Z }); fertigMelden(null); }
      return p;
    }
    aufraeumen(); rec = null; melden({ phase: "bereit", fehler: null, ...LEER_Z }); fertigMelden(null); return Promise.resolve(null);
  }
  function entsorgen() {
    verwerfen = true; tot = true; gen++;
    if (rec && rec.state !== "inactive") { try { rec.stop(); } catch { /* rien */ } }
    aufraeumen(); rec = null; fertigMelden(null);
  }
  return { starten, stoppen, abbrechen, entsorgen, zustand: () => z };
}
