// ============================================================
//  07.11.2026 · B.ma2 · t-1 — LE STATUT PERSONNEL DANS LE CHAT (MA).
//  Un emoji d'une liste fixe et/ou 60 signes, facultativement « nur heute ».
//  Le serveur garde tout (ma_chat_status, migration 20261108220000) : poser
//  = soi seul ; lire = les membres du fil (app_state_lesbar). Ici : la liste,
//  la clé du fil, la normalisation, l'échéance « heute », l'affichage court.
// ============================================================
import { reaktionSchluessel } from "./reaktionen.js"; import { ganzSchnitt } from "./zeichen.js"; import { vorabRuf, REGEL } from "../../lib/refusVorab1218.js";

/** La liste fixe — la même que le CHECK du serveur (20261108220150). */
// 🤒 retiré (t-1b, 20261108220150) : pas de donnée de santé affichée par le statut (Art. 9 DSGVO, remarque C.aud-droits).
export const STATUS_EMOJIS = Object.freeze(["🟢", "🚗", "🚧", "☕", "🌴", "🔕", "⏰", "👍", "📞"]);
export const STATUS_MAX = 60;
export const STATUS_TAKT_MS = 60000;
/** Des propositions prêtes (un toucher), toutes dans les bornes. */
export const STATUS_VORSCHLAEGE = Object.freeze([
  { emoji: "🚧", text: "Auf der Baustelle" },
  { emoji: "🚗", text: "Unterwegs" },
  { emoji: "☕", text: "Pause" },
  { emoji: "🔕", text: "Bitte nur schreiben" },
  { emoji: "🌴", text: "Urlaub" },
]);

/** Le fil du serveur : la clé KV que le fil lit (démo comprise). */
export const statusSchluessel = (konvId) => reaktionSchluessel(konvId);

/** Ce que le serveur gardera : espaces repliés, borne, emoji de la liste ou rien. */
export function statusNormal({ emoji = null, text = "" } = {}) {
  const e = STATUS_EMOJIS.includes(emoji) ? emoji : null;
  const ohneSteuer = Array.from(String(text || ""), (c) => { const n = c.charCodeAt(0); return n < 32 || n === 127 ? " " : c; }).join("");
  const t = ganzSchnitt(ohneSteuer.replace(/\s+/g, " ").trim(), STATUS_MAX);
  return { emoji: e, text: t || null };
}

/** « nur heute » : la fin du jour, heure locale du téléphone. */
export function heuteBis(jetzt = new Date()) {
  const d = new Date(jetzt.getTime());
  d.setHours(23, 59, 0, 0);
  return d.toISOString();
}

/** Le statut se montre-t-il encore ? (vide ou échu = non) */
export function statusAktiv(s, jetzt = Date.now()) {
  if (!s || (!s.emoji && !s.text)) return false;
  if (s.bis && new Date(s.bis).getTime() <= jetzt) return false;
  return true;
}

/** Lignes du serveur → Map maId → { emoji, text, bis }. */
export function statusKarte(zeilen) {
  const m = new Map();
  for (const z of Array.isArray(zeilen) ? zeilen : []) {
    if (!z || !z.ma_id) continue;
    const s = { emoji: STATUS_EMOJIS.includes(z.emoji) ? z.emoji : null, text: z.status_text || null, bis: z.bis || null };
    if (statusAktiv(s)) m.set(String(z.ma_id), s);
  }
  return m;
}

/** Le libellé d'une puce : « 🚧 Auf der Baustelle ». */
export function statusLabel(s) {
  if (!statusAktiv(s)) return "";
  return [s.emoji, s.text].filter(Boolean).join(" ");
}

async function rpc(name, args) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) { const e = new Error(error.message || "Nicht gespeichert"); e.code = error.code; throw e; }
  return data;
}

export const statusRepository = Object.freeze({
  meiner: () => rpc("ma_chat_status_meiner", {}),
  setzen: ({ emoji, text, bis = null }) => {
    const n = statusNormal({ emoji, text });
    return rpc("ma_chat_status_setzen", { p_emoji: n.emoji, p_text: n.text, p_bis: n.emoji || n.text ? bis : null });
  },
  lesen: (konvId) => vorabRuf("ma_chat_status_lesen", REGEL.MA_KONTO, () => rpc("ma_chat_status_lesen", { p_schluessel: statusSchluessel(konvId) }), { gegenstand: String(konvId) }),
});
