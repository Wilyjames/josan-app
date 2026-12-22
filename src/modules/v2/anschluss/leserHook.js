// ============================================================
//  V2 · ANSCHLUSS · leserHook.js (V2-RACCORD LOT 4f) — le hook du lecteur (sicht.js), hors d'un fichier .jsx : un
//  fichier d'écran n'exporte que des composants (règle react-refresh). Sans paie : react, la table des droits, sicht.js.
// ============================================================
import { useSyncExternalStore } from "react";
import { rechteAbonnieren, rechteStand } from "../../../lib/rechteSpeicher.js";
import { aktuellerLeser } from "./sicht.js"; import { baustellenAbonnieren, baustellenVersion } from "./baustelleSicht1220.js";   // concept:v2_baustelle_rechte_1222 (AUS : version 0, jamais réveillé)

/** Le lecteur du profil courant, relu à chaque pose de la table des droits ; même objet tant que rien ne change. */
export function useLeser() {
  useSyncExternalStore(rechteAbonnieren, rechteStand, rechteStand);
  useSyncExternalStore(baustellenAbonnieren, baustellenVersion, baustellenVersion);
  return aktuellerLeser();
}
