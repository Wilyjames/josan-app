// ============================================================
//  06.11.2026 · DISPO-TEAM — SPRACHNACHRICHT ABLEGEN.
//  La chaîne de fichiers EXISTANTE (lib/files.js : prepFile → saveFile), la
//  même que les pièces jointes du chat Dispo (DispoTeamPanel, ChatAnhang) :
//  aucun bucket neuf, aucune migration, mêmes droits (`file:<id>`).
//  La forme d'onde est calculée ici, côté client (decodeAudioData) ; repli :
//  les niveaux relevés pendant l'enregistrement (`meta.pegel`), sinon [].
// ============================================================
import { prepFile, saveFile } from "../../../lib/files.js";
import { AUDIO_MAX_BYTES, AUDIO_MAX_MS, AUDIO_MAX_TEXT, WELLENFORM_MAX, mimeErlaubt, wellenformNormieren } from "./vertrag.js";

const neueId = () => (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : "sn-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
const endung = (mime) => (/mp4|aac|m4a/.test(mime) ? "m4a" : /ogg/.test(mime) ? "ogg" : "webm");

async function blobPuffer(blob) {
  if (blob && typeof blob.arrayBuffer === "function") return blob.arrayBuffer();
  return new Response(blob).arrayBuffer();
}

export const DEKODIER_FRIST_MS = 10000;
export const DEKODIER_FRIST_TEXT = "Sprachnachricht konnte nicht verarbeitet werden. Bitte erneut aufnehmen.";

// → { wellenform, dauerMs|null }. Un décodage qui échoue → repli (niveaux relevés).
// Un décodage qui ne rend pas la main en 10 s → ERREUR (l'envoi se débloque), AudioContext fermé.
export async function wellenformBerechnen(blob, { AudioContextCtor, pegel, fristMs = DEKODIER_FRIST_MS,
  setTimeoutFn = (f, ms) => setTimeout(f, ms), clearTimeoutFn = (h) => clearTimeout(h) } = {}) {
  const Ctor = AudioContextCtor !== undefined ? AudioContextCtor
    : (typeof window !== "undefined" ? (window.AudioContext || window.webkitAudioContext) : undefined);
  if (Ctor) {
    let ctx = null, uhr = null, abgelaufen = false;
    try {
      ctx = new Ctor();
      const frist = new Promise((_, rej) => { uhr = setTimeoutFn(() => { abgelaufen = true; rej(new Error(DEKODIER_FRIST_TEXT)); }, fristMs); });
      const buf = await Promise.race([Promise.resolve(blobPuffer(blob)).then((p) => ctx.decodeAudioData(p)), frist]);
      const kanal = buf.getChannelData(0), n = WELLENFORM_MAX, roh = [];
      const schritt = Math.max(1, Math.floor(kanal.length / n));
      for (let i = 0; i < n && i * schritt < kanal.length; i++) {
        let m = 0; const bis = Math.min(kanal.length, (i + 1) * schritt);
        for (let j = i * schritt; j < bis; j++) { const v = Math.abs(kanal[j]); if (v > m) m = v; }
        roh.push(m);
      }
      const d = Number(buf.duration);
      return { wellenform: wellenformNormieren(roh), dauerMs: Number.isFinite(d) && d > 0 ? Math.round(d * 1000) : null };
    } catch (e) {
      if (abgelaufen) throw e;   // délai dépassé : pas de repli silencieux, l'appelant affiche l'erreur
    } finally {
      if (uhr != null) clearTimeoutFn(uhr);
      try { ctx && ctx.close && ctx.close(); } catch { /* rien */ }
    }
  }
  return { wellenform: wellenformNormieren(pegel || []), dauerMs: null };
}

export async function audioSpeichern(blob, meta = {}, deps = {}) {
  const { prep = prepFile, save = saveFile, id = neueId, AudioContextCtor, fristMs, setTimeoutFn, clearTimeoutFn } = deps;
  if (!blob || !blob.size) throw new Error("Sprachnachricht ist leer");
  const mime = String(meta.mime || blob.type || "audio/webm");
  if (!mimeErlaubt(mime)) throw new Error("Sprachnachricht ohne Audioformat");
  if (blob.size > AUDIO_MAX_BYTES) throw new Error(AUDIO_MAX_TEXT);
  const { wellenform, dauerMs: dekodiert } = await wellenformBerechnen(blob, { AudioContextCtor, pegel: meta.pegel,
    ...(fristMs != null ? { fristMs } : {}), ...(setTimeoutFn ? { setTimeoutFn } : {}), ...(clearTimeoutFn ? { clearTimeoutFn } : {}) });
  // La durée vient de l'AUDIO DÉCODÉ ; l'horloge de la prise n'est qu'un repli (pas de décodeur).
  const dauerMs = Math.round(dekodiert || Number(meta.dauerMs) || 0);
  if (dauerMs > AUDIO_MAX_MS + 1000) throw new Error("Sprachnachricht zu lang (max. 2 Minuten)");
  const dateiId = id();
  const datei = typeof File !== "undefined" ? new File([blob], "sprachnachricht-" + dateiId + "." + endung(mime), { type: mime })
    : Object.assign(blob, { name: "sprachnachricht-" + dateiId + "." + endung(mime) });
  const pf = await prep(datei);
  await save(dateiId, { ...pf, type: mime });
  return { dateiId, mime, dauerMs, groesse: blob.size, wellenform };
}
