// ============================================================
//  TUTORIAL · LA SESSION DU NAVIGATEUR. (Wortlaut 346 et 347.)
//  Les deux gestes qui touchent `sessionStorage` et `location` : lire
//  l'ordre de mission, et quitter. Hors du fichier des composants, pour que
//  l'app puisse les appeler sans monter l'hôte.
// ============================================================
import { auftragLesen, auftragBeenden } from "../../lib/tutorial/welt.js";

export const sitzung = () => { try { return window.sessionStorage; } catch { return null; } };

/** L'ordre de mission de cet onglet du navigateur. */
export function tutorialAuftrag() {
  return typeof window === "undefined" ? null : auftragLesen(sitzung());
}

/** Quitter le Tutorial : l'ordre tombe, et l'app se recharge dans son monde. */
export function tutorialBeenden() {
  auftragBeenden(sitzung());
  window.location.reload();
}
