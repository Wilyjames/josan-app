// ============================================================
//  S-FLOTTE-10b (PR-off-c-02, côté écran, 11.11) — L'HEURE DU TÉLÉPHONE.
//  Avec l'interrupteur « kraftstoff:server_eingang » (migration
//  20261111422300), le serveur remplace une heure de téléphone absurde par
//  la sienne et garde l'ancienne dans `createdAtGeraet`. L'écran range par
//  `createdAt` (déjà corrigé) et montre l'heure du téléphone à part, sans
//  bruit. Interrupteur AUS : le champ n'existe pas, rien ne s'affiche.
// ============================================================
import { tsLabel } from "../../lib/format.js";

/** Le texte discret, ou "" quand le serveur n'a rien corrigé. */
export function geraeteZeitHinweis(a, tt = (x) => x) {
  const g = a && a.createdAtGeraet;
  if (!g || isNaN(new Date(g))) return "";
  return `${tt("Uhrzeit des Geräts")}: ${tsLabel(g)}`;
}
