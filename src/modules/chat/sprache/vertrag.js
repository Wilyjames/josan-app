// ============================================================
//  07.11.2026 · B.ma2 · t-3 — LE CONTRAT DE LA SPRACHNACHRICHT (chat MA).
//  Les bornes sont celles du serveur (ma_chat_sprachnachrichten,
//  20261108220200) : ≤ 1 000 000 octets, 0,3 à 120 s, formats webm/ogg/mp4/mpeg,
//  forme d'onde ≤ 64 points en 0…100. Rien ici ne décide un droit.
//  (Les fonctions pures reprennent celles de dispoteam/audio/vertrag.js, en pause
//  et non touché, pour que le chat MA ne dépende pas d'un module refait de zéro.)
// ============================================================
export const SPRACHE_MAX_MS = 120000;
export const SPRACHE_MIN_MS = 300;
export const SPRACHE_MAX_BYTES = 1000000;
export const SPRACHE_MIMES = Object.freeze(["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/ogg", "audio/mp4", "audio/mpeg"]);
export const SPRACHE_KANDIDATEN = Object.freeze(["audio/webm;codecs=opus", "audio/ogg;codecs=opus", "audio/mp4"]);
export const WELLE_MAX = 64;
// 08.11.2026 · B.ma2 · vocaux 90 jours (le propriétaire, option a ; migration 20261108220400) : passé ce délai,
// le serveur ne sert plus le son (ma_chat_sprache_lesen) ; l'écran le dit sans le demander.
export const SPRACHE_FRIST_TAGE = 90;
/** Vrai si le message (son horodatage ts, ISO) a plus de 90 jours. Sans date lisible : pas échu (le serveur juge). */
export function spracheAbgelaufen(ts, jetzt = Date.now()) {
  const t = Date.parse(ts || "");
  return Number.isFinite(t) && jetzt - t > SPRACHE_FRIST_TAGE * 24 * 3600 * 1000;
}

export function dauerText(ms) {
  const s = Math.max(0, Math.round((Number(ms) || 0) / 1000));
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}
/** Le texte du message posé dans le fil (aperçu, cloche, anciens clients). */
export const spracheText = (dauerMs) => "🎤 Sprachnachricht (" + dauerText(dauerMs) + ")";

/** Le premier format que le téléphone sait enregistrer, parmi ceux que le serveur garde. */
export function mimeWaehlen(MR) {
  if (!MR || typeof MR.isTypeSupported !== "function") return null;
  for (const m of SPRACHE_KANDIDATEN) { try { if (MR.isTypeSupported(m)) return m; } catch { /* suivant */ } }
  return null;
}

/** Les niveaux (0…1) → ≤ 64 points entiers 0…100, normalisés au plus fort. */
export function welleNormieren(werte) {
  const a = (Array.isArray(werte) ? werte : []).map(Number).filter((v) => Number.isFinite(v));
  if (!a.length) return [];
  const n = Math.min(WELLE_MAX, a.length), out = [];
  for (let i = 0; i < n; i++) {
    const von = Math.floor((i * a.length) / n), bis = Math.max(von + 1, Math.floor(((i + 1) * a.length) / n));
    let m = 0; for (let j = von; j < bis; j++) m = Math.max(m, Math.abs(a[j]));
    out.push(m);
  }
  const max = Math.max(...out);
  return out.map((v) => (max > 0 ? Math.round(Math.min(1, v / max) * 100) : 0));
}

/** null si la prise partirait, sinon le mot qui dit pourquoi pas. */
export function spracheFehler({ mime, dauerMs, groesse } = {}) {
  if (!SPRACHE_MIMES.includes(mime)) return "Audioformat nicht unterstützt";
  const d = Number(dauerMs);
  if (!Number.isFinite(d) || d < SPRACHE_MIN_MS) return "Aufnahme zu kurz";
  if (d > SPRACHE_MAX_MS + 1000) return "Sprachnachricht zu lang (max. 2 Minuten)";
  if (!(Number(groesse) > 0)) return "Aufnahme ist leer. Bitte erneut aufnehmen.";
  if (Number(groesse) > SPRACHE_MAX_BYTES) return "Sprachnachricht zu groß (max. 1 MB)";
  return null;
}

/** Ce que la bulle porte dans le fil (jamais le son). */
export function spracheFeld(s) {
  if (!s || typeof s !== "object") return null;
  const id = String(s.id || "");
  if (!/^[A-Za-z0-9_-]{6,80}$/.test(id)) return null;
  const dauerMs = Math.min(SPRACHE_MAX_MS, Math.max(0, Math.round(Number(s.dauerMs) || 0)));
  const welle = (Array.isArray(s.welle) ? s.welle : []).slice(0, WELLE_MAX).map((v) => Math.max(0, Math.min(100, Math.round(Number(v) || 0))));
  return { id, dauerMs, welle };
}

export function neueSpracheId() {
  const r = (typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID().replace(/-/g, "") : Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  return "spr-" + r.slice(0, 24);
}
