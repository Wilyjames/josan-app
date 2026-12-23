// ============================================================
//  NUIT 21.11 · n°146 (M8.ma, repris de lnw) — UNE NACHRICHT CORRIGÉE (✎)
//  CORRIGE SES CLOCHES.
//
//  `nachrichtBearbeiten` réécrit la bulle pour tous ceux qui lisent le fil ;
//  la cloche « Neue Nachricht: … » posée à l'envoi gardait l'APERÇU de
//  l'ancien texte. Sous la clé, les cloches du message sont relancées AUX
//  MÊMES IDS avec le nouveau texte :
//   ① celles que la session lit (`meldungenVomTyp`) : relancées telles quelles
//     (titre, destinataire, cible, priorité inchangés), seul `text` change ;
//   ② celles que l'auteur a posées chez d'autres et ne lit pas : rebâties par
//     la MÊME fabrique (`chatNachrichtNotifs`), aux ids que `senden` a calculés
//     (`nachrichtGlockenIds`, la règle du retrait) — limite : leur titre prend
//     le chantier que le message porte (`msg.baustelle`), ou la fabrique.
//  Le nouveau texte vient TOUJOURS de la fabrique : « <auteur>: <aperçu> ».
//  Best-effort et EN TÂCHE DE FOND (`void`) : la correction ne l'attend pas,
//  cette fonction ne lève jamais.
//
//  Clé : chat:bearbeitung_glocke_1121 — AUS par défaut, lue === true
//  (docs/schalter/chat-bearbeitung-glocke-1121.md). AUS = la prod, octet pour octet.
// ============================================================
import { clean } from "../../lib/format.js";
import { schalterAn } from "../../data/backendFlag.js";
import { chatNachrichtNotifs, chatNotifBasis, CHAT_NACHRICHT_TYP, CHAT_NACHRICHT_PRAEFIX } from "../notifications/ereignisse.js";
import { istAbteilungFaden, abteilungAusKonvId } from "./logic.js";
import { istPrivatFaden } from "./privatEmpfaenger.js";
import { nachrichtGlockenIds } from "./ruecknahmeGlocken.js";

export const BEARBEITUNG_GLOCKE = "chat:bearbeitung_glocke_1121";
export function bearbeitungGlockeAn() { try { return schalterAn(BEARBEITUNG_GLOCKE) === true; } catch { return false; } }

/** Le titre que `senden` aurait posé, au mieux de ce que le message porte. */
function baustelleVon(konvId, msg) {
  if (istAbteilungFaden(konvId)) { const t = abteilungAusKonvId(konvId); return (t && t.abteilung && t.abteilung.label) || "Abteilung"; }
  if (istPrivatFaden(konvId)) return msg.vonName || "";
  return msg.baustelle || "";
}

/** Relance les cloches du message corrigé (rendu par la porte : `{ msg }`). */
export async function laeuteBearbeitung(konvId, ergebnis, { rechte = null, stammdaten = null } = {}) {
  const msg = ergebnis && ergebnis.msg;
  const mid = clean(msg && msg.id);
  if (!konvId || !mid || !ergebnis || ergebnis.unveraendert || ergebnis.verboten || ergebnis.leer || msg.zurueckgezogen) return;
  try {
    const { notificationsRepository } = await import("../notifications/repository.js");
    const basis = { konvId, vonRolle: msg.vonRolle || null, vonMaId: msg.vonId || null, vonName: msg.vonName || "",
      text: msg.text || "", datei: !!(msg.dateiId || msg.dateiName), msgId: mid };
    const probe = chatNachrichtNotifs({ ...basis, empfaengerRollen: ["__probe"] })[0];
    if (!probe) return;
    const neuerText = probe.text;
    const lot = new Map();
    try {
      const mitte = `:${mid}:`, anfang = chatNotifBasis(konvId, mid) + ":";   // A5 : l'id d'un fil privé est raccourci
      for (const n of await notificationsRepository.meldungenVomTyp([CHAT_NACHRICHT_TYP])) {
        const id = String((n && n.id) || "");
        if (id.startsWith(CHAT_NACHRICHT_PRAEFIX) && (id.includes(mitte) || id.startsWith(anfang))) lot.set(id, { ...n, text: neuerText });
      }
    } catch (e) { console.warn("[chat] Glocken der Bearbeitung lesen", e); }
    const sd = istPrivatFaden(konvId) && stammdaten ? await stammdaten() : null;
    const schreibRechte = !istPrivatFaden(konvId) && !istAbteilungFaden(konvId) && rechte ? await rechte() : null;
    const ids = nachrichtGlockenIds(konvId, msg, { schreibRechte, mitarbeiter: (sd && sd.mitarbeiter) || [] }).filter((id) => !lot.has(id));
    if (ids.length) {
      const kanaele = ids.map((id) => id.slice(id.lastIndexOf(`:${mid}:`) + mid.length + 2));
      const neu = chatNachrichtNotifs({ ...basis, baustelle: baustelleVon(konvId, msg),
        empfaengerRollen: kanaele.filter((k) => k.startsWith("dispo:")).map((k) => k.slice(6)),
        empfaengerMaIds: kanaele.filter((k) => k.startsWith("ma:")).map((k) => k.slice(3)) });
      for (const n of neu) if (ids.includes(n.id)) lot.set(n.id, n);
    }
    if (lot.size) await notificationsRepository.sendeAlle([...lot.values()]);
  } catch (e) { console.warn("[chat] Glocken der Bearbeitung", e); }
}
