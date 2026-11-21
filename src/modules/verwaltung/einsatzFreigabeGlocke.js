// ============================================================
//  Nuit 21.11.2026 · M8.personal — n°155 · EINSATZ-FREIGABE : UNE CLOCHE PAR ÉTAT CHEZ LE MITARBEITER.
//
//  `einsatzFreigabeEntscheiden` (repository.js) pose chez le Mitarbeiter
//  `einsatzfreigabe-ma:<antragId>` (« Urlaub: du bist aus deinen Schichten
//  freigegeben » / « … bleiben bestehen »). `einsatzFreigabeZurueckziehen`
//  pose `einsatzfreigabe-zurueck-<antragId>` (« Einsatz-Freigabe wird erneut
//  geprüft ») et, côté Verwaltung, `einsatzfreigabe-zurueck-vw-<antragId>`.
//  Aucune des deux portes ne retirait la cloche de l'autre : le Mitarbeiter
//  lisait à la fois « freigegeben » et « wird erneut geprüft ».
//
//  Sous la clé : la reprise retire la cloche de décision ; une nouvelle
//  décision retire les deux cloches de reprise. En tâche de fond, sans jamais
//  lever : le geste est déjà écrit et tracé, il n'attend pas la porte des
//  cloches. Le serveur (glocke_senden) ranime une cloche retirée quand elle est
//  ré-émise, et `zurueckziehenAlle` oublie la mémoire d'envoi : la décision
//  suivante sonne à nouveau.
//  Module propre : repository.js est cité par numéro de ligne.
//
//  INTERRUPTEUR `verwaltung:einsatzfreigabe_glocke_1121`, AUS :
//   · AUS (défaut, pas d'entrée, toute valeur autre que « an ») : aujourd'hui,
//     octet pour octet — aucune cloche retirée, la porte n'est pas appelée ;
//   · « an » : le retrait ci-dessus.
//  Fiche : docs/schalter/verwaltung-einsatzfreigabe-glocke-1121.md
//  Banc : src/__tests__/nuit-1121-personal/n155-einsatzfreigabe-glocke.test.js
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const EINSATZFREIGABE_GLOCKE = "verwaltung:einsatzfreigabe_glocke_1121";
/** Le seul lecteur de la clé ; toute erreur de lecture = AUS. */
export function einsatzFreigabeGlockeAn() { try { return schalterAn(EINSATZFREIGABE_GLOCKE) === true; } catch { return false; } }

/** Les cloches périmées par le geste : `zurueckziehen` → celle de la décision ; sinon celles de la reprise. Pur. */
export function veralteteFreigabeGlocken(antragId, geste) {
  const a = String(antragId ?? "").trim();
  if (!a) return [];
  return geste === "zurueckziehen" ? [`einsatzfreigabe-ma:${a}`] : [`einsatzfreigabe-zurueck-${a}`, `einsatzfreigabe-zurueck-vw-${a}`];
}

/** Retire en tâche de fond ; ne rend rien à attendre, ne lève jamais. `repo` : la porte des cloches. */
export function freigabeGlockenRaeumen(repo, antragId, geste) {
  if (!einsatzFreigabeGlockeAn()) return;
  const ids = veralteteFreigabeGlocken(antragId, geste);
  if (!ids.length || !repo) return;
  try { void Promise.resolve(repo.zurueckziehenAlle(ids)).catch((e) => console.warn("[verwaltung] Glocke der Einsatz-Freigabe", e)); }
  catch (e) { console.warn("[verwaltung] Glocke der Einsatz-Freigabe", e); }
}
