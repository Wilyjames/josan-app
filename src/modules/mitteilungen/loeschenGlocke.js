// ============================================================
//  Nuit 21.11.2026 · M8.personal — UNE MITTEILUNG SUPPRIMÉE RETIRE SA CLOCHE.
//
//  La Disposition supprime son message dans les 30 minutes (🗑, MsgsView.jsx) :
//  il sort de `state:msgs`, donc du fil des deux côtés. La cloche posée à
//  l'envoi (`mitteilungNotif`, « Neue Mitteilung · … / <Name>: <texte> »,
//  wichtig) restait chez le Mitarbeiter avec le texte supprimé, et son clic
//  ouvrait un fil où le message n'existe plus.
//
//  L'id vient de la MÊME fabrique que l'envoi (message × personne) : la règle
//  n'est pas recopiée. Best-effort, comme l'émission : une suppression écrite
//  ne se dé-écrit pas parce qu'une cloche est restée.
//  Banc : src/__tests__/nuit-1121-personal/mitteilung-loeschen-glocke.test.js
// ============================================================
import { mitteilungNotif } from "../notifications/ereignisse.js";

/** L'id de la cloche d'un message de la Disposition ; `null` pour tout autre message. */
export function mitteilungGlockeId(m) {
  if (!m || m.from !== "dispo") return null;
  const n = mitteilungNotif(m.maId, { msgId: m.id, text: "·" });
  return n ? n.id : null;
}

/** Retire la cloche du message `m` chez son Mitarbeiter. `repo` : la porte des cloches. */
export async function mitteilungGlockeZurueck(m, repo) {
  const id = mitteilungGlockeId(m);
  if (!id || !repo) return { entfernt: 0 };
  try { return (await repo.zurueckziehenAlle([id])) || { entfernt: 0 }; }
  catch (e) { console.warn("[msgs] Glocke der gelöschten Mitteilung", e); return { entfernt: 0 }; }
}
