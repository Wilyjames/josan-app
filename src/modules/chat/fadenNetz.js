// ============================================================
//  EXT-04 · CH1 (28.10.2026) — LE FIL OUVERT NE DÉPEND PLUS DU SEUL CANAL.
//
//  Staging : `chat:<id>` refusé (CHANNEL_ERROR, « Unauthorized »), il ne
//  restait que le filet de 15 s, et le message propre n'apparaissait qu'au
//  rechargement. ① Tant que le canal du fil OUVERT est refusé, le fil se
//  relit toutes les trois secondes (jamais dans un onglet caché, jamais
//  quand le canal vit ou n'a jamais été demandé — démo, local). ② Un envoi
//  abouti se montre tout de suite (`eigeneVorab.js`). Monté par
//  `useKonversation` (hooks.js) et par l'envoi de la Disposition.
// ============================================================
import { queryClient } from "../../data/queryClient.js";
import { kanalZustand } from "../../lib/kanalstatus.js";
import { chatQK } from "./repository.js";
import { eigeneVormerken } from "./eigeneVorab.js";

export const CHAT_NETZ_MS = 3000;
const KANAL_REFUS = ["CHANNEL_ERROR", "TIMED_OUT"];

export function chatNetzIntervall(konvId, { kanal = konvId ? kanalZustand("chat:" + konvId) : null,
  versteckt = typeof document !== "undefined" && document.hidden } = {}) {
  if (!konvId || versteckt) return false;
  return kanal && KANAL_REFUS.includes(kanal.status) ? CHAT_NETZ_MS : false;
}

/** Après un envoi ABOUTI (`sendeGelungen(r).gesendet`) : le message propre
 *  entre au fil affiché sans attendre le serveur. */
export function eigeneZeigen(konvId, r, eingabe) {
  if (!eigeneVormerken(konvId, r, eingabe)) return;
  queryClient.setQueryData(chatQK(konvId), (alt) => (Array.isArray(alt) ? alt.slice() : []));
}
