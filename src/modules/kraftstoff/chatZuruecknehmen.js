// ============================================================
//  T50 (13.11.2026, voie (i), proposée au chef du 38) — RETIRER UN MESSAGE DU FIL D'UN TANKBELEG.
//
//  `kraftstoffRepository.chatSenden` EMPILE un message (`chats: [...(S.chats || []), msg]`) et aucune porte
//  ne le reprenait : RÜCKWEG R1 vrai depuis le 17.07, caché en prod par l'angle mort `[...(` de la regex
//  IDIOM.anhaengen (docs/t50/T50-38.md). Même remède que T49 pour `kanalRepository.senden` :
//  l'AUTEUR retire SON message, dans les 30 minutes (chat/logic.js#BEARBEITEN_FENSTER_MIN), avec un MOTIF.
//  Rien n'est effacé : le message reste au magasin, marqué `zurueckgenommen` {am, von, grund} ; le Verlauf
//  garde la trace (début du texte). Interrupteur read_from["kraftstoff:chat_zuruecknehmen"] = "an"
//  (docs/schalter/kraftstoff-chat-zuruecknehmen.md) ; absent : AUS, la porte refuse, l'app est celle d'aujourd'hui.
//  Idempotent : un message déjà retiré est rendu tel quel. La PORTE vit dans `kv.chatZuruecknehmen`
//  (repository.js : le Gate Sweep lit son corps) ; ce fichier porte l'interrupteur et la règle partagée écran/porte.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { BEARBEITEN_FENSTER_MIN } from "../chat/logic.js";

export const CHAT_ZURUECKNEHMEN_SCHALTER = "kraftstoff:chat_zuruecknehmen";
export const CHAT_ZURUECKNEHMEN_FENSTER_MS = BEARBEITEN_FENSTER_MIN * 60 * 1000;
export function chatZuruecknehmenAn() { try { return schalterAn(CHAT_ZURUECKNEHMEN_SCHALTER); } catch { return false; } }

/** L'auteur peut-il encore retirer ce message ? `von` = le côté qui écrit ("ma" ou "kraftstoff"), comme à l'envoi ;
 *  pour le Mitarbeiter, `maId` doit être celui de la demande du fil. Même règle à l'écran et à la porte. */
export function darfChatZuruecknehmen(msg, { von, maId = null, anfrageMaId = null } = {}, jetzt = Date.now()) {
  if (!msg || msg.zurueckgenommen || !von || msg.von !== von) return false;
  if (von === "ma" && (!maId || maId !== anfrageMaId)) return false;
  const ts = Date.parse(msg.createdAt || "");
  return Number.isFinite(ts) && jetzt - ts <= CHAT_ZURUECKNEHMEN_FENSTER_MS;
}

// ------------------------------------------------------------
//  NUIT 21.11.2026 (décision de M6 56dn) — LE BOUTON, sous une clé NEUVE, AUS par défaut :
//  read_from["kraftstoff:chat_zuruecknehmen_knopf_1121"]. La clé du 13.11 reste la PORTE ; la neuve MONTRE le
//  bouton, « Nachricht zurückgenommen » à la place du texte, et sort le message retiré de la pastille. Elle ne
//  vaut que porte ouverte : un bouton que la porte refuserait ne s'affiche pas. AUS : l'écran d'aujourd'hui.
// ------------------------------------------------------------
export const CHAT_ZURUECKNEHMEN_KNOPF_SCHALTER = "kraftstoff:chat_zuruecknehmen_knopf_1121";
export function chatZuruecknehmenKnopfAn() { try { return schalterAn(CHAT_ZURUECKNEHMEN_KNOPF_SCHALTER) && chatZuruecknehmenAn(); } catch { return false; } }

/** La cloche du fil (`ks-chat:<tx>` vers le Mitarbeiter, `ks-chat-ma:<tx>` vers le bureau) porte l'extrait du DERNIER
 *  message de son camp. Si c'est lui qu'on retire, elle part aussi — EN TÂCHE DE FOND : le geste n'attend pas le
 *  retrait et n'en reçoit aucune erreur (règle du train n°1). Un message plus ancien : la cloche porte le suivant, elle reste. */
export function chatGlockeNachZuruecknehmen({ chats, msg, zurueckziehen }) {
  try {
    if (!msg || typeof zurueckziehen !== "function") return;
    const letzter = (chats || []).filter((m) => m && m.transaktionId === msg.transaktionId && m.von === msg.von)
      .reduce((a, m) => (!a || String(m.createdAt || "") >= String(a.createdAt || "") ? m : a), null);
    if (!letzter || letzter.id !== msg.id) return;
    const id = (msg.von === "ma" ? "ks-chat-ma:" : "ks-chat:") + msg.transaktionId;
    void Promise.resolve().then(() => zurueckziehen(id)).catch(() => {});
  } catch { /* la cloche ne défait jamais le geste */ }
}
