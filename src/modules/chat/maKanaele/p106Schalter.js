// ============================================================
//  P106 (train 42, couloir C-KOMM) — RAPPELS, 14.11.2026.
//
//  L'ITEM (TRAIN-42.txt l.74, PLAN-3 l.131) : « Tâches MA : cartes Rückgabe /
//  Nachweise ; phrase Sakra-Kanal (GF, Admin, Teamleitung écrivent aussi) ».
//
//  UNE SEULE CLÉ pour tout l'item (arbitrage CTRL du 18:01Z) : les trois parts
//  touchent le même écran (MA Kanäle) et s'allument ensemble.
//   · la carte « Noch bei mir » avec date de retour → Rückgabe ;
//   · le bouton d'un `dokument_anfordern` vers Profil (Meine Nachweise) ;
//   · la phrase du Sakra-Kanal qui nomme aussi Chefin/GF, Admin et Teamleiter.
//
//  AUS (Standard) = l'écran d'aujourd'hui, octet pour octet.
//  Clé PUREMENT CLIENT : aucune migration ne la lit, elle n'entre donc PAS dans
//  docs/schalter/ETAT-CIBLE.json (décision M4 du 14.11, 11:46Z).
//  Fiche : docs/schalter/chat-ma-todo-rueckgabe-nachweise-sakra.md.
//
//  Posée dans un fichier à elle pour ne coupler aucune règle à une autre :
//  `todoKarten.js` (cartes) et `kanaele.js` (canaux) la lisent tous deux sans
//  se connaître.
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";

export const P106_SCHALTER = "chat:ma_todo_rueckgabe_nachweise_sakra";

/** AN ? `{ an }` est la surcharge des bancs ; sinon la clé, et AUS si elle est illisible. */
export function p106An({ an } = {}) {
  if (an !== undefined) return an === true;
  try { return schalterAn(P106_SCHALTER) === true; } catch { return false; }
}
