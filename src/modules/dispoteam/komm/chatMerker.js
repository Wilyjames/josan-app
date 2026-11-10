// ============================================================
//  10.11.2026 · KOMM-12 · lot ⑧ — épingler un chat en tête de MA liste et Favoriten, POUR MOI SEUL (Dispo).
//  Serveur : 20261109112300 (team_chat_merker_setzen / team_chat_merker_lesen). Démo et monde komm (DEV) : la mémoire
//  du tab. Rien n'est effacé : « lösen » remet la marque à null. Au plus 3 chats épinglés (comme WhatsApp) ; « Erledigt »
//  d'un chat = « Archiviert » (112000, décision A).
//  Tant que la migration n'est pas posée, la lecture rend null (la liste ne change pas) et le menu ne propose rien.
// ============================================================
import { DEMO } from "../../../lib/storage.js";
import { kommWeltAktiv } from "../../../lib/demo/kommWelt.js";
import { archivierbar } from "./chatArchiv.js";

export const MAX_ANGEHEFTET = 3;
export const MERKER_ARTEN = Object.freeze(["anheften", "favorit"]);
const lokal = () => DEMO || kommWeltAktiv();
let LOKAL = new Map();   // zeile → { angeheftet_am, favorit }

const rpc = async (name, args) => {
  const { supabase } = await import("../../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) { const e = new Error(error.message || "Nicht gespeichert"); e.code = error.code; throw e; }
  return data;
};

/** La réponse du serveur → Map zeile → { angeheftet_am, favorit } (seulement les lignes marquées et bien formées). */
export function merkerAus(r) {
  const m = new Map();
  for (const x of Array.isArray(r) ? r : []) {
    if (!x || !archivierbar(x.zeile)) continue;
    const a = x.angeheftet_am ? String(x.angeheftet_am) : null, f = !!x.favorit;
    if (a || f) m.set(x.zeile, { angeheftet_am: a, favorit: f });
  }
  return m;
}
export const angeheftetZahl = (merker) => [...(merker || new Map()).values()].filter((x) => x.angeheftet_am).length;

const lokalSetzen = (zeile, art, an) => {
  const vor = LOKAL.get(zeile) || { angeheftet_am: null, favorit: false };
  let neu = vor;
  if (art === "anheften") {
    if (an && !vor.angeheftet_am) {
      if (angeheftetZahl(LOKAL) >= MAX_ANGEHEFTET) { const e = new Error("Höchstens 3 angeheftete Chats"); e.code = "22023"; throw e; }
      neu = { ...vor, angeheftet_am: new Date().toISOString() };
    } else if (!an) neu = { ...vor, angeheftet_am: null };
  } else neu = { ...vor, favorit: !!an };
  const m = new Map(LOKAL);
  if (neu.angeheftet_am || neu.favorit) m.set(zeile, neu); else m.delete(zeile);   // la mémoire du tab seulement (rien au serveur)
  LOKAL = m;
  return { zeile, angeheftet: !!neu.angeheftet_am, favorit: !!neu.favorit };
};

export const chatMerker = {
  /** Map de mes marques — ou null si le serveur ne répond pas (migration absente). */
  async lesen() {
    if (lokal()) return new Map(LOKAL);
    try { return merkerAus(await rpc("team_chat_merker_lesen", {})); }
    catch (e) { console.warn("[komm] Merker lesen", e && e.code); return null; }
  },
  /** art : "anheften" | "favorit" ; an : true / false → { zeile, angeheftet, favorit }. 22023 (borne, ligne) et 42501 du serveur. */
  async setzen(zeile, art, an) {
    if (!archivierbar(zeile) || !MERKER_ARTEN.includes(art)) { const e = new Error("Dieser Chat kann nicht markiert werden"); e.code = "22023"; throw e; }
    if (lokal()) return lokalSetzen(zeile, art, !!an);
    return rpc("team_chat_merker_setzen", { p_zeile: zeile, p_art: art, p_an: !!an });
  },
};
