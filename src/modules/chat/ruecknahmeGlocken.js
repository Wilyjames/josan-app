// ============================================================
//  Nuit 21.11.2026 · M8.personal — UNE NACHRICHT RETIRÉE RETIRE SES CLOCHES.
//
//  Le retrait vide la bulle « pour TOUS ceux qui lisent le fil »
//  (`zuruecknehmenEntscheid`, repository.js) ; la cloche « Neue Nachricht: … »
//  posée à l'envoi gardait, elle, l'APERÇU du texte retiré, ouverte, au niveau
//  « wichtig », et son clic menait à une bulle vide. Banc :
//  src/__tests__/nuit-1121-personal/chat-ruecknahme-glocke.test.js.
//
//  DEUX LECTURES, parce qu'aucune ne suffit seule :
//   ① les cloches de CE message que la session peut lire (`meldungenVomTyp`) :
//     le bureau les lit toutes ;
//   ② celles que l'émetteur a posées chez d'AUTRES et qu'il ne lit pas (un
//     Mitarbeiter ne lit que les siennes, `glocke_meldungen`) : les mêmes
//     destinataires que `senden`, par la MÊME fabrique (`chatNachrichtNotifs`),
//     donc les mêmes ids déterministes — la règle n'est pas recopiée.
//  Le serveur tient la porte : `glocke_zurueckziehen` ne laisse retirer une
//  cloche de fil qu'à son émetteur ou à son lecteur.
//  Best-effort, comme l'émission : un retrait écrit ne se dé-écrit pas parce
//  qu'une cloche est restée. Et EN TÂCHE DE FOND : la porte de retrait ne
//  l'attend pas (`void`), elle rend la main même si la porte des cloches ne
//  répond jamais (hors ligne, réseau mort) — cette fonction ne lève jamais.
//
//  Module propre et non pas un bloc de plus dans repository.js : le registre
//  des portes (src/diagnose/gate-sweep.json) cite ses lignes.
//
//  INTERRUPTEUR `chat:ruecknahme_glocke_1121`, AUS (demande M6 / CTRL arce : le
//  lot RETIRE quelque chose que le travailleur voit → clé neuve éteinte).
//   · AUS (défaut, pas d'entrée) : aujourd'hui, octet pour octet — la porte de
//     retrait n'appelle pas `raeumeNachrichtGlocken`, aucune cloche touchée ;
//   · « an » : le retrait d'une Nachricht retire ses cloches, en tâche de fond.
//  Fiche : docs/schalter/chat-ruecknahme-glocke-1121.md.
// ============================================================
import { clean } from "../../lib/format.js";
import { schalterAn } from "../../data/backendFlag.js";
import { chatNachrichtNotifs, chatNotifBasis, CHAT_NACHRICHT_TYP, CHAT_NACHRICHT_PRAEFIX } from "../notifications/ereignisse.js";
import { istAbteilungFaden, abteilungEmpfaenger, istBaustellenFaden, dispoChatRollen } from "./logic.js";
import { istPrivatFaden, privatEmpfaenger } from "./privatEmpfaenger.js";

export const RUECKNAHME_GLOCKE = "chat:ruecknahme_glocke_1121";
/** Le seul lecteur de la clé ; toute erreur de lecture = AUS. */
export function ruecknahmeGlockeAn() { try { return schalterAn(RUECKNAHME_GLOCKE) === true; } catch { return false; } }

/** Les ids des cloches de `msg` chez les destinataires que `senden` a visés. Pur. */
export function nachrichtGlockenIds(konvId, msg, { schreibRechte = null, mitarbeiter = [] } = {}) {
  const mid = clean(msg && msg.id);
  if (!konvId || !mid) return [];
  let rollen = [], maIds = [];
  if (istAbteilungFaden(konvId)) rollen = abteilungEmpfaenger(konvId, null);
  else if (istPrivatFaden(konvId)) maIds = privatEmpfaenger(konvId, { maId: msg.vonId, name: msg.vonName }, mitarbeiter || []).maIds;
  else if (istBaustellenFaden(konvId)) rollen = dispoChatRollen(schreibRechte, msg.vonRolle || null);
  return chatNachrichtNotifs({ konvId, text: "·", msgId: mid, vonRolle: msg.vonRolle || null,
    vonMaId: msg.vonId || null, empfaengerRollen: rollen, empfaengerMaIds: maIds }).map((n) => n.id);
}

/** Retire les cloches du message `msg` (rendu par la porte de retrait). Rien sans message retiré. */
export async function raeumeNachrichtGlocken(konvId, msg, { rechte = null, stammdaten = null } = {}) {
  const mid = clean(msg && msg.id);
  if (!konvId || !mid || !msg.zurueckgezogen) return;
  try {
    const { notificationsRepository } = await import("../notifications/repository.js");
    const ids = new Set();
    try {
      const mitte = `:${mid}:`, anfang = chatNotifBasis(konvId, mid) + ":";   // A5 : l'id d'un fil privé est raccourci
      for (const n of await notificationsRepository.meldungenVomTyp([CHAT_NACHRICHT_TYP])) {
        const id = String((n && n.id) || "");
        if (id.startsWith(CHAT_NACHRICHT_PRAEFIX) && (id.includes(mitte) || id.startsWith(anfang))) ids.add(id);
      }
    } catch (e) { console.warn("[chat] Glocken der Rücknahme lesen", e); }
    const sd = istPrivatFaden(konvId) && stammdaten ? await stammdaten() : null;
    const schreibRechte = !istPrivatFaden(konvId) && !istAbteilungFaden(konvId) && rechte ? await rechte() : null;
    for (const id of nachrichtGlockenIds(konvId, msg, { schreibRechte, mitarbeiter: (sd && sd.mitarbeiter) || [] })) ids.add(id);
    if (ids.size) await notificationsRepository.zurueckziehenAlle([...ids]);
  } catch (e) { console.warn("[chat] Glocken der Rücknahme", e); }
}
