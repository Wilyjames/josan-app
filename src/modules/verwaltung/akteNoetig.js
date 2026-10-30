import { DEMO } from "../../lib/storage.js";
import { hatRecht, rechteProfil, rechteGeladen } from "../../lib/rechte.js";
// ============================================================
//  30.10.2026 · K3 · Audit 04-13 — LE BOOT DU MITARBEITER NE DEMANDE PLUS LA
//  PERSONALAKTE. `uebersicht()` lisait `state:personalakte` à chaque lecture ;
//  pour un profil qui n'a pas le droit de la lire (la base la juge par
//  `personal.akte_lesen|personal.select`), c'était une requête perdue par boot.
//  On ne la saute QUE quand on SAIT : profil posé ET droits chargés ET aucun des
//  deux droits. Sinon (démarrage, droits pas encore là), la lecture d'hier.
//  Aucun droit n'est écrit ici : la table vivante répond (`hatRecht`).
// ============================================================
export function akteNoetig() {
  try {
    if (DEMO || rechteProfil() == null || !rechteGeladen()) return true;
    return hatRecht("personal.akte_lesen") || hatRecht("personal.select");
  } catch { return true; }
}
