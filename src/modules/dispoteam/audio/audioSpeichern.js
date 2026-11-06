// ============================================================
//  06.11.2026 · DISPO-TEAM — SPRACHNACHRICHT ABLEGEN.
//  La chaîne de fichiers EXISTANTE (lib/files.js : prepFile → saveFile), la
//  même que les pièces jointes du chat Dispo (DispoTeamPanel, ChatAnhang) :
//  aucun bucket neuf, aucune migration, mêmes droits (`file:<id>`).
//  La forme d'onde est calculée ici, côté client (decodeAudioData) ; repli :
//  les niveaux relevés pendant l'enregistrement (`meta.pegel`), sinon [].
// ============================================================
import { prepFile, saveFile } from "../../../lib/files.js";
import { AUDIO_MAX_BYTES, AUDIO_MAX_TEXT, WELLENFORM_MAX, mimeErlaubt, wellenformNormieren } from "./vertrag.js";

const neueId = () => (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : "sn-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
const endung = (mime) => (/mp4|aac|m4a/.test(mime) ? "m4a" : /ogg/.test(mime) ? "ogg" : "webm");

async function blobPuffer(blob) {
  if (blob && typeof blob.arrayBuffer === "function") return blob.arrayBuffer();
  return new Response(blob).arrayBuffer();
}

// → { wellenform, dauerMs|null }. Ne jette jamais.
export async function wellenformBerechnen(blob, { AudioContextCtor, pegel } = {}) {
  const Ctor = AudioContextCtor !== undefined ? AudioContextCtor
    : (typeof window !== "undefined" ? (window.AudioContext || window.webkitAudioContext) : undefined);
  if (Ctor) {
    let ctx = null;
    try {
      ctx = new Ctor();
      const buf = await ctx.decodeAudioData(await blobPuffer(blob));
      const kanal = buf.getChannelData(0), n = WELLENFORM_MAX, roh = [];
      const schritt = Math.max(1, Math.floor(kanal.length / n));
      for (let i = 0; i < n && i * schritt < kanal.length; i++) {
        let m = 0; const bis = Math.min(kanal.length, (i + 1) * schritt);
        for (let j = i * schritt; j < bis; j++) { const v = Math.abs(kanal[j]); if (v > m) m = v; }
        roh.push(m);
      }
      return { wellenform: wellenformNormieren(roh), dauerMs: Math.round(buf.duration * 1000) || null };
    } catch { /* repli ci-dessous */ } finally { try { ctx && ctx.close && ctx.close(); } catch { /* rien */ } }
  }
  return { wellenform: wellenformNormieren(pegel || []), dauerMs: null };
}

export async function audioSpeichern(blob, meta = {}, deps = {}) {
  const { prep = prepFile, save = saveFile, id = neueId, AudioContextCtor } = deps;
  if (!blob || !blob.size) throw new Error("Sprachnachricht ist leer");
  const mime = String(meta.mime || blob.type || "audio/webm");
  if (!mimeErlaubt(mime)) throw new Error("Sprachnachricht ohne Audioformat");
  if (blob.size > AUDIO_MAX_BYTES) throw new Error(AUDIO_MAX_TEXT);
  const { wellenform, dauerMs: dekodiert } = await wellenformBerechnen(blob, { AudioContextCtor, pegel: meta.pegel });
  const dauerMs = Math.round(Number(meta.dauerMs) || dekodiert || 0);
  const dateiId = id();
  const datei = typeof File !== "undefined" ? new File([blob], "sprachnachricht-" + dateiId + "." + endung(mime), { type: mime })
    : Object.assign(blob, { name: "sprachnachricht-" + dateiId + "." + endung(mime) });
  const pf = await prep(datei);
  await save(dateiId, { ...pf, type: mime });
  return { dateiId, mime, dauerMs, groesse: blob.size, wellenform };
}
