// ============================================================
//  K3-FIX-W1M-RECHTE · 30.10.2026 (Audit 20-H1) — LA DISPO SUIT LA TABLE.
//
//  Le menu et l'écran se calculent au rendu (`ansichtenVon`, `dispoSitzung`),
//  mais rien ne rendait quand la table des droits changeait : un menu retiré
//  restait dans les sessions ouvertes, un menu donné n'apparaissait pas, et au
//  premier démarrage le menu restait celui du code jusqu'au rendu suivant.
//  La racine de la Disposition s'abonne ici : chaque pose de la table (lecture
//  au login, relecture temps réel) la rend de nouveau.
// ============================================================
import { useSyncExternalStore } from "react";
import { rechteAbonnieren, rechteStand } from "./rechteSpeicher.js";

/** Le numéro de la table vivante ; un composant qui l'appelle rend à chaque changement. */
export function useRechteStand() {
  return useSyncExternalStore(rechteAbonnieren, rechteStand, rechteStand);
}
