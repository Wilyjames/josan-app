// ============================================================
//  07.11.2026 · TEAM-CHAT ÉTAPE 4 — LES RÉACTIONS (Team v37).
//  Une réaction par personne et par message, gardée par le SERVEUR
//  (team_reaktionen, migration 20261108203100) : la porte est celle du fil
//  (lire = app_state_lesbar, poser = app_state_schreibbar). Ici : la liste
//  fixe, la clé KV du fil (démo comprise), le regroupement par message, le
//  geste « même emoji = retirer ». Rien n'est décidé côté client.
// ============================================================
import { CHAT_KONV_KEY } from "./repository.js"; import { rpcFehler } from "../../lib/netzAusfall.js";
import { istGlobalDemo } from "../../lib/storage.js";

/** Les sept réactions — la même liste que le CHECK du serveur (team_reaktionen_emoji_check ; ✅ ajouté par 260700, B.k7-s, décision A 08.11). */
export const REAKTIONEN = Object.freeze(["👍", "❤️", "😂", "😮", "😢", "🙏", "✅"]);
/** Appui long (téléphone) avant la barre, et relecture du fil. */
export const REAKTION_LANG_MS = 420;
export const REAKTION_TAKT_MS = 30000;

/** La clé KV que le serveur garde : celle que le fil lit (démo globale → demo:). */
export function reaktionSchluessel(konvId, { demo = istGlobalDemo() } = {}) {
  const k = CHAT_KONV_KEY(String(konvId || ""));
  return demo ? "demo:" + k : k;
}

/** Lignes du serveur → Map nachricht_id → [{ emoji, anzahl, meine, namen }], dans l'ordre REAKTIONEN. */
export function reaktionenJeNachricht(zeilen) {
  const m = new Map();
  for (const z of Array.isArray(zeilen) ? zeilen : []) {
    if (!z || !z.nachricht_id || !REAKTIONEN.includes(z.emoji)) continue;
    if (!m.has(z.nachricht_id)) m.set(z.nachricht_id, []);
    m.get(z.nachricht_id).push({ emoji: z.emoji, anzahl: Number(z.anzahl) || 0, meine: !!z.meine, namen: Array.isArray(z.namen) ? z.namen : [] });
  }
  for (const l of m.values()) l.sort((a, b) => REAKTIONEN.indexOf(a.emoji) - REAKTIONEN.indexOf(b.emoji));
  return m;
}

/** Ma réaction actuelle sur ce message, ou null. */
export function meineReaktion(liste) {
  const x = (liste || []).find((r) => r.meine);
  return x ? x.emoji : null;
}

/** Le geste : le même emoji retire, un autre remplace. Rend ce qu'il faut envoyer (null = retirer). */
export function naechsteReaktion(aktuell, gewaehlt) {
  if (!REAKTIONEN.includes(gewaehlt)) return aktuell || null;
  return aktuell === gewaehlt ? null : gewaehlt;
}

/** L'état optimiste après un geste, avant la réponse du serveur. */
export function reaktionAnwenden(liste, neu, ichName = "") {
  let l = (liste || []).map((r) => (r.meine ? { ...r, anzahl: r.anzahl - 1, meine: false, namen: r.namen.filter((n) => n !== ichName) } : r));
  if (neu) {
    const i = l.findIndex((r) => r.emoji === neu);
    if (i >= 0) l[i] = { ...l[i], anzahl: l[i].anzahl + 1, meine: true, namen: [...l[i].namen, ichName].filter(Boolean) };
    else l.push({ emoji: neu, anzahl: 1, meine: true, namen: ichName ? [ichName] : [] });
  }
  l = l.filter((r) => r.anzahl > 0);
  return l.sort((a, b) => REAKTIONEN.indexOf(a.emoji) - REAKTIONEN.indexOf(b.emoji));
}

async function rpc(name, args) {
  const { supabase } = await import("../../supabase.js");
  const r = await supabase.rpc(name, args);
  if (r.error) throw rpcFehler(r, "Nicht gespeichert");
  return r.data;
}

export const reaktionenRepository = Object.freeze({
  lesen: (konvId) => rpc("team_reaktionen_lesen", { p_schluessel: reaktionSchluessel(konvId) }),
  setzen: (konvId, nachrichtId, emoji) =>
    rpc("team_reaktion_setzen", { p_schluessel: reaktionSchluessel(konvId), p_nachricht: nachrichtId, p_emoji: emoji || null }),
});
