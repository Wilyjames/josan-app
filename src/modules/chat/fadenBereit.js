// MA-3 · 23.12.2026 — LE PREMIER MESSAGE D'UN CHAT PEUT ÊTRE UN VOCAL, UNE UMFRAGE OU UN TERMIN.
// Leurs portes au serveur (ma_chat_sprache_ablegen, ma_chat_umfrage_anlegen, ma_chat_termin_anlegen) exigent que le fil chat:konv:<id>
// existe déjà. Dans un chat où personne n'a encore écrit, il n'existe pas : le Mitarbeiter lisait « Dafür fehlt die Berechtigung. »
// Ici : le fil vide naît d'abord, par la même écriture que celle d'un premier texte (chat/repository.js#senden), donc avec les mêmes
// droits. Un fil qui a déjà des messages n'est ni lu ni écrit. Un échec ne bloque rien : la porte du serveur décide.
import { sGet, sSet } from "../../lib/storage.js";
import { CHAT_KONV_KEY, chatBackend } from "./repository.js";

/** `liste` : les messages affichés. → true si le fil vient d'être posé. */
export async function fadenBereit(konvId, liste = []) {
  if (!konvId || (liste && liste.length)) return false;
  try {
    if (chatBackend() !== "kv") return false;
    const key = CHAT_KONV_KEY(konvId);
    if (await sGet(key, null)) return false;
    await sSet(key, { messages: [] });
    return true;
  } catch (e) { console.warn("[chat] Faden", e && e.message); return false; }
}
