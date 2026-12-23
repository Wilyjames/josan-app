// ============================================================
//  MA-TELEFON 23.12.2026 (vu par MA-RECETTE) — UNE RÉACTION (👍) POSÉE SANS RÉSEAU. Elle s'affichait avec « 1 », n'était jamais
//  envoyée et disparaissait au rechargement, sans un mot. Elle attend maintenant sur l'appareil (lib/warteliste.js) ; la puce porte
//  ⏳ jusqu'à l'arrivée. Un geste par message : changer d'avis remplace celui qui attend. Le serveur garde une réaction par
//  personne et par message, donc un double envoi ne change rien. Message effacé entre-temps : il n'y a plus rien à envoyer.
// ============================================================
import { warteliste } from "../../lib/warteliste.js";
import { reaktionenRepository, reaktionAnwenden } from "./reaktionen.js";

export const reaktionWarten = warteliste({
  vor: "josan:chat:reaktion:warten:",
  senden: async (e) => {
    try { return await reaktionenRepository.setzen(e.konvId, e.nachricht, e.emoji || null); }
    catch (f) { if (/Nachricht nicht gefunden/.test(String((f && f.message) || ""))) return null; throw f; }
  },
});
export const reaktionenMitWarten = Object.freeze({
  lesen: reaktionenRepository.lesen,
  setzen: (konvId, nachricht, emoji) => reaktionWarten.sendenOderWarten({ id: konvId + "|" + nachricht, konvId, nachricht, emoji: emoji || null }),
});
/** Ce que l'écran montre pour un message : la liste du serveur, plus ma réaction qui attend (`wartet` : "netz" | "fehler"). */
export function mitWartender(liste, eintrag, ichName = "") {
  if (!eintrag) return liste;
  return reaktionAnwenden(liste, eintrag.emoji || null, ichName).map((r) => (r.meine ? { ...r, wartet: eintrag.fehler ? "fehler" : "netz" } : r));
}
