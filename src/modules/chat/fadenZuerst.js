// ============================================================
//  A5 (23.12.2026) — UMFRAGE, TERMIN, SPRACHNACHRICHT ALS ERSTE NACHRICHT EINES FADENS.
//  Le serveur ne les accepte que dans un fil qui EXISTE (ma_chat_umfrage_faden_schreibbar, 20261108220100 : la ligne
//  chat:konv:<id> doit être là). Or l'écran posait l'objet AVANT la bulle : dans une conversation neuve, le premier geste
//  était refusé (403, « Dafür fehlt die Berechtigung. ») alors que la personne avait bien le droit d'écrire.
//  Fil absent : la bulle d'abord (elle crée le fil, avec les droits du chat), puis l'objet. Fil présent : l'ordre d'hier.
//  Un échec entre les deux se rejoue : le même id d'objet, la même clé d'envoi, donc ni deux bulles ni deux objets.
//  « Présent » se lit au magasin, pas à l'écran : un fil de Baustelle montre aussi les messages de ses anciens fragments (n°485).
// ============================================================
import { sGet } from "../../lib/storage.js";
import { CHAT_KONV_KEY } from "./repository.js";
import { sendeGelungen } from "./logic.js";

export async function fadenDa(konvId, lesen = sGet) {
  const s = await lesen(CHAT_KONV_KEY(konvId), null);
  return !!(s && Array.isArray(s.messages) && s.messages.length);
}

/** Pose l'objet et sa bulle dans l'ordre que le serveur accepte ; rend le verdict de la bulle. */
export async function mitFaden(konvId, { anlegen, senden, da = fadenDa }) {
  const gibtEs = await da(konvId);
  if (gibtEs) await anlegen();
  const r = await senden();
  if (!gibtEs && sendeGelungen(r).gesendet) await anlegen();
  return r;
}
