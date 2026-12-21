// ============================================================
//  M8 · nuit 21.11.2026 — « UNBESTÄTIGTE ERINNERN » SONNE CHEZ LE MITARBEITER.
//  `read_from["bestaetigung:erinnern_glocke_1121"] = "an"`, STANDARD AUS (accord M6) :
//  absent ou toute autre valeur → le geste d'avant à l'identique (Mitteilung écrite
//  par tableau, aucune cloche, toast sans verdict).
//  Sous la clé : la liste s'écrit par FONCTION sur la valeur fraîche, le verdict de
//  l'écriture revient à l'écran, et chaque Mitteilung posée sonne — la cloche des
//  autres Mitteilungen (`mitteilungNotif`, id par message), en TÂCHE DE FOND : le
//  geste n'attend jamais la cloche, un refus de la cloche ne dé-écrit rien.
//  Fichier à part : UnbestaetigtBoard.jsx est cité par numéro de ligne.
//  Retour : retirer la valeur (le cache se relit seul, sans redéploiement).
//  Fiche : docs/schalter/bestaetigung-erinnern-glocke-1121.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { TOPICS } from "../../lib/roles.js";
import { notificationsRepository } from "../notifications/repository.js";
import { mitteilungNotif } from "../notifications/ereignisse.js";

export const ERINNERN_GLOCKE = "bestaetigung:erinnern_glocke_1121";
export function erinnernGlockeAn() {
  try { return schalterAn(ERINNERN_GLOCKE) === true; } catch { return false; }
}

/** Les cloches des relances posées — une par destinataire, id par message. */
export const erinnerungsGlocken = (add) => (add || [])
  .map((o) => mitteilungNotif(o.maId, { msgId: o.id, text: o.text, thema: TOPICS[o.topic] || "" }))
  .filter(Boolean);

/** Pose les Mitteilungen de la relance sur la liste FRAÎCHE, rend le verdict
 *  (`false` = refusé, rien ne sonne), puis fait sonner sans être attendu.
 *  n°152 (21.11) — `danach` : la montée de l'échelon d'escalade (state:erinner), jouée APRÈS l'écriture
 *  acceptée seulement. Écriture refusée : `danach` n'est pas appelé, l'échelon ne monte pas. Si `danach`
 *  lève, l'erreur remonte à l'écran (son toast d'erreur, pas de « gesendet ») ; les Mitteilungen posées
 *  et leur cloche restent — il n'y a pas de transaction entre les deux magasins. */
export async function erinnerungenAblegenMitGlocke({ add, msgs, setMsgs, sendeAlle = null, danach = null }) {
  let ok;
  try { ok = await setMsgs((alt) => [...(alt === undefined ? (msgs || []) : (alt || [])), ...add]); } catch { ok = false; }
  if (ok === false) return false;
  const glocken = erinnerungsGlocken(add);
  if (glocken.length) {
    void Promise.resolve().then(() => (sendeAlle || ((l) => notificationsRepository.sendeAlle(l)))(glocken))
      .catch((e) => console.warn("[bestaetigung] erinnern-glocke", e));
  }
  if (danach) await danach();
  return true;
}
