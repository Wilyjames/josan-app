// ============================================================
//  Nuit 21.11.2026 · M8.personal — « DOKUMENT UNGÜLTIG » SE SOLDE QUAND LE VERDICT EST REPRIS.
//
//  `dokumentPruefen` (repository.js) pose chez le Mitarbeiter la cloche
//  `dok-pruefung:<dokId>` (« Dokument ungültig » / « Dokument unklar », wichtig,
//  avec le motif) quand la Verwaltung refuse sa pièce. Aucune porte ne la
//  retirait : le verdict repris en « geprüft » (erreur de clic, pièce éclaircie),
//  son profil dit « geprüft » en vert et sa cloche dit toujours « Dokument
//  ungültig », avec le motif d'un refus qui n'existe plus.
//  §11.1 : « la notification disparaît quand le problème est résolu ».
//
//  LE FAIT EST RÉGLÉ quand une pièce qui portait un refus (unklar / ungültig)
//  reçoit « geprüft ». Un refus qui en remplace un autre ne règle rien : la
//  porte d'émission remplace la cloche (même id).
//
//  En tâche de fond et sans jamais lever : le contrôle d'une pièce n'attend
//  pas la porte des cloches (hors ligne, réseau mort).
//  Module propre : repository.js est cité par numéro de ligne.
//
//  INTERRUPTEUR `verwaltung:pruefung_glocke_erledigt_1121`, AUS (règle de M6 :
//  le lot RETIRE quelque chose que le travailleur voit → clé neuve éteinte).
//   · AUS (défaut, pas d'entrée) : aujourd'hui, octet pour octet —
//     `dokumentPruefen` n'appelle pas `pruefungGlockeErledigen` ;
//   · « an » : le verdict repris retire la cloche du refus.
//  Fiche : docs/schalter/verwaltung-pruefung-glocke-erledigt-1121.md
//  Banc : src/__tests__/nuit-1121-personal/dok-pruefung-glocke-erledigt.test.js
// ============================================================
import { clean } from "../../lib/format.js";
import { schalterAn } from "../../data/backendFlag.js";

export const PRUEFUNG_GLOCKE_ERLEDIGT = "verwaltung:pruefung_glocke_erledigt_1121";
/** Le seul lecteur de la clé ; toute erreur de lecture = AUS. */
export function pruefungGlockeErledigtAn() { try { return schalterAn(PRUEFUNG_GLOCKE_ERLEDIGT) === true; } catch { return false; } }

const REFUS = ["unklar", "ungueltig"];

/** Le verdict `status` posé sur la pièce `alt` (son état AVANT) règle-t-il un refus ? → l'id à retirer, sinon null. Pur. */
export function erledigtePruefung(alt, status) {
  const id = clean(alt && alt.id);
  if (!id || status !== "geprueft") return null;
  return REFUS.includes(clean(alt.pruefung && alt.pruefung.status)) ? `dok-pruefung:${id}` : null;
}

/** Retire la cloche du refus que ce verdict règle. `repo` : la porte des cloches. Ne lève jamais. */
export async function pruefungGlockeErledigen(alt, status, repo) {
  const id = erledigtePruefung(alt, status);
  if (!id || !repo) return { entfernt: 0 };
  try { return (await repo.zurueckziehenAlle([id])) || { entfernt: 0 }; }
  catch (e) { console.warn("[verwaltung] Glocke der Prüfung", e); return { entfernt: 0 }; }
}
