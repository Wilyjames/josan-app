// ============================================================
//  07.11.2026 · B.ma2 · t-3 — LE DÉPÔT DES SPRACHNACHRICHTEN (chat MA).
//  ablegen : le son en base64 vers ma_chat_sprache_ablegen (porte du fil) ;
//  lesen : le son d'UN message (membres du fil seulement) → une URL blob:,
//  gardée en mémoire le temps de la page ; archivieren : l'auteur retire.
// ============================================================
import { reaktionSchluessel } from "../reaktionen.js";

async function rpc(name, args) {
  const { supabase } = await import("../../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) { const e = new Error(error.message || "Nicht gespeichert"); e.code = error.code; throw e; }
  return data;
}

export async function blobZuBase64(blob) {
  const buf = new Uint8Array(await blob.arrayBuffer());
  let s = "";
  for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
  return btoa(s);
}

export function base64ZuBlob(b64, mime) {
  const s = atob(String(b64 || "").replace(/\s+/g, ""));
  const a = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
  return new Blob([a], { type: mime || "audio/webm" });
}

const toene = new Map();   // id → Blob
async function ton(id) {
  if (toene.has(id)) return toene.get(id);
  const z = await rpc("ma_chat_sprache_lesen", { p_id: id }), r = Array.isArray(z) ? z[0] : z;
  if (!r || !r.daten_b64) throw new Error("Sprachnachricht nicht verfügbar");
  const b = base64ZuBlob(r.daten_b64, r.mime); toene.set(id, b); return b;
}
const urls = new Map();   // id → URL blob: (une lecture réseau par message et par page)

export const spracheRepository = Object.freeze({
  ablegen: async (konvId, id, { blob, mime, dauerMs, welle }) => rpc("ma_chat_sprache_ablegen", {
    p_schluessel: reaktionSchluessel(konvId), p_id: id, p_mime: mime, p_dauer_ms: Math.round(dauerMs),
    p_daten_b64: await blobZuBase64(blob), p_wellenform: welle || [] }),
  ton,   // 26.12 : der Ton selbst, für « Als Text lesen »
  url: async (id) => {
    if (urls.has(id)) return urls.get(id);
    const u = URL.createObjectURL(await ton(id));
    urls.set(id, u);
    return u;
  },
  archivieren: (id) => { toene.delete(id); const u = urls.get(id); if (u) { try { URL.revokeObjectURL(u); } catch { /* rien */ } urls.delete(id); } return rpc("ma_chat_sprache_archivieren", { p_id: id }); },
});
