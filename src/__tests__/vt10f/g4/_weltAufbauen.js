// ============================================================
//  VT10F · G4 — le pont de résilience vers `weltBauen()`.
//
//  BEFUND VT10F-G4-000 (bloquant, hors périmètre G4 — voir
//  docs/AUTOPILOT/VT10F/BEFUNDE-g4.jsonl) : `weltBauen()`
//  (src/__tests__/vt10f/welt/welt.js, étape ⑤) plante avant la fin de sa
//  construction — `fuhrparkRepository.zuordnen()` refuse la pré-assignation
//  `DATENSATZ.fahrzeugZuordnung` (vt10f-fz-01 → t02, vt10f-fz-02 → t05) car
//  AUCUN Führerschein n'est posé pour ces deux hommes avant l'appel
//  (src/modules/fuhrpark/repository.js:303, « Kein Führerschein erfasst »).
//  Ce défaut bloque `weltBauen()` pour TOUS les groupes VT10F, pas
//  seulement G4 — signalé séparément (spawn_task), PAS réparé ici
//  (§1 du contrat : « on ne répare pas l'app dans cette vague »).
//
//  Au moment où l'exception part, MEM porte déjà : Stammdaten (étape ②),
//  Dokumente/Urlaub (étape ③) et les TROIS Fahrzeuge sauvegardés (étape ⑤,
//  la boucle `speichern` termine avant la boucle `zuordnen` qui casse sur
//  son PREMIER élément). Aucun banc de G4 (Fuhrpark/Kraftstoff/
//  Fahrgemeinschaft) ne dépend de la pré-assignation manquée ni des étapes
//  ⑥-⑪ (Unterkunft/Material/Kosten/Rechnungen/Lohn/AZK) : chaque banc pose
//  ses PROPRES véhicules/Anfragen/Fahrten par les portes. On avale donc
//  CETTE erreur précise et on continue — toute AUTRE erreur reste fatale.
// ============================================================
import { weltBauen } from "../welt/welt.js";

const SIGNATURE_BEFUND_000 = /Kein Führerschein erfasst/;

export async function weltAufbauenG4() {
  try {
    return await weltBauen();
  } catch (e) {
    const msg = String((e && e.message) || e || "");
    if (!SIGNATURE_BEFUND_000.test(msg)) throw e;
    return null; // le monde est UTILISABLE pour G4 malgré l'exception (voir en-tête).
  }
}
