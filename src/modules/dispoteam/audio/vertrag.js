// ============================================================
//  06.11.2026 · DISPO-TEAM — SPRACHNACHRICHTEN : LE CONTRAT DE DONNÉES.
//  Inhaber (06.11) : « on doit pouvoir envoyer des messages audio, comme
//  dans une messagerie moderne ».
//
//  Un message audio est un message Dispo ordinaire, avec en plus :
//    art   : "audio"
//    audio : { dateiId, mime, dauerMs, wellenform: [≤64 valeurs 0..1] }
//    text  : "🎤 Sprachnachricht (0:42)"
//  Le `text` est le REPLI : un ancien client (qui ne connaît pas `art:"audio"`)
//  montre ce texte ; l'aperçu de la ligne et la cloche aussi. Le push dit
//  « Sprachnachricht von <Name> ». Fonctions pures, sans dépendance.
// ============================================================
import { DATEI_DATA_URL_MAX } from "../../../lib/dateiGrenze.js";   // module feuille : le contrat reste sans dépendance

export const AUDIO_ART = "audio";
export const AUDIO_MAX_MS = 2 * 60 * 1000;
// UNE seule limite : celle de prepFile (lib/files.js), traduite en octets. Une data-URL fait
// « data:<mime>;base64, » + 4 caractères par bloc de 3 octets ; on prend le type le plus long
// que l'app enregistre, pour que la borne tienne pour tous.
export function audioMaxBytes(mime = "audio/webm;codecs=opus") {   // le plus long de AUDIO_MIMES
  const kopf = ("data:" + mime + ";base64,").length;
  return Math.floor((DATEI_DATA_URL_MAX - kopf) / 4) * 3;
}
export const AUDIO_MAX_BYTES = audioMaxBytes();
export const AUDIO_MAX_TEXT = "Sprachnachricht zu groß (max. " + (AUDIO_MAX_BYTES / 1e6).toFixed(1).replace(".", ",") + " MB)";
// Liste blanche des types lus et écrits — comparaison EXACTE (les types que l'enregistreur produit).
export const AUDIO_MIMES = Object.freeze(["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/ogg", "audio/mp4", "audio/mpeg"]);
export const mimeErlaubt = (m) => AUDIO_MIMES.includes(m);
export const WELLENFORM_MAX = 64;
// Ordre de préférence : Opus en WebM (Chrome, Firefox, Android), sinon MP4/AAC (Safari iOS).
export const AUDIO_MIME_KANDIDATEN = ["audio/webm;codecs=opus", "audio/mp4"];
export const TEXT_NICHT_MOEGLICH = "Sprachaufnahme auf diesem Gerät nicht möglich";

export function dauerText(ms) {
  const s = Math.max(0, Math.round((Number(ms) || 0) / 1000));
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}

export function audioText(dauerMs) { return "🎤 Sprachnachricht (" + dauerText(dauerMs) + ")"; }
export function audioAriaText(dauerMs) { return "Sprachnachricht, " + dauerText(dauerMs); }
export function audioPushText(vonName) { return "Sprachnachricht von " + (String(vonName || "").trim() || "Dispo"); }

// Le premier type que ce navigateur sait ENREGISTRER, ou null (→ TEXT_NICHT_MOEGLICH).
export function mimeWaehlen(MR) {
  if (!MR || typeof MR.isTypeSupported !== "function") return null;
  for (const m of AUDIO_MIME_KANDIDATEN) { try { if (MR.isTypeSupported(m)) return m; } catch { /* suivant */ } }
  return null;
}

export function wellenformNormieren(werte) {
  const a = (Array.isArray(werte) ? werte : []).map((v) => Number(v)).filter((v) => Number.isFinite(v));
  if (!a.length) return [];
  const n = Math.min(WELLENFORM_MAX, a.length), out = [];
  for (let i = 0; i < n; i++) {
    const von = Math.floor((i * a.length) / n), bis = Math.max(von + 1, Math.floor(((i + 1) * a.length) / n));
    let m = 0; for (let j = von; j < bis; j++) m = Math.max(m, Math.abs(a[j]));
    out.push(m);
  }
  const max = Math.max(...out);
  return out.map((v) => (max > 0 ? Math.round(Math.min(1, v / max) * 100) / 100 : 0));
}

export function wellenformGueltig(w) {
  return Array.isArray(w) && w.length <= WELLENFORM_MAX && w.every((v) => typeof v === "number" && v >= 0 && v <= 1);
}

// La validation : null si c'est bon, sinon la raison (allemand, pour le toast).
export function audioFehler(audio) {
  if (!audio || typeof audio !== "object") return "Sprachnachricht fehlt";
  if (!audio.dateiId || typeof audio.dateiId !== "string") return "Sprachnachricht ohne Datei";
  if (!mimeErlaubt(audio.mime)) return "Sprachnachricht ohne Audioformat";
  const d = Number(audio.dauerMs);
  if (!Number.isFinite(d) || d <= 0) return "Sprachnachricht ohne Dauer";
  if (d > AUDIO_MAX_MS + 1000) return "Sprachnachricht zu lang (max. 2 Minuten)";
  if (!wellenformGueltig(audio.wellenform)) return "Wellenform ungültig";
  return null;
}

// Les champs à joindre au message Dispo (le panneau ajoute id, von, an, …).
export function audioNachricht(meta) {
  const audio = {
    dateiId: meta && meta.dateiId, mime: meta && meta.mime,
    dauerMs: Math.round(Number(meta && meta.dauerMs) || 0),
    wellenform: wellenformNormieren(meta && meta.wellenform),
  };
  const f = audioFehler(audio);
  if (f) throw new Error(f);
  return { art: AUDIO_ART, audio, text: audioText(audio.dauerMs) };
}

// Trop lourde pour la chaîne de fichiers ? (même borne que audioSpeichern)
export const audioZuGross = (ergebnis) => !!(ergebnis && ergebnis.blob && ergebnis.blob.size > AUDIO_MAX_BYTES);
// Le fichier lu est-il jouable ici ? (data:audio/…)
export const dateiSpielbar = (f) => !!f && typeof f.data === "string" && f.data.startsWith("data:audio/");

export function istAudioNachricht(n) { return !!n && n.art === AUDIO_ART && !audioFehler(n.audio); }
